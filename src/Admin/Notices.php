<?php
namespace Attic\Admin;

use Attic\Support\Caps;
use Attic\Support\Summary;

defined( 'ABSPATH' ) || exit;

/**
 * Two notices, each shown until dismissed and never again after:
 *
 *  - first_scan: after activation, until the first scan completes.
 *  - review:     once, after the site has kept a quarantine batch (the moment
 *                Attic has actually helped). Asks for an honest review, never
 *                for a rating.
 *
 * Dismissal is a plain nonce-checked admin-post link, so it works without JS.
 * State lives in one non-autoloaded option.
 */
final class Notices {

	public const OPTION = 'attic_notices';

	private const REVIEW_URL = 'https://wordpress.org/support/plugin/attic-safe-database-audit/reviews/#new-post';

	public static function init(): void {
		add_action( 'admin_notices', [ self::class, 'render' ] );
		add_action( 'admin_post_attic_dismiss_notice', [ self::class, 'handle_dismiss' ] );
		add_filter( 'plugin_action_links_' . plugin_basename( \Attic\ATTIC_FILE ), [ self::class, 'action_links' ] );
	}

	/** @return array<string,mixed> */
	private static function state(): array {
		$state = get_option( self::OPTION, [] );
		return is_array( $state ) ? $state : [];
	}

	private static function dismissed( string $id ): bool {
		return ! empty( self::state()[ $id ] );
	}

	private static function dismiss( string $id ): void {
		$state        = self::state();
		$state[ $id ] = time();
		update_option( self::OPTION, $state, false );
	}

	public static function render(): void {
		if ( ! Caps::current_user_can() ) {
			return;
		}

		$screen = function_exists( 'get_current_screen' ) ? get_current_screen() : null;
		$id     = $screen ? (string) $screen->id : '';

		$on_attic   = 'tools_page_' . Menu::PAGE_SLUG === $id;
		$on_general = in_array( $id, [ 'dashboard', 'plugins' ], true );

		if ( ! $on_attic && ! $on_general ) {
			return;
		}

		$scan = Summary::latest_scan();

		// Attic's own scan screen already has a big "Run scan" button.
		if ( null === $scan && $on_general && ! self::dismissed( 'first_scan' ) ) {
			self::first_scan_notice();
			return;
		}

		if ( null !== $scan && ! self::dismissed( 'review' ) && Summary::has_kept_quarantine() ) {
			self::review_notice();
		}
	}

	private static function dismiss_url( string $id, string $then = '' ): string {
		$args = [
			'action' => 'attic_dismiss_notice',
			'notice' => $id,
		];
		if ( '' !== $then ) {
			$args['then'] = $then;
		}
		return wp_nonce_url( add_query_arg( $args, admin_url( 'admin-post.php' ) ), 'attic_dismiss_' . $id );
	}

	private static function first_scan_notice(): void {
		?>
		<div class="notice notice-info">
			<p>
				<strong><?php esc_html_e( 'Attic is ready.', 'attic-safe-database-audit' ); ?></strong>
				<?php esc_html_e( 'Run a read-only scan to see what deleted plugins left in your database and how much of it loads on every page. Nothing changes until you choose to quarantine.', 'attic-safe-database-audit' ); ?>
			</p>
			<p>
				<a class="button button-primary" href="<?php echo esc_url( ScanPage::url() ); ?>"><?php esc_html_e( 'Run your first scan', 'attic-safe-database-audit' ); ?></a>
				<a class="button-link" style="margin-left:8px" href="<?php echo esc_url( self::dismiss_url( 'first_scan' ) ); ?>"><?php esc_html_e( 'Dismiss', 'attic-safe-database-audit' ); ?></a>
			</p>
		</div>
		<?php
	}

	private static function review_notice(): void {
		?>
		<div class="notice notice-success">
			<p>
				<?php esc_html_e( 'Glad Attic helped clean up this site. Attic is a free, one-person plugin, and an honest review on WordPress.org is the best way to help other site owners find it.', 'attic-safe-database-audit' ); ?>
			</p>
			<p>
				<a class="button button-primary" href="<?php echo esc_url( self::dismiss_url( 'review', 'review' ) ); ?>"><?php esc_html_e( 'Leave a review', 'attic-safe-database-audit' ); ?></a>
				<a class="button-link" style="margin-left:8px" href="<?php echo esc_url( self::dismiss_url( 'review' ) ); ?>"><?php esc_html_e( 'No thanks, don\'t ask again', 'attic-safe-database-audit' ); ?></a>
			</p>
		</div>
		<?php
	}

	public static function handle_dismiss(): void {
		$id = sanitize_key( wp_unslash( $_GET['notice'] ?? '' ) );
		if ( ! in_array( $id, [ 'first_scan', 'review' ], true ) ) {
			wp_die( esc_html__( 'Unknown notice.', 'attic-safe-database-audit' ), '', [ 'response' => 400 ] );
		}

		check_admin_referer( 'attic_dismiss_' . $id );

		if ( ! Caps::current_user_can() ) {
			wp_die( esc_html__( 'Permission denied.', 'attic-safe-database-audit' ), '', [ 'response' => 403 ] );
		}

		self::dismiss( $id );

		if ( 'review' === sanitize_key( wp_unslash( $_GET['then'] ?? '' ) ) ) {
			// phpcs:ignore WordPress.Security.SafeRedirect.wp_redirect_wp_redirect -- fixed wordpress.org URL, not user input.
			wp_redirect( self::REVIEW_URL );
			exit;
		}

		wp_safe_redirect( wp_get_referer() ?: admin_url() );
		exit;
	}

	/**
	 * @param string[] $links
	 * @return string[]
	 */
	public static function action_links( $links ): array {
		$links = is_array( $links ) ? $links : [];
		if ( ! Caps::current_user_can() ) {
			return $links;
		}
		array_unshift(
			$links,
			sprintf( '<a href="%s">%s</a>', esc_url( ScanPage::url() ), esc_html__( 'Scan', 'attic-safe-database-audit' ) ),
			sprintf( '<a href="%s">%s</a>', esc_url( SettingsPage::url() ), esc_html__( 'Settings', 'attic-safe-database-audit' ) )
		);
		return $links;
	}
}
