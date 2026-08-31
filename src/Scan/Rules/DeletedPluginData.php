<?php
namespace Attic\Scan\Rules;

use Attic\Inventory\Installed;
use Attic\Inventory\PrefixMap;
use Attic\Scan\Cursor;
use Attic\Scan\Finding;

defined( 'ABSPATH' ) || exit;

/**
 * Leftovers from deleted plugins.
 *
 * Ground truth comes from Inventory\Installed: a plugin on disk — active,
 * inactive or network-active — means its data is NEVER flagged here. Only
 * map entries whose owning plugin appears in none of the installed sources
 * produce candidates, and only below high confidence until the reference
 * indexer exists.
 */
final class DeletedPluginData implements Rule {

	private const MAX_PER_ENTRY = 200;

	public function id(): string {
		return 'deleted_plugin_data';
	}

	public function label(): string {
		return __( 'Leftovers from deleted plugins', 'attic-safe-database-audit' );
	}

	public function target_type(): string {
		return Finding::TYPE_OPTION;
	}

	public function batch( Cursor $cursor ): array {
		global $wpdb;

		$installed = Installed::instance();
		$map       = PrefixMap::load();
		$entries   = $map->entries();

		$index = $cursor->stat( 'entry_index', 0 );
		if ( $index >= count( $entries ) ) {
			return [ [], $cursor->mark_done() ];
		}

		$findings = [];

		// Process a slice of map entries per tick to respect the budget.
		$end = min( $index + 5, count( $entries ) );

		for ( ; $index < $end; $index++ ) {
			$entry = $entries[ $index ];
			$slug  = (string) ( $entry['slug'] ?? '' );

			if ( '' === $slug || ! empty( $entry['volatile'] ) ) {
				continue;
			}

			// The core assertion of this whole rule:
			if ( $installed->has_plugin_dir( $slug ) ) {
				continue; // Installed-but-inactive is not deleted.
			}

			foreach ( array_unique( (array) ( $entry['options'] ?? [] ) ) as $prefix ) {
				if ( '' === $prefix ) {
					continue;
				}
				// phpcs:ignore WordPress.DB.DirectDatabaseQuery -- prefix lookup on own analysis target.
				$rows = $wpdb->get_col(
					$wpdb->prepare(
						"SELECT option_name FROM {$wpdb->options}
						WHERE option_name LIKE %s LIMIT %d",
						$wpdb->esc_like( $prefix ) . '%',
						self::MAX_PER_ENTRY + 1
					)
				);
				foreach ( array_slice( (array) $rows, 0, self::MAX_PER_ENTRY ) as $option_name ) {
					if ( AutoloadBloat::is_protected( $option_name ) ) {
						continue;
					}
					$findings[] = $this->finding(
						Finding::TYPE_OPTION,
						(string) $option_name,
						$slug,
						(int) ( $entry['size_bytes'] ?? 0 )
					);
				}
			}
		}

		$done = $index >= count( $entries );

		$new_cursor = new Cursor(
			0,
			$done,
			array_merge( $cursor->stats(), [
				'entry_index' => $index,
				'found'       => $cursor->stat( 'found', 0 ) + count( $findings ),
			] )
		);

		return [ $findings, $new_cursor ];
	}

	private function finding( string $type, string $key, string $slug, int $size ): Finding {
		return new Finding(
			rule: $this->id(),
			target_type: $type,
			target_key: $key,
			size_bytes: $size,
			confidence: Finding::CONF_REVIEW, // Capped: reference scan pending.
			attributed_slug: $slug,
			attributed_state: 'absent',
			evidence: [
				'reason'         => 'owner_absent_from_disk',
				'owner'          => $slug,
				'reference_scan' => 'pending',
				'reference_note' => __( 'wp-content has not been searched for this name yet.', 'attic-safe-database-audit' ),
			],
		);
	}
}
