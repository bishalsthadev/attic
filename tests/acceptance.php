<?php
/**
 * Attic acceptance suite.
 *
 *   wp eval-file wp-content/plugins/attic/tests/acceptance.php
 *
 * Injects fixtures, runs a full scan, asserts every fixture is found with
 * the expected confidence, and — the release gate — asserts ZERO
 * high-confidence findings that are NOT our known fixtures. A single
 * unexpected high-confidence finding fails the run: that is the "it killed
 * my website" failure mode this plugin exists to prevent.
 *
 * The full spec matrix (25 popular plugins active, then 12 deactivated,
 * zero high-confidence findings in both states) runs the same assertions
 * against those environments; this script implements the assertion engine
 * and the fixture positives on whatever plugins this site has.
 */

defined( 'ABSPATH' ) || exit;

require_once __DIR__ . '/fixtures.php';

global $wpdb;

// Keep the reference indexer out of our own source tree, otherwise these
// test files literal-match every needle and demote everything to review.
$attic_dir = WP_PLUGIN_DIR . '/attic';
add_filter(
	'attic_reference_scan_roots',
	static function ( array $roots ) use ( $attic_dir ): array {
		return array_values(
			array_filter(
				$roots,
				static fn( $root ) => ! str_starts_with( (string) $root, $attic_dir )
			)
		);
	}
);

// Rule 5 needs an owner-absent map entry for atticdl_*.
$map_filter = static function ( string $path ): string {
	$map = json_decode( (string) file_get_contents( $path ), true ); // phpcs:ignore WordPress.WP.AlternativeFunctions -- test harness.
	if ( ! is_array( $map ) ) {
		return $path;
	}
	$map['entries'][] = [
		'slug'     => 'attic-deleted-fixture-plugin',
		'name'     => 'Attic Deleted Fixture Plugin',
		'options'  => [ 'atticdl_' ],
		'tables'   => [],
		'cron'     => [ 'atticdl_' ],
		'volatile' => false,
	];
	$tmp = get_temp_dir() . 'attic-fixture-prefix-map.json';
	file_put_contents( $tmp, wp_json_encode( $map ) ); // phpcs:ignore WordPress.WP.AlternativeFunctions -- test harness.
	return $tmp;
};
add_filter( 'attic_prefix_map_path', $map_filter );

function attic_acceptance_scan(): int {
	global $wpdb;

	$wpdb->update(
		"{$wpdb->prefix}attic_scans",
		[ 'status' => 'aborted', 'finished_at' => current_time( 'mysql' ) ],
		[ 'status' => 'running' ]
	);
	$wpdb->insert(
		"{$wpdb->prefix}attic_scans",
		[
			'started_at'      => current_time( 'mysql' ),
			'status'          => 'running',
			'ruleset_version' => \Attic\ATTIC_VERSION,
			'wp_version'      => get_bloginfo( 'version' ),
			'stats'           => wp_json_encode( [] ),
		]
	);
	$scan_id = (int) $wpdb->insert_id;
	\Attic\Support\ScannerState::save_cursors( $scan_id, [] );

	for ( $i = 0; $i < 500; $i++ ) {
		$payload = \Attic\Scan\Scanner::tick_payload( $scan_id );
		if ( ! empty( $payload['done'] ) ) {
			break;
		}
	}

	// phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- CLI harness.
	// phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- CLI harness.
	echo "scan #{$scan_id}\n";
	return $scan_id;
}

/** @return array<string,array> fingerprinted rows of the scan */
function attic_acceptance_findings( int $scan_id ): array {
	global $wpdb;
	$rows = $wpdb->get_results(
		$wpdb->prepare(
			'SELECT * FROM %i WHERE scan_id = %d',
			"{$wpdb->prefix}attic_findings",
			$scan_id
		),
		ARRAY_A
	);
	$out = [];
	foreach ( (array) $rows as $row ) {
		$out[ $row['target_type'] . ':' . $row['target_key'] ] = $row;
	}
	return $out;
}

$GLOBALS['attic_failures'] = [];

function attic_expect( bool $cond, string $label ): void {
	// phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- CLI harness; no browser output.
	echo ( $cond ? 'PASS  ' : 'FAIL  ' ) . $label . "\n";
	if ( ! $cond ) {
		$GLOBALS['attic_failures'][] = $label;
	}
}

/* ---------- inject + scan with fixtures present ---------- */

attic_fixtures_inject();
$scan_id = attic_acceptance_scan();
$f = attic_acceptance_findings( $scan_id );

attic_expect(
	isset( $f['option:atticfx_bloat_option'] ),
	'Rule 1 flags oversized autoloaded option'
);

attic_expect(
	isset( $f['cron:atticfx_ghost_event'] ),
	'Rule 2 flags ghost cron event'
);

attic_expect(
	isset( $f['table:' . $wpdb->prefix . ATTIC_FIXTURE_TABLE] ),
	'Rule 3 flags orphan table'
);

attic_expect(
	isset( $f['transient:_transient_atticfx_expired'] )
	&& ( $f['transient:_transient_atticfx_expired']['confidence'] ?? '' ) === 'high',
	'Rule 4 flags expired transient as high confidence'
);

attic_expect(
	isset( $f['option:atticdl_leftover_setting'] )
	&& ( $f['option:atticdl_leftover_setting']['attributed_state'] ?? '' ) === 'absent',
	'Rule 5 attributes leftover to owner absent from disk'
);

/* ---------- the release gate: no unexpected high-confidence findings ---------- */

$fixture_keys = [
	'option:atticfx_bloat_option',
	'cron:atticfx_ghost_event',
	'table:' . $wpdb->prefix . ATTIC_FIXTURE_TABLE,
	'transient:_transient_atticfx_expired',
	'option:atticdl_leftover_setting',
];

$unexpected_high = [];
foreach ( $f as $key => $row ) {
	if ( ( $row['confidence'] ?? '' ) === 'high' && ! in_array( $key, $fixture_keys, true ) ) {
		$unexpected_high[] = $key . ' (' . $row['rule'] . ')';
	}
}

attic_expect(
	array() === $unexpected_high,
	'Zero unexpected high-confidence findings'
		. ( $unexpected_high ? ': ' . implode( ', ', array_slice( $unexpected_high, 0, 5 ) ) : '' )
);

/* ---------- cleanup + re-scan: site returns to clean ---------- */

attic_fixtures_remove();
$clean_scan = attic_acceptance_scan();
$g          = attic_acceptance_findings( $clean_scan );

foreach ( $fixture_keys as $key ) {
	attic_expect( ! isset( $g[ $key ] ), "Fixture gone after removal: {$key}" );
}

echo "\n" . ( $GLOBALS['attic_failures']
	? 'ACCEPTANCE FAILED (' . count( $GLOBALS['attic_failures'] ) . ')'
	: 'ALL CHECKS PASSED' ) . "\n";
exit( $GLOBALS['attic_failures'] ? 1 : 0 );
