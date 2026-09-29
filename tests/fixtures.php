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

/** Parent ids that will never exist, so the meta rows pointing at them are orphans. */
const ATTIC_FIXTURE_ORPHAN_PARENT = 999000111;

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
		'CREATE TABLE IF NOT EXISTS ' . \Attic\Support\Sql::id( $wpdb->prefix . ATTIC_FIXTURE_TABLE ) . ' (
			id bigint unsigned NOT NULL AUTO_INCREMENT,
			payload varchar(255) NOT NULL DEFAULT "",
			PRIMARY KEY  (id)
		)'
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

	// Rule 6: orphaned meta in every supported table. One per table, because
	// each table is a separate scan phase and a shared cursor used to mask
	// every phase after the first.
	foreach ( attic_fixture_meta_tables() as $spec ) {
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery -- fixture insert.
		$wpdb->insert(
			$spec['table'],
			[
				$spec['fk'] => ATTIC_FIXTURE_ORPHAN_PARENT,
				'meta_key'   => 'atticfx_orphan_meta',
				'meta_value' => 'stale-meta',
			]
		);
	}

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
		'DROP TABLE IF EXISTS ' . \Attic\Support\Sql::id( $wpdb->prefix . ATTIC_FIXTURE_TABLE )
	);

	foreach ( attic_fixture_meta_tables() as $spec ) {
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery -- fixture cleanup.
		$wpdb->query(
			$wpdb->prepare(
				'DELETE FROM ' . \Attic\Support\Sql::id( $spec['table'] ) . ' WHERE ' . \Attic\Support\Sql::id( $spec['fk'] ) . ' = %d AND meta_key = %s',
				ATTIC_FIXTURE_ORPHAN_PARENT,
				'atticfx_orphan_meta'
			)
		);
	}

	echo "fixtures removed\n";
}

/**
 * The meta tables Rule 6 scans, addressed through $wpdb so the fixtures land
 * in the same place the rule looks (global user tables included).
 *
 * @return array<int,array{table:string, fk:string, label:string}>
 */
function attic_fixture_meta_tables(): array {
	global $wpdb;

	return [
		[ 'table' => $wpdb->postmeta, 'fk' => 'post_id', 'label' => 'postmeta' ],
		[ 'table' => $wpdb->commentmeta, 'fk' => 'comment_id', 'label' => 'commentmeta' ],
		[ 'table' => $wpdb->usermeta, 'fk' => 'user_id', 'label' => 'usermeta' ],
		[ 'table' => $wpdb->termmeta, 'fk' => 'term_id', 'label' => 'termmeta' ],
	];
}

// This file is also require'd by acceptance.php purely for its functions, so
// only act on an explicit subcommand instead of printing usage on include.
$command = $argv[1] ?? '';

switch ( $command ) {
	case 'inject':
		attic_fixtures_inject();
		break;
	case 'remove':
		attic_fixtures_remove();
		break;
	case '':
		break;
	default:
		echo_usage();
}

function echo_usage(): void {
	echo "usage: wp eval-file fixtures.php [inject|remove]\n";
}
