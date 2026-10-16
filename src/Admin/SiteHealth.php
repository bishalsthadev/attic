<?php
namespace Attic\Admin;

use Attic\Support\Caps;
use Attic\Support\Summary;

defined( 'ABSPATH' ) || exit;

/**
 * Site Health is where most people first meet the autoload problem, so Attic
 * shows up there: a link on core's own "Autoloaded options" warning, and a
 * test of its own reporting what the last scan found.
 *
 * Both read stored results only. Nothing here runs a scan.
 */
final class SiteHealth {

	/** A scan older than this is reported as stale. */
	private const STALE_DAYS = 30;

	public static function init(): void {
		add_filter( 'site_status_test_result', [ self::class, 'augment_core_autoload_test' ] );
		add_filter( 'site_status_tests', [ self::class, 'register_test' ] );
	}

	/**
	 * Add "Analyze with Attic" to core's autoloaded_options warning.
	 *
	 * @param mixed $result Test result array from core.
	 * @return mixed
	 */
	public static function augment_core_autoload_test( $result ) {
		if ( ! is_array( $result ) || ( $result['test'] ?? '' ) !== 'autoloaded_options' ) {
			return $result;
		}
		if ( 'good' === ( $result['status'] ?? '' ) || ! Caps::current_user_can() ) {
			return $result;
		}

		$result['actions'] = (string) ( $result['actions'] ?? '' ) . sprintf(
			'<p><a class="button button-primary" href="%1$s">%2$s</a> %3$s</p>',
			esc_url( ScanPage::url() ),
			esc_html__( 'Analyze with Attic', 'attic-safe-database-audit' ),
			esc_html(
				sprintf(
					/* translators: %d: number of days */
					__( 'See which plugin owns each large option, and quarantine leftovers with a %d-day undo.', 'attic-safe-database-audit' ),
					\Attic\Support\Settings::load()->purge_after_days()
				)
			)
		);

		return $result;
	}

	/**
	 * @param array<string,mixed> $tests
	 * @return array<string,mixed>
	 */
	public static function register_test( $tests ) {
		if ( ! is_array( $tests ) ) {
			return $tests;
		}
		$tests['direct']['attic_leftovers'] = [
			'label' => __( 'Leftover plugin data (Attic)', 'attic-safe-database-audit' ),
			'test'  => [ self::class, 'run_test' ],
		];
		return $tests;
	}

	/** @return array<string,mixed> */
	public static function run_test(): array {
		$result = [
			'label'       => __( 'No leftover plugin data was found in the last Attic scan', 'attic-safe-database-audit' ),
			'status'      => 'good',
			'badge'       => [
				'label' => __( 'Performance', 'attic-safe-database-audit' ),
				'color' => 'blue',
			],
			'description' => '<p>' . esc_html__( 'Attic looks for options, tables, cron events and meta left behind by plugins you have removed.', 'attic-safe-database-audit' ) . '</p>',
			'actions'     => sprintf(
				'<p><a href="%1$s">%2$s</a></p>',
				esc_url( ScanPage::url() ),
				esc_html__( 'Open Attic', 'attic-safe-database-audit' )
			),
			'test'        => 'attic_leftovers',
		];

		$scan = Summary::latest_scan();

		if ( null === $scan ) {
			$result['status']      = 'recommended';
			$result['label']       = __( 'Attic has not scanned this site yet', 'attic-safe-database-audit' );
			$result['description'] = '<p>' . esc_html__( 'A scan is read-only and takes about a minute. It lists the data deleted plugins left behind, with the evidence for each item.', 'attic-safe-database-audit' ) . '</p>';
			$result['actions']     = sprintf(
				'<p><a class="button button-primary" href="%1$s">%2$s</a></p>',
				esc_url( ScanPage::url() ),
				esc_html__( 'Run your first scan', 'attic-safe-database-audit' )
			);
			return $result;
		}

		$open = Summary::open_findings( $scan['id'] );
		$high = $open['high'];

		if ( $high['count'] > 0 ) {
			$result['status'] = 'recommended';
			$result['label']  = sprintf(
				/* translators: 1: number of items, 2: human-readable size */
				_n(
					'Attic found %1$s leftover item (%2$s) that is safe to quarantine',
					'Attic found %1$s leftover items (%2$s) that are safe to quarantine',
					$high['count'],
					'attic-safe-database-audit'
				),
				number_format_i18n( $high['count'] ),
				size_format( $high['bytes'] ) ?: '0 B'
			);
			$result['description'] = '<p>' . esc_html__( 'Attic marks these high confidence: the plugin that created them is gone (or the row is provably dead, like an expired transient) and no code on your site references them. Quarantining is undoable for the whole purge window.', 'attic-safe-database-audit' ) . '</p>';
			$result['actions']     = sprintf(
				'<p><a class="button button-primary" href="%1$s">%2$s</a></p>',
				esc_url( ScanPage::findings_url( $scan['id'] ) ),
				esc_html__( 'Review findings', 'attic-safe-database-audit' )
			);
			return $result;
		}

		$review = $open['review'];
		if ( $review['count'] > 0 ) {
			// Review items are deliberately not a Site Health warning: Attic
			// could not prove them unused, so nagging about them would be a guess.
			$result['label'] = __( 'Attic found no leftover plugin data that is certain to be safe to remove', 'attic-safe-database-audit' );
			$result['description'] .= '<p>' . esc_html(
				sprintf(
					/* translators: %s: number of items */
					_n(
						'%s item is marked "review" because Attic could not prove it is unused. Check its evidence before acting on it.',
						'%s items are marked "review" because Attic could not prove they are unused. Check their evidence before acting on them.',
						$review['count'],
						'attic-safe-database-audit'
					),
					number_format_i18n( $review['count'] )
				)
			) . '</p>';
		}

		// finished_at is stored in site-local time.
		$finished = (int) get_gmt_from_date( $scan['finished_at'], 'U' );
		$age_days = (int) floor( ( time() - $finished ) / DAY_IN_SECONDS );
		if ( $age_days > self::STALE_DAYS ) {
			$result['status'] = 'recommended';
			$result['label']  = __( 'Attic\'s last scan is more than 30 days old', 'attic-safe-database-audit' );
			$result['description'] .= '<p>' . esc_html__( 'Turn on weekly scheduled scans in Attic\'s settings to keep this check current automatically.', 'attic-safe-database-audit' ) . '</p>';
		}

		return $result;
	}
}
