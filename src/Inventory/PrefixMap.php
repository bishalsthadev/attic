<?php
namespace Attic\Inventory;

defined( 'ABSPATH' ) || exit;

/**
 * The curated attribution map: prefix -> plugin. Longest-prefix-wins.
 * Seeded from data/prefix-map.json; the map itself grows over time.
 */
final class PrefixMap {

	private const DEFAULT_PATH = 'data/prefix-map.json';

	private array $entries;

	/** @var array<string,array> slug => entry */
	private array $by_slug = [];

	private function __construct( array $entries ) {
		usort(
			$entries,
			static fn( $a, $b ) => strlen( $b['slug'] ?? '' ) <=> strlen( $a['slug'] ?? '' )
		);
		$this->entries = $entries;
		foreach ( $entries as $entry ) {
			if ( ! empty( $entry['slug'] ) ) {
				$this->by_slug[ $entry['slug'] ] = $entry;
			}
		}
	}

	public static function load(): self {
		static $self = null;
		if ( $self ) {
			return $self;
		}

		$path = apply_filters(
			'attic_prefix_map_path',
			WP_PLUGIN_DIR . '/' . dirname( plugin_basename( \Attic\ATTIC_FILE ) ) . '/' . self::DEFAULT_PATH
		);

		$decoded = [];
		if ( is_readable( $path ) ) {
			$raw     = (string) file_get_contents( $path ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents -- bundled static data file, not remote.
			$parsed  = json_decode( $raw, true );
			if ( is_array( $parsed['entries'] ?? null ) ) {
				$decoded = $parsed['entries'];
			}
		}

		return $self = new self( $decoded );
	}

	/** @return array[] */
	public function entries(): array {
		return $this->entries;
	}

	public function entry_count(): int {
		return count( $this->entries );
	}

	public function version(): string {
		return (string) get_option( 'attic_map_version', '' );
	}

	/**
	 * Attribute a candidate name (option, table suffix or cron hook) to a
	 * plugin by longest matching option/table/cron prefix.
	 *
	 * @return array{slug:string,name:string,volatile:bool}|null
	 */
	public function attribute( string $name ): ?array {
		foreach ( $this->entries as $entry ) {
			foreach ( [ 'options', 'tables', 'cron' ] as $kind ) {
				foreach ( (array) ( $entry[ $kind ] ?? [] ) as $prefix ) {
					if ( '' !== $prefix && str_starts_with( $name, $prefix ) ) {
						return [
							'slug'     => (string) ( $entry['slug'] ?? '' ),
							'name'     => (string) ( $entry['name'] ?? $entry['slug'] ),
							'volatile' => ! empty( $entry['volatile'] ),
						];
					}
				}
			}
		}
		return null;
	}
}
