<?php
namespace Attic\Scan\Rules;

use Attic\Inventory\Installed;
use Attic\Inventory\PrefixMap;
use Attic\Scan\Cursor;
use Attic\Scan\Finding;

defined( 'ABSPATH' ) || exit;

/**
 * Tables outside core's list, unclaimed by any installed plugin, attributed
 * by prefix. Quarantine for a table is a RENAME, never a drop — but that is
 * the action layer; the scan only reports.
 */
final class OrphanTables implements Rule {

	public function id(): string {
		return 'orphan_tables';
	}

	public function label(): string {
		return __( 'Orphaned tables', 'attic-safe-database-audit' );
	}

	public function target_type(): string {
		return Finding::TYPE_TABLE;
	}

	/**
	 * @return array[] name, bytes, rows
	 */
	public static function candidate_tables(): array {
		global $wpdb;

		$core = array_fill_keys( $wpdb->tables( 'all' ), true );
		foreach ( $wpdb->tables( 'global' ) as $global ) {
			$core[ $global ] = true;
		}
		// Our own storage is never a finding — match on the logical suffix
		// regardless of the site's table prefix (e.g. wp_pc_attic_*).
		$attic_prefixes = array_map(
			static fn( string $own ) => $wpdb->prefix . $own,
			[ 'attic_scans', 'attic_findings', 'attic_quarantine_batches', 'attic_quarantine', 'attic_usage' ]
		);
		// Also exclude tables where the suffix itself contains 'attic_' to
		// handle non-standard nested prefixes (e.g. wp_pc_attic_*).
		$attic_suffix_match = static fn( string $name ) => str_contains( $name, '_attic_' );
		foreach ( $attic_prefixes as $attic_table ) {
			$core[ $attic_table ] = true;
		}
		$core = apply_filters( 'attic_protected_tables', $core );

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery -- schema introspection has no core API; read-only.
		$rows = $wpdb->get_results( 'SHOW TABLE STATUS', ARRAY_A );
		if ( ! is_array( $rows ) ) {
			return [];
		}

		$candidates = [];
		foreach ( $rows as $row ) {
			$name = (string) ( $row['Name'] ?? '' );
			if ( '' === $name || isset( $core[ $name ] ) || $attic_suffix_match( $name ) ) {
				continue;
			}
			$candidates[] = [
				'name'  => $name,
				'bytes' => (int) ( $row['Data_length'] ?? 0 ) + (int) ( $row['Index_length'] ?? 0 ),
				'rows'  => (int) ( $row['Rows'] ?? 0 ),
			];
		}

		return $candidates;
	}

	public function batch( Cursor $cursor ): array {
		$installed = Installed::instance();
		$map       = PrefixMap::load();

		$findings = [];

		// Single-pass rule: table counts are small; everything fits one batch.
		if ( $cursor->done ) {
			return [ [], $cursor ];
		}

		foreach ( self::candidate_tables() as $table ) {
			$name       = $table['name'];
			$suffix     = str_starts_with( $name, $GLOBALS['wpdb']->prefix )
				? substr( $name, strlen( $GLOBALS['wpdb']->prefix ) )
				: $name;

			$attributed = $map->attribute( $suffix ) ?? $map->attribute( $name );

			// A table you cannot attribute at all is review — unattributable
			// is not the same as unused.
			if ( null === $attributed ) {
				$confidence = Finding::CONF_REVIEW;
				$slug       = null;
				$state      = 'unknown';
			} elseif ( $installed->has_plugin_dir( $attributed['slug'] ) || $attributed['volatile'] ) {
				continue; // Owned by something present on disk: not orphaned.
			} else {
				// Owner absent from disk. Code refs still pending in v1 scan,
				// so honesty caps this at review until reference scanning runs.
				$confidence = Finding::CONF_REVIEW;
				$slug       = $attributed['slug'];
				$state      = 'absent';
			}

			$findings[] = new Finding(
				rule: $this->id(),
				target_type: Finding::TYPE_TABLE,
				target_key: $name,
				size_bytes: $table['bytes'],
				confidence: $confidence,
				attributed_slug: $slug,
				attributed_state: $state,
				evidence: [
					'reason'           => $state,
					'estimated_rows'   => $table['rows'],
					'reclaimable'      => size_format( $table['bytes'] ),
					'reference_scan'   => 'pending',
					'reference_note'   => __( 'Table suffix was not searched against wp-content yet.', 'attic-safe-database-audit' ),
				],
			);
		}

		$total_bytes = array_sum( array_column( $findings, 'size_bytes' ) );

		$new_cursor = new Cursor(
			0,
			true,
			[
				'total_bytes' => $total_bytes,
				'found'       => count( $findings ),
			]
		);

		return [ $findings, $new_cursor ];
	}
}
