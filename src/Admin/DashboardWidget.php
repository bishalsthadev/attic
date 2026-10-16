<?php
namespace Attic\Admin;

use Attic\Support\Caps;
use Attic\Support\Summary;

defined( 'ABSPATH' ) || exit;

/**
 * A small "Database health" widget on the main dashboard: live autoload size
 * against Site Health's limit, what the last scan found, and when the next
 * scheduled scan runs. Read-only; one aggregate query plus Attic's own rows.
 */
final class DashboardWidget {

	public const ID = 'attic_dashboard_widget';

	public static function init(): void {
		add_action( 'wp_dashboard_setup', [ self::class, 'register' ] );
		add_action( 'admin_enqueue_scripts', [ self::class, 'styles' ] );
	}

	public static function register(): void {
		if ( ! Caps::current_user_can() ) {
			return;
		}
		wp_add_dashboard_widget(
			self::ID,
			__( 'Attic: Database Health', 'attic-safe-database-audit' ),
			[ self::class, 'render' ]
		);
	}

	public static function render(): void {
		$live  = Summary::live_autoload_bytes();
		$limit = Summary::autoload_limit();
		$over  = $live >= $limit;
		$scan  = Summary::latest_scan();
		$pct   = $limit > 0 ? min( 100, (int) round( $live / $limit * 100 ) ) : 0;

		?>
		<div class="attic-dash">
			<p class="attic-dash__metric">
				<strong><?php echo esc_html( size_format( $live ) ?: '0 B' ); ?></strong>
				<?php
				printf(
					/* translators: %s: Site Health size limit, e.g. 781 KB */
					esc_html__( 'autoloaded on every page (Site Health limit: %s)', 'attic-safe-database-audit' ),
					esc_html( (string) size_format( $limit ) )
				);
				?>
			</p>
			<div class="attic-dash__bar" role="img" aria-label="<?php echo esc_attr( $pct . '%' ); ?>">
				<span style="width:<?php echo esc_attr( (string) $pct ); ?>%;background:<?php echo esc_attr( $over ? '#d63638' : ( $pct >= 75 ? '#dba617' : '#00a32a' ) ); ?>"></span>
			</div>

			<?php if ( null === $scan ) : ?>
				<p><?php esc_html_e( 'Attic has not scanned this site yet. The scan is read-only and lists the data deleted plugins left behind.', 'attic-safe-database-audit' ); ?></p>
				<p><a class="button button-primary" href="<?php echo esc_url( ScanPage::url() ); ?>"><?php esc_html_e( 'Run your first scan', 'attic-safe-database-audit' ); ?></a></p>
			<?php else : ?>
				<?php
				$open        = Summary::open_findings( $scan['id'] );
				$high        = $open['high'];
				$review      = $open['review'];
				$delta       = $live - $scan['autoload_bytes'];
				$ago         = human_time_diff( (int) get_gmt_from_date( $scan['finished_at'], 'U' ), time() ); // finished_at is site-local time.
				?>
				<ul class="attic-dash__list">
					<li>
						<?php
						printf(
							/* translators: 1: count, 2: size */
							esc_html( _n( '%1$s item safe to quarantine (%2$s)', '%1$s items safe to quarantine (%2$s)', $high['count'], 'attic-safe-database-audit' ) ),
							'<strong>' . esc_html( number_format_i18n( $high['count'] ) ) . '</strong>',
							esc_html( size_format( $high['bytes'] ) ?: '0 B' )
						);
						?>
					</li>
					<li>
						<?php
						printf(
							/* translators: %s: count */
							esc_html( _n( '%s item to review', '%s items to review', $review['count'], 'attic-safe-database-audit' ) ),
							'<strong>' . esc_html( number_format_i18n( $review['count'] ) ) . '</strong>'
						);
						?>
					</li>
					<li class="attic-muted">
						<?php
						printf(
							/* translators: 1: scan id, 2: human time difference, e.g. "3 days" */
							esc_html__( 'Last scan #%1$d, %2$s ago.', 'attic-safe-database-audit' ),
							(int) $scan['id'],
							esc_html( $ago )
						);
						if ( abs( $delta ) >= 1024 ) {
							echo ' ';
							printf(
								/* translators: %s: size change with sign, e.g. "+120 KB" */
								esc_html__( 'Autoload changed by %s since then.', 'attic-safe-database-audit' ),
								esc_html( ( $delta > 0 ? '+' : '-' ) . size_format( abs( $delta ) ) )
							);
						}
						?>
					</li>
					<li class="attic-muted"><?php echo esc_html( self::schedule_line() ); ?></li>
				</ul>
				<p>
					<?php if ( $high['count'] > 0 ) : ?>
						<a class="button button-primary" href="<?php echo esc_url( ScanPage::findings_url( $scan['id'] ) ); ?>"><?php esc_html_e( 'Review findings', 'attic-safe-database-audit' ); ?></a>
					<?php endif; ?>
					<a class="button" href="<?php echo esc_url( ScanPage::url() ); ?>"><?php esc_html_e( 'Scan again', 'attic-safe-database-audit' ); ?></a>
				</p>
			<?php endif; ?>
		</div>
		<?php
	}

	/** Widget styles ride on core's dashboard stylesheet; no extra request. */
	public static function styles( string $hook ): void {
		if ( 'index.php' !== $hook || ! Caps::current_user_can() ) {
			return;
		}
		wp_add_inline_style(
			'dashboard',
			'.attic-dash__metric{margin-top:0}'
			. '.attic-dash__metric strong{font-size:20px;margin-right:4px}'
			. '.attic-dash__bar{height:8px;border-radius:4px;background:#f0f0f1;overflow:hidden;margin:0 0 12px}'
			. '.attic-dash__bar span{display:block;height:100%}'
			. '.attic-dash__list{margin:0 0 12px}'
			. '.attic-dash__list li{margin-bottom:4px}'
			. '.attic-dash .attic-muted{color:#646970}'
		);
	}

	private static function schedule_line(): string {
		$next = wp_next_scheduled( 'attic_scheduled_scan' );
		if ( ! $next ) {
			return __( 'Scheduled scans are off. Turn them on in Attic settings to catch new leftovers automatically.', 'attic-safe-database-audit' );
		}
		return sprintf(
			/* translators: %s: human time difference, e.g. "4 days" */
			__( 'Next scheduled scan in %s.', 'attic-safe-database-audit' ),
			human_time_diff( time(), (int) $next )
		);
	}
}
