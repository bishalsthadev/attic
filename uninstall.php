<?php
/**
 * Uninstall cleanup for Attic.
 *
 * @package attic
 */

if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}

$attic_settings = get_option( 'attic_settings', [] );
$attic_keep     = is_array( $attic_settings ) && ! empty( $attic_settings['keep_data_on_uninstall'] );

if ( $attic_keep ) {
	return;
}

global $wpdb;

// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.DirectDatabaseQuery.SchemaChange -- uninstall; dropping own tables only.
$wpdb->query( "DROP TABLE IF EXISTS {$wpdb->prefix}attic_scans" );
// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.DirectDatabaseQuery.SchemaChange -- uninstall; dropping own tables only.
$wpdb->query( "DROP TABLE IF EXISTS {$wpdb->prefix}attic_findings" );
// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.DirectDatabaseQuery.SchemaChange -- uninstall; dropping own tables only.
$wpdb->query( "DROP TABLE IF EXISTS {$wpdb->prefix}attic_quarantine_batches" );
// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.DirectDatabaseQuery.SchemaChange -- uninstall; dropping own tables only.
$wpdb->query( "DROP TABLE IF EXISTS {$wpdb->prefix}attic_quarantine" );
// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.DirectDatabaseQuery.SchemaChange -- uninstall; dropping own tables only.
$wpdb->query( "DROP TABLE IF EXISTS {$wpdb->prefix}attic_usage" );

// Own options are never autoloaded.
delete_option( 'attic_settings' );
delete_option( 'attic_db_version' );
delete_option( 'attic_usage_requests' );
delete_option( 'attic_ref_index' );

// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- option-name pattern match during uninstall; runs once ever.
$attic_cursors = $wpdb->get_col(
	$wpdb->prepare(
		"SELECT option_name FROM {$wpdb->options} WHERE option_name LIKE %s",
		$wpdb->esc_like( 'attic_cursor_' ) . '%'
	)
);
foreach ( (array) $attic_cursors as $attic_name ) {
	delete_option( $attic_name );
}
