<?php
namespace Attic\Scan\Rules;

use Attic\Scan\Cursor;
use Attic\Scan\Finding;
use Attic\Support\Settings;

defined( 'ABSPATH' ) || exit;

/**
 * Stranded transients — the lowest-risk rule in the set.
 *
 * Phases (tracked in cursor stats):
 *   A. expired _transient_timeout_* pairs  -> high confidence
 *   B. timeout rows with no value row      -> high confidence
 *   C. large value rows with no timeout    -> info
 *
 * When an external object cache is active, transients never touch the
 * options table at all; finding none is then the CORRECT result and the
 * evidence says so explicitly.
 */
final class StrandedTransients implements Rule {

	private const CHUNK = 500;

	private const VALUE_PREFIX    = '_transient_';
	private const TIMEOUT_PREFIX  = '_transient_timeout_';
	private const SITE_VALUE      = '_site_transient_';
	private const SITE_TIMEOUT    = '_site_transient_timeout_';

	/**
	 * Core-managed transients. Their timeouts legitimately lapse and core
	 * regenerates them; flagging them is noise at best and update breakage
	 * at worst.
	 */
	private const PROTECTED_SUFFIXES = [
		'theme_roots',
		'update_core',
		'update_plugins',
		'update_themes',
	];

	public function id(): string {
		return 'stranded_transients';
	}

	public function label(): string {
		return __( 'Stranded transients', 'attic-safe-database-audit' );
	}

	public function target_type(): string {
		return Finding::TYPE_TRANSIENT;
	}

	public static function is_protected( string $key ): bool {
		foreach ( self::PROTECTED_SUFFIXES as $suffix ) {
			if ( $key === $suffix || str_ends_with( $key, '_' . $suffix ) ) {
				return true;
			}
		}
		return (bool) apply_filters( 'attic_protected_transients', false, $key );
	}

	public static function external_cache_active(): bool {
		return (bool) wp_using_ext_object_cache();
	}

	public function batch( Cursor $cursor ): array {
		global $wpdb;

		if ( self::external_cache_active() ) {
			return [
				[],
				new Cursor( 0, true, [ 'external_cache' => true ] ),
			];
		}

		return match ( $cursor->stat( 'phase', 'A' ) ) {
			'A' => $this->phase_expired( $cursor ),
			'B' => $this->phase_orphan_timeouts( $cursor ),
			default => $this->phase_value_only( $cursor ),
		};
	}

	private function phase_expired( Cursor $cursor ): array {
		global $wpdb;

		$now = time();

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery -- keyset scan of own analysis target; no core API reaches these rows.
		$rows = $wpdb->get_results(
			$wpdb->prepare(
				"SELECT option_id, option_name, option_value
				FROM {$wpdb->options}
				WHERE ( option_name LIKE %s OR option_name LIKE %s )
					AND option_id > %d
					AND option_value + 0 <= %d
				ORDER BY option_id ASC
				LIMIT %d",
				$wpdb->esc_like( self::TIMEOUT_PREFIX ) . '%',
				$wpdb->esc_like( self::SITE_TIMEOUT ) . '%',
				$cursor->last_id,
				$now,
				self::CHUNK + 1
			)
		);

		$has_more = is_array( $rows ) && count( $rows ) > self::CHUNK;
		$rows     = array_slice( (array) $rows, 0, self::CHUNK );

		$findings = [];
		foreach ( $rows as $row ) {
			$is_site   = str_starts_with( $row->option_name, self::SITE_TIMEOUT );
			$value_pre = $is_site ? self::SITE_VALUE : self::VALUE_PREFIX;
			$value_key = $value_pre . substr(
				$row->option_name,
				strlen( $is_site ? self::SITE_TIMEOUT : self::TIMEOUT_PREFIX )
			);

			if ( self::is_protected( $value_key ) ) {
				continue;
			}

			$findings[] = new Finding(
				rule: $this->id(),
				target_type: Finding::TYPE_TRANSIENT,
				target_key: $value_key,
				confidence: Finding::CONF_HIGH,
				evidence: [
					'reason'       => 'timeout_passed',
					'timeout_row'  => $row->option_name,
					'expired_at'   => gmdate( 'Y-m-d H:i:s', (int) $row->option_value ),
					'scope'        => $is_site ? 'site' : 'blog',
					'pair_removal' => __( 'Both the value row and the timeout row are removed together.', 'attic-safe-database-audit' ),
				],
			);
		}

		$last = $rows ? (int) end( $rows )->option_id : $cursor->last_id;

		$new_cursor = new Cursor(
			$last,
			! $has_more,
			array_merge( $cursor->stats(), [
				'phase' => $has_more ? 'A' : 'B',
				'expired_found' => $cursor->stat( 'expired_found', 0 ) + count( $findings ),
			] )
		);

		return [ $findings, $new_cursor ];
	}

	private function phase_orphan_timeouts( Cursor $cursor ): array {
		global $wpdb;

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery -- see phase A.
		$rows = $wpdb->get_results(
			$wpdb->prepare(
				"SELECT t.option_id, t.option_name
				FROM {$wpdb->options} t
				LEFT JOIN {$wpdb->options} v
					ON v.option_name = CONCAT( '_transient_', SUBSTRING( t.option_name, %d ) )
				WHERE t.option_name LIKE %s
					AND v.option_id IS NULL
					AND t.option_id > %d
				ORDER BY t.option_id ASC
				LIMIT %d",
				strlen( self::TIMEOUT_PREFIX ) + 1,
				$wpdb->esc_like( self::TIMEOUT_PREFIX ) . '%',
				$cursor->last_id,
				self::CHUNK + 1
			)
		);

		$has_more = is_array( $rows ) && count( $rows ) > self::CHUNK;
		$rows     = array_slice( (array) $rows, 0, self::CHUNK );

		$findings = [];
		foreach ( $rows as $row ) {
			$findings[] = new Finding(
				rule: $this->id(),
				target_type: Finding::TYPE_TRANSIENT,
				target_key: '_transient_' . substr( $row->option_name, strlen( self::TIMEOUT_PREFIX ) ),
				confidence: Finding::CONF_HIGH,
				evidence: [
					'reason'      => 'timeout_row_without_value',
					'timeout_row' => $row->option_name,
				],
			);
		}

		$last = $rows ? (int) end( $rows )->option_id : $cursor->last_id;

		$new_cursor = new Cursor(
			$last,
			! $has_more,
			array_merge( $cursor->stats(), [
				'phase' => $has_more ? 'B' : 'C',
				'orphan_timeouts_found' => $cursor->stat( 'orphan_timeouts_found', 0 ) + count( $findings ),
			] )
		);

		return [ $findings, $new_cursor ];
	}

	private function phase_value_only( Cursor $cursor ): array {
		global $wpdb;

		$floor = Settings::load()->autoload_size_floor();

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery -- see phase A.
		$rows = $wpdb->get_results(
			$wpdb->prepare(
				"SELECT option_id, option_name, LENGTH(option_value) AS sz
				FROM {$wpdb->options}
				WHERE ( option_name LIKE %s OR option_name LIKE %s )
					AND option_name NOT LIKE %s
					AND option_name NOT LIKE %s
					AND option_id > %d
					AND LENGTH(option_value) >= %d
				ORDER BY option_id ASC
				LIMIT %d",
				$wpdb->esc_like( self::VALUE_PREFIX ) . '%',
				$wpdb->esc_like( self::SITE_VALUE ) . '%',
				$wpdb->esc_like( self::TIMEOUT_PREFIX ) . '%',
				$wpdb->esc_like( self::SITE_TIMEOUT ) . '%',
				$cursor->last_id,
				$floor,
				self::CHUNK + 1
			)
		);

		$has_more = is_array( $rows ) && count( $rows ) > self::CHUNK;
		$rows     = array_slice( (array) $rows, 0, self::CHUNK );

		$findings = [];
		foreach ( $rows as $row ) {
			if ( self::is_protected( $row->option_name ) ) {
				continue;
			}
			$findings[] = new Finding(
				rule: $this->id(),
				target_type: Finding::TYPE_TRANSIENT,
				target_key: $row->option_name,
				size_bytes: (int) $row->sz,
				confidence: Finding::CONF_INFO,
				evidence: [
					'reason' => 'large_transient_without_timeout',
					'note'   => __( 'Legitimate but large; informational only.', 'attic-safe-database-audit' ),
				],
			);
		}

		$last = $rows ? (int) end( $rows )->option_id : $cursor->last_id;

		$new_cursor = new Cursor(
			$last,
			! $has_more,
			array_merge( $cursor->stats(), [
				'phase' => $has_more ? 'C' : 'done',
				'large_value_found' => $cursor->stat( 'large_value_found', 0 ) + count( $findings ),
			] )
		);

		return [ $findings, $new_cursor ];
	}
}
