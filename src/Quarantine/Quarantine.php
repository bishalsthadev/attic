<?php
namespace Attic\Quarantine;

use Attic\Scan\Finding;

defined( 'ABSPATH' ) || exit;

/**
 * Quarantine, never delete. Every action is reversible until purge.
 *
 * Per target type:
 *   option    full row to payload JSON, then delete_option()
 *   transient value + timeout rows together
 *   cron      full schedule to restore_hint, then wp_unschedule_hook()
 *   table     RENAME to wp_attic_quarantined_* — never DROP (purge only,
 *             typed confirmation)
 */
final class Quarantine {

	private const TABLE_PREFIX = 'attic_quarantined_';

	/**
	 * Quarantine open findings by id. Returns [quarantined, skipped] counts.
	 *
	 * @return array{batch_id:int, quarantined:int, skipped:int}
	 */
	public static function quarantine_finding_ids( array $ids, string $note = '' ): array {
		global $wpdb;

		$ids = array_map( 'absint', $ids );
		$ids = array_filter( $ids );
		if ( ! $ids ) {
			return [ 'batch_id' => 0, 'quarantined' => 0, 'skipped' => 0 ];
		}

		sort( $ids );
		$in = implode( ',', $ids ); // Values are absint'd above; safe to inline.

		$sql = "SELECT * FROM {$wpdb->prefix}attic_findings WHERE id IN ($in) AND state = %s";

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.PreparedSQL.NotPrepared -- own tables; id list built from absint'd ints; unique scan data is not cacheable.
		$rows = $wpdb->get_results( $wpdb->prepare( $sql, Finding::STATE_OPEN ) );

		if ( ! is_array( $rows ) ) {
			return [ 'batch_id' => 0, 'quarantined' => 0, 'skipped' => 0 ];
		}

		$batch_id    = Batch::create( count( $rows ), $note );
		$quarantined = 0;
		$skipped     = 0;

		foreach ( $rows as $row ) {
			$result = match ( $row->target_type ) {
				Finding::TYPE_OPTION    => self::option( $row ),
				Finding::TYPE_TRANSIENT => self::transient( $row ),
				Finding::TYPE_CRON      => self::cron( $row ),
				Finding::TYPE_TABLE     => self::table( $row ),
				default                 => null,
			};

			if ( null === $result ) {
				++$skipped;
				continue;
			}

			Batch::add_item(
				$batch_id,
				$row->target_type,
				$row->target_key,
				$result['payload'],
				$result['restore_hint']
			);

			// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- own tables; unique operational data, caching not applicable.
			$wpdb->update(
				"{$wpdb->prefix}attic_findings",
				[
					'state'     => Finding::STATE_QUARANTINED,
					'evidence'  => wp_json_encode( array_merge(
						(array) json_decode( (string) $row->evidence, true ),
						[ 'quarantined_in_batch' => $batch_id ]
					) ),
				],
				[ 'id' => (int) $row->id ]
			);

			++$quarantined;
		}

		// Remove the batch if nothing was actually quarantined.
		if ( 0 === $quarantined ) {
			Batch::delete( $batch_id );
			$batch_id = 0;
		}

		return [
			'batch_id'    => $batch_id,
			'quarantined' => $quarantined,
			'skipped'     => $skipped,
		];
	}

	private static function option( object $row ): ?array {
		global $wpdb;

		$name = $row->target_key;

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- capturing the raw row exactly as stored; core APIs return processed values.
		$raw = $wpdb->get_row(
			$wpdb->prepare(
				"SELECT option_name, option_value, autoload FROM {$wpdb->options} WHERE option_name = %s",
				$name
			)
		);

		if ( ! $raw ) {
			return null; // Already gone; nothing to quarantine.
		}

		delete_option( $name );
		self::flush_option_cache( $name );

		return [
			'payload'      => [
				'raw_row' => [
					'option_name'  => $raw->option_name,
					'option_value' => $raw->option_value,
					'autoload'     => is_scalar( $raw->autoload ) ? (string) $raw->autoload : 'auto',
				],
			],
			'restore_hint' => [
				'autoload' => is_scalar( $raw->autoload ) ? (string) $raw->autoload : 'auto',
			],
		];
	}

	private static function transient( object $row ): ?array {
		global $wpdb;

		$key = $row->target_key;

		$is_site   = str_starts_with( $key, '_site_transient_' );
		$timeout   = ( $is_site ? '_site_transient_timeout_' : '_transient_timeout_' )
			. substr( $key, strlen( $is_site ? '_site_transient_' : '_transient_' ) );

		$value_row   = get_option( $key, null );
		$timeout_row = get_option( $timeout, null );

		if ( null === $value_row && null === $timeout_row ) {
			return null;
		}

		delete_option( $key );
		delete_option( $timeout );
		self::flush_option_cache( $key );
		self::flush_option_cache( $timeout );

		return [
			'payload'      => [
				'value'   => $value_row,
				'timeout' => $timeout_row,
				'scope'   => $is_site ? 'site' : 'blog',
			],
			'restore_hint' => [
				'timeout_key' => $timeout,
				'scope'       => $is_site ? 'site' : 'blog',
			],
		];
	}

	private static function cron( object $row ): ?array {
		$hook = $row->target_key;

		$cron_array = _get_cron_array();
		$schedule   = [];

		foreach ( $cron_array as $timestamp => $hooks ) {
			if ( isset( $hooks[ $hook ] ) ) {
				foreach ( $hooks[ $hook ] as $instance ) {
					$schedule[] = [
						'timestamp' => $timestamp,
						'schedule'  => $instance['schedule'] ?? false,
						'interval'  => $instance['interval'] ?? 0,
						'args'      => $instance['args'] ?? [],
					];
				}
			}
		}

		if ( ! $schedule ) {
			return null;
		}

		wp_unschedule_hook( $hook );

		return [
			'payload'      => [ 'events' => $schedule ],
			'restore_hint' => [ 'hook' => $hook ],
		];
	}

	private static function table( object $row ): ?array {
		global $wpdb;

		$name = $row->target_key;

		$suffix = str_starts_with( $name, $wpdb->prefix )
			? substr( $name, strlen( $wpdb->prefix ) )
			: $name;

		$renamed = $wpdb->prefix . self::TABLE_PREFIX . $suffix;

		// Unique rename target even if the same name was quarantined before.
		$n = 1;
		while ( self::table_exists( $renamed ) ) {
			$renamed = $wpdb->prefix . self::TABLE_PREFIX . $suffix . '_' . $n++;
		}

		// RENAME is effectively instant regardless of size and fully intact.
		// NOTE: DDL reports 0 affected rows, so query() returns 0 — check
		// against false, not truthiness, or a successful rename looks broken.
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- DDL has no core API; identifiers bound via %i.
		$ok = $wpdb->query(
			$wpdb->prepare( 'RENAME TABLE %i TO %i', $name, $renamed )
		);

		if ( false === $ok ) {
			return null;
		}

		return [
			'payload'      => [ 'original_name' => $name ],
			'restore_hint' => [ 'original' => $name, 'renamed_to' => $renamed ],
		];
	}

	/**
	 * Restore a whole batch in one click. Idempotent: already-restored items
	 * are skipped, because someone will double-click it.
	 *
	 * @return array{restored:int, skipped:int, errors:string[]}
	 */
	public static function restore_batch( int $batch_id ): array {
		global $wpdb;

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- own tables.
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- own tables; unique operational data, caching not applicable.
		$items = $wpdb->get_results(
			$wpdb->prepare(
				"SELECT * FROM {$wpdb->prefix}attic_quarantine
				WHERE batch_id = %d AND restored_at IS NULL",
				$batch_id
			)
		);

		$result = [ 'restored' => 0, 'skipped' => 0, 'errors' => [] ];

		foreach ( (array) $items as $item ) {
			$payload = json_decode( (string) $item->payload, true );
			$hint    = json_decode( (string) $item->restore_hint, true );
			$ok      = match ( $item->target_type ) {
				Finding::TYPE_OPTION    => self::restore_option( $item->target_key, $payload, $hint ),
				Finding::TYPE_TRANSIENT => self::restore_transient( $item->target_key, $payload, $hint ),
				Finding::TYPE_CRON      => self::restore_cron( $item->target_key, $payload, $hint ),
				Finding::TYPE_TABLE     => self::restore_table( $item->target_key, $payload, $hint ),
				default                 => false,
			};

			if ( 'conflict' === $ok ) {
				++$result['skipped'];
				continue;
			}
			if ( true !== $ok ) {
				$result['errors'][] = sprintf( '%s: %s', $item->target_type, $item->target_key );
				continue;
			}

			// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- own tables; unique operational data, caching not applicable.
			$wpdb->update(
				"{$wpdb->prefix}attic_quarantine",
				[ 'restored_at' => current_time( 'mysql' ) ],
				[ 'id' => (int) $item->id ]
			);
			++$result['restored'];
		}

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- own tables; unique operational data, caching not applicable.
		$wpdb->update(
			"{$wpdb->prefix}attic_quarantine_batches",
			[ 'restored_at' => current_time( 'mysql' ) ],
			[ 'id' => $batch_id ]
		);

		return $result;
	}

	private static function restore_option( string $key, ?array $payload, ?array $hint ): bool|string {
		$raw = $payload['raw_row'] ?? null;
		if ( ! $raw || empty( $raw['option_name'] ) ) {
			return false;
		}
		if ( get_option( $raw['option_name'], null ) !== null ) {
			return 'conflict'; // Re-created since quarantine; report, don't overwrite.
		}

		add_option(
			$raw['option_name'],
			maybe_unserialize( $raw['option_value'] ),
			'',
			(string) ( $hint['autoload'] ?? 'yes' )
		);
		self::flush_option_cache( $raw['option_name'] );
		return true;
	}

	private static function restore_transient( string $key, ?array $payload, ?array $hint ): bool|string {
		if ( ! $payload ) {
			return false;
		}

		if ( get_option( $key, null ) !== null ) {
			return 'conflict';
		}

		if ( null !== $payload['value'] ) {
			add_option( $key, $payload['value'], '', 'no' );
		}
		if ( null !== $payload['timeout'] && ! empty( $hint['timeout_key'] ) ) {
			add_option( (string) $hint['timeout_key'], $payload['timeout'], '', 'no' );
		}
		self::flush_option_cache( $key );
		return true;
	}

	private static function restore_cron( string $key, ?array $payload, ?array $hint ): bool|string {
		if ( empty( $payload['events'] ) || empty( $hint['hook'] ) ) {
			return false;
		}

		foreach ( $payload['events'] as $event ) {
			if ( ! empty( $event['schedule'] ) ) {
				wp_schedule_event(
					(int) $event['timestamp'],
					(string) $event['schedule'],
					(string) $hint['hook'],
					(array) $event['args']
				);
			} else {
				wp_schedule_single_event(
					(int) $event['timestamp'],
					(string) $hint['hook'],
					(array) $event['args']
				);
			}
		}

		return true;
	}

	private static function restore_table( string $key, ?array $payload, ?array $hint ): bool|string {
		global $wpdb;

		$original = (string) ( $hint['original'] ?? $payload['original_name'] ?? '' );
		$renamed  = (string) ( $hint['renamed_to'] ?? '' );
		if ( '' === $original || '' === $renamed ) {
			return false;
		}
		if ( self::table_exists( $original ) ) {
			return 'conflict';
		}

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- DDL reversal; 0-rows-affected is success for RENAME, hence !== false.
		return false !== $wpdb->query(
			$wpdb->prepare( 'RENAME TABLE %i TO %i', $renamed, $original )
		);
	}

	/**
	 * Purge batches past their undo window. Table items are actually dropped
	 * here — the only code path in the plugin that drops anything.
	 *
	 * @param int|null $batch_id explicit batch requires no age check
	 */
	public static function purge_batch( ?int $batch_id = null ): int {
		global $wpdb;

		if ( null !== $batch_id ) {
			// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- own tables; unique operational data, caching not applicable.
			$batches = $wpdb->get_results(
				$wpdb->prepare(
					"SELECT id FROM {$wpdb->prefix}attic_quarantine_batches
					WHERE id = %d AND restored_at IS NULL",
					$batch_id
				)
			);
		} else {
			// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- own tables; unique operational data, caching not applicable.
			$batches = $wpdb->get_results(
				"SELECT id FROM {$wpdb->prefix}attic_quarantine_batches
				WHERE restored_at IS NULL AND purge_after IS NOT NULL AND purge_after <= NOW()"
			);
		}

		$purged = 0;

		foreach ( (array) $batches as $batch ) {
			// Drop any renamed tables in this batch.
			// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- own tables.
			// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- own tables; unique operational data, caching not applicable.
			$table_items = $wpdb->get_results(
				$wpdb->prepare(
					"SELECT restore_hint FROM {$wpdb->prefix}attic_quarantine
					WHERE batch_id = %d AND target_type = %s AND restored_at IS NULL",
					$batch->id,
					Finding::TYPE_TABLE
				)
			);
			foreach ( (array) $table_items as $item ) {
				$hint    = json_decode( (string) $item->restore_hint, true );
				$renamed = (string) ( $hint['renamed_to'] ?? '' );
				if ( '' !== $renamed && self::table_exists( $renamed ) ) {
					// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.DirectDatabaseQuery.SchemaChange -- final irreversible drop behind a 30-day window and typed confirmation.
					$wpdb->query( $wpdb->prepare( 'DROP TABLE IF EXISTS %i', $renamed ) );
				}
			}

			// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- own tables; unique operational data, caching not applicable.
			$wpdb->delete( "{$wpdb->prefix}attic_quarantine", [ 'batch_id' => $batch->id ] );
			// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- own tables; unique operational data, caching not applicable.
			$wpdb->delete( "{$wpdb->prefix}attic_quarantine_batches", [ 'id' => $batch->id ] );
			++$purged;
		}

		return $purged;
	}

	private static function table_exists( string $name ): bool {
		global $wpdb;
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- schema introspection.
		return (bool) $wpdb->get_var( $wpdb->prepare( 'SHOW TABLES LIKE %s', $name ) );
	}

	/**
	 * Cache invalidation is where this silently breaks: after ANY direct
	 * option write or delete, clear both the per-option cache AND alloptions,
	 * or a stale blob keeps serving an option you just removed.
	 */
	private static function flush_option_cache( string $name ): void {
		wp_cache_delete( $name, 'options' );
		wp_cache_delete( 'alloptions', 'options' );
	}
}
