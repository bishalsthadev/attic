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

/* ---------- Rule 6: orphaned meta, one per table ---------- */

// Every supported meta table must report, not just the first: each is its own
// scan phase, and a shared keyset cursor used to hide every phase after the
// first one that returned rows.
$meta_fixture_keys = [];

foreach ( attic_fixture_meta_tables() as $spec ) {
	$found = null;
	foreach ( $f as $key => $row ) {
		if ( 'meta' !== $row['target_type'] ) {
			continue;
		}
		$evidence = json_decode( (string) $row['evidence'], true );
		if ( ! is_array( $evidence ) ) {
			continue;
		}
		if ( ( $evidence['meta_table'] ?? '' ) === $spec['label']
			&& ( $evidence['meta_key'] ?? '' ) === 'atticfx_orphan_meta' ) {
			$found               = $row;
			$meta_fixture_keys[] = $key;
			break;
		}
	}

	attic_expect(
		null !== $found,
		"Rule 6 flags orphaned {$spec['label']} row"
	);

	attic_expect(
		null !== $found && ( $found['confidence'] ?? '' ) === 'high',
		"Rule 6 keeps orphaned {$spec['label']} at high confidence after reference scan"
	);
}

/* ---------- quarantine round trip for an orphaned meta row ---------- */

// This rule is the only one that emits high confidence unprompted, and it is
// the newest destructive path, so the undo has to be proven, not assumed.
if ( $meta_fixture_keys ) {
	$meta_row  = $f[ $meta_fixture_keys[0] ];
	$meta_evid = json_decode( (string) $meta_row['evidence'], true );
	$meta_id   = (int) ( $meta_evid['meta_id'] ?? 0 );

	$result = \Attic\Quarantine\Quarantine::quarantine_finding_ids(
		[ (int) $meta_row['id'] ],
		'acceptance'
	);

	attic_expect(
		1 === $result['quarantined'],
		'Orphaned meta row can actually be quarantined'
	);

	// phpcs:ignore WordPress.DB.DirectDatabaseQuery -- acceptance harness.
	$still_there = (bool) $wpdb->get_var(
		$wpdb->prepare( "SELECT 1 FROM {$wpdb->postmeta} WHERE meta_id = %d", $meta_id )
	);
	attic_expect( ! $still_there, 'Quarantined meta row is removed from the table' );

	$restored = \Attic\Quarantine\Quarantine::restore_batch( (int) $result['batch_id'] );
	attic_expect( 1 === $restored['restored'], 'Quarantined meta row restores' );

	// phpcs:ignore WordPress.DB.DirectDatabaseQuery -- acceptance harness.
	$value = $wpdb->get_var(
		$wpdb->prepare( "SELECT meta_value FROM {$wpdb->postmeta} WHERE meta_id = %d", $meta_id )
	);
	attic_expect( 'stale-meta' === $value, 'Restored meta row keeps its id and value' );
}

/* ---------- the release gate: no unexpected high-confidence findings ---------- */

$fixture_keys = array_merge( [
	'option:atticfx_bloat_option',
	'cron:atticfx_ghost_event',
	'table:' . $wpdb->prefix . ATTIC_FIXTURE_TABLE,
	'transient:_transient_atticfx_expired',
	'option:atticdl_leftover_setting',
], $meta_fixture_keys );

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

$leftover_meta = 0;
foreach ( $g as $row ) {
	if ( 'meta' !== $row['target_type'] ) {
		continue;
	}
	$evidence = json_decode( (string) $row['evidence'], true );
	if ( is_array( $evidence ) && ( $evidence['meta_key'] ?? '' ) === 'atticfx_orphan_meta' ) {
		++$leftover_meta;
	}
}
attic_expect( 0 === $leftover_meta, 'Orphaned meta fixtures gone after removal' );

echo "\n" . ( $GLOBALS['attic_failures']
	? 'ACCEPTANCE FAILED (' . count( $GLOBALS['attic_failures'] ) . ')'
	: 'ALL CHECKS PASSED' ) . "\n";
exit( $GLOBALS['attic_failures'] ? 1 : 0 );
