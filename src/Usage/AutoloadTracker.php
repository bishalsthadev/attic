<?php
namespace Attic\Usage;

use Attic\Support\Settings;

defined( 'ABSPATH' ) || exit;

/**
 * Runtime autoload tracking.
 *
 * Autoloaded options all arrive in one blob (alloptions), so "loaded" is not
 * "read". To learn which large options are actually read we register the
 * dynamic `option_{$name}` filter for tracked candidates only — never a
 * filter per option on the site. Reads accumulate in memory and are flushed
 * as ONE batched upsert on shutdown.
 */
final class AutoloadTracker {

	/** Upper bound on per-request filter registrations. */
	private const MAX_TRACKED = 300;

	private const BUFFER_OPTION = 'attic_usage_buffer';

	private array $seen = [];

	private bool $flush_registered = false;

	private const REQUESTS_OPTION = 'attic_usage_requests';

	public static function init(): void {
		$self       = new self();
		$candidates = self::tracked_candidates();

		foreach ( $candidates as $name ) {
			add_filter( 'option_' . $name, [ $self, 'note_read' ], 10, 1 );
		}

		// Count tracked requests regardless of whether any candidate was
		// read — "200+ tracked requests" must mean something even when the
		// big options are quiet.
		add_action( 'shutdown', [ $self, 'count_request' ], PHP_INT_MIN );
	}

	/**
	 * Candidates = currently autoloaded options above the reporting floor,
	 * capped. These are exactly the options Rule 1 can flag, so these are
	 * exactly the ones whose usage matters.
	 *
	 * @return string[]
	 */
	private static function tracked_candidates(): array {
		$floor     = Settings::load()->autoload_size_floor();
		$allopts   = wp_load_alloptions();
		$candidate = [];

		foreach ( $allopts as $name => $value ) {
			if ( is_string( $value ) && strlen( $value ) >= $floor ) {
				$candidate[] = $name;
			}
			if ( count( $candidate ) >= self::MAX_TRACKED ) {
				break;
			}
		}

		return apply_filters( 'attic_tracked_autoload_options', $candidate );
	}

	public function note_read( mixed $value ): mixed {
		$name = substr( (string) current_filter(), strlen( 'option_' ) );

		if ( ! isset( $this->seen[ $name ] ) ) {
			$this->seen[ $name ] = true;

			if ( ! $this->flush_registered ) {
				$this->flush_registered = true;
				add_action( 'shutdown', [ $this, 'flush' ] );
			}
		}

		return $value;
	}

	/**
	 * One tiny non-autoloaded write per request. This is the denominator
	 * that makes "unread" meaningful.
	 */
	public function count_request(): void {
		global $wpdb;

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery -- atomic counter increment; no core API does this without read-modify-write races.
		$updated = $wpdb->query(
			$wpdb->prepare(
				"UPDATE {$wpdb->options}
				SET option_value = CAST(option_value AS UNSIGNED) + 1
				WHERE option_name = %s",
				self::REQUESTS_OPTION
			)
		);

		if ( ! $updated ) {
			add_option( self::REQUESTS_OPTION, 1, '', false );
		}

		wp_cache_delete( self::REQUESTS_OPTION, 'options' );
	}

	public function flush(): void {
		global $wpdb;

		if ( ! $this->seen ) {
			return;
		}

		$now   = current_time( 'mysql' );
		$names = array_slice( array_keys( $this->seen ), 0, self::MAX_TRACKED );

		foreach ( $names as $name ) {
			// phpcs:ignore WordPress.DB.DirectDatabaseQuery -- batched runtime counter; no core API maintains read counts.
			$wpdb->query(
				$wpdb->prepare(
					"INSERT INTO {$wpdb->prefix}attic_usage (option_name, last_seen_at, seen_count)
					VALUES (%s, %s, 1)
					ON DUPLICATE KEY UPDATE last_seen_at = VALUES(last_seen_at), seen_count = seen_count + 1",
					$name,
					$now
				)
			);
		}
	}
}
