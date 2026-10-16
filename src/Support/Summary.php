<?php
namespace Attic\Support;

use Attic\Scan\Finding;

defined( 'ABSPATH' ) || exit;

/**
 * Read-only numbers shared by the dashboard widget, Site Health and notices.
 *
 * Every method is safe to call before Attic has ever scanned: missing tables
 * or rows come back as zeros and nulls, never as database errors.
 */
final class Summary {

	/** Site Health's default autoload limit (core filters it, so do we). */
	public static function autoload_limit(): int {
		// phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- reading core's own Site Health filter so Attic matches it.
		return (int) apply_filters( 'site_status_autoloaded_options_size_limit', 800000 );
	}

	/**
	 * Autoloaded bytes right now, measured the same way the scan does.
	 * One indexed aggregate query on the options table.
	 */
	public static function live_autoload_bytes(): int {
		global $wpdb;

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- live measurement; caching would defeat the point.
		return (int) $wpdb->get_var(
			"SELECT SUM(LENGTH(option_value)) FROM {$wpdb->options}
			WHERE autoload IN ('yes','on','auto','auto-on')"
		);
	}

	/**
	 * Latest completed scan, or null when there is none yet.
	 *
	 * @return array{id:int,finished_at:string,autoload_bytes:int,autoload_count:int}|null
	 */
	public static function latest_scan(): ?array {
		global $wpdb;

		if ( ! Schema::is_ready() ) {
			return null;
		}

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- own tables; single-row lookup.
		$row = $wpdb->get_row(
			"SELECT id, finished_at, stats FROM {$wpdb->prefix}attic_scans
			WHERE status = 'done' ORDER BY id DESC LIMIT 1"
		);

		if ( ! $row ) {
			return null;
		}

		$stats = json_decode( (string) $row->stats, true );
		$stats = is_array( $stats ) ? $stats : [];

		return [
			'id'             => (int) $row->id,
			'finished_at'    => (string) $row->finished_at,
			'autoload_bytes' => (int) ( $stats['autoload_bloat']['total_bytes'] ?? 0 ),
			'autoload_count' => (int) ( $stats['autoload_bloat']['total_count'] ?? 0 ),
		];
	}

	/**
	 * Open findings on a scan, grouped by confidence.
	 *
	 * @return array{high:array{count:int,bytes:int},review:array{count:int,bytes:int},info:array{count:int,bytes:int}}
	 */
	public static function open_findings( int $scan_id ): array {
		global $wpdb;

		$out = [
			Finding::CONF_HIGH   => [ 'count' => 0, 'bytes' => 0 ],
			Finding::CONF_REVIEW => [ 'count' => 0, 'bytes' => 0 ],
			Finding::CONF_INFO   => [ 'count' => 0, 'bytes' => 0 ],
		];

		if ( $scan_id <= 0 ) {
			return $out;
		}

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- own tables; per-scan aggregate.
		$rows = $wpdb->get_results(
			$wpdb->prepare(
				"SELECT confidence, COUNT(*) AS n, SUM(size_bytes) AS bytes
				FROM {$wpdb->prefix}attic_findings
				WHERE scan_id = %d AND state = %s
				GROUP BY confidence",
				$scan_id,
				Finding::STATE_OPEN
			)
		);

		foreach ( (array) $rows as $row ) {
			if ( isset( $out[ $row->confidence ] ) ) {
				$out[ $row->confidence ] = [
					'count' => (int) $row->n,
					'bytes' => (int) $row->bytes,
				];
			}
		}

		return $out;
	}

	/** Has this site ever quarantined something that was not restored? */
	public static function has_kept_quarantine(): bool {
		global $wpdb;

		if ( ! Schema::is_ready() ) {
			return false;
		}

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- own tables; existence check.
		return (bool) $wpdb->get_var(
			"SELECT id FROM {$wpdb->prefix}attic_quarantine_batches
			WHERE item_count > 0 AND restored_at IS NULL LIMIT 1"
		);
	}
}
