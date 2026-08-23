<?php
/**
 * Attic fixture generator.
 *
 * Injects known-bad data so every rule has a positive case and every
 * restore path has a round trip. Run with:
 *   wp eval-file wp-content/plugins/attic/tests/fixtures.php inject
 *   wp eval-file wp-content/plugins/attic/tests/fixtures.php remove
 *
 * All fixture names are prefixed atticfx_ / atticdl_ so they never collide
 * with real data.
 */

defined( 'ABSPATH' ) || exit;

const ATTIC_FIXTURE_TABLE = 'atticfx_orphan_table';

function attic_fixtures_inject(): void {
	global $wpdb;

	// Rule 1: oversized autoloaded option (20 KB).
	add_option( 'atticfx_bloat_option', str_repeat( 'a', 20480 ), '', true );

	// Rule 2: ghost cron event — scheduled, never registered by any code.
	if ( ! wp_next_scheduled( 'atticfx_ghost_event' ) ) {
		wp_schedule_event( time() + HOUR_IN_SECONDS, 'hourly', 'atticfx_ghost_event' );
	}

	// Rule 3: orphaned table outside core's list, owned by nobody.
	// phpcs:ignore WordPress.DB.DirectDatabaseQuery -- fixture DDL.
	$wpdb->query(
		$wpdb->prepare(
			'CREATE TABLE IF NOT EXISTS %i (
				id bigint unsigned NOT NULL AUTO_INCREMENT,
				payload varchar(255) NOT NULL DEFAULT "",
				PRIMARY KEY  (id)
			)',
			$wpdb->prefix . ATTIC_FIXTURE_TABLE
		)
	);

	// Rule 4: expired transient pair.
	set_transient( 'atticfx_expired', 'stale-value', 60 );
	update_option(
		'_transient_timeout_atticfx_expired',
		(string) ( time() - DAY_IN_SECONDS ),
		false
	);

	// Rule 5: leftovers from a deleted plugin (map entry added by the
	// acceptance suite via attic_prefix_map_path filter).
	add_option( 'atticdl_leftover_setting', 'x', '', false );

	echo "fixtures injected\n";
}

function attic_fixtures_remove(): void {
	global $wpdb;

	delete_option( 'atticfx_bloat_option' );
	delete_option( 'atticdl_leftover_setting' );
	delete_option( '_transient_atticfx_expired' );
	delete_option( '_transient_timeout_atticfx_expired' );
	wp_unschedule_hook( 'atticfx_ghost_event' );

	// phpcs:ignore WordPress.DB.DirectDatabaseQuery -- fixture DDL cleanup.
	$wpdb->query(
		$wpdb->prepare( 'DROP TABLE IF EXISTS %i', $wpdb->prefix . ATTIC_FIXTURE_TABLE )
	);

	echo "fixtures removed\n";
}

$command = $argv[1] ?? '';

match ( $command ) {
	'inject' => attic_fixtures_inject(),
	'remove' => attic_fixtures_remove(),
	default  => echo_usage(),
};

function echo_usage(): void {
	echo "usage: wp eval-file fixtures.php [inject|remove]\n";
}
