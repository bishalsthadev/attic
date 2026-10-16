<?php
namespace Attic;

use Attic\Support\Schema;
use Attic\Support\Settings;
use Attic\Admin\Menu;
use Attic\Scan\Scanner;
use Attic\Schedule\EmailDigest;
use Attic\Usage\AutoloadTracker;

final class Plugin {

	public function boot(): void {
		// Cheap on every request: the cron schedule filter has to be
		// registered before anything reads wp_get_schedules(), and the usage
		// tracker samples real front-end traffic (it opts itself out of cron
		// and CLI runs).
		add_filter( 'cron_schedules', [ self::class, 'cron_schedules' ] );
		add_action( 'attic_scheduled_scan', [ Scanner::class, 'run_scheduled' ] );

		AutoloadTracker::init();

		// Everything below either touches the schema or reconciles the cron
		// schedule. Neither belongs on an uncached front-end page view, so
		// they run only where they can matter.
		if ( self::in_management_context() ) {
			Schema::init();
			EmailDigest::update_schedule();
		}

		// A settings save is the one front-end-reachable event that must
		// re-reconcile the schedule immediately.
		add_action( 'update_option_' . Settings::OPTION, [ EmailDigest::class, 'update_schedule' ] );

		if ( defined( 'WP_CLI' ) && \WP_CLI ) {
			Cli\Commands::register();
		}

		if ( is_admin() ) {
			Menu::init();
			Scanner::init_ajax();
			Admin\DashboardWidget::init();
			Admin\Notices::init();
		}

		Multisite\NetworkAdmin::init();

		// Two filters, no work until Site Health runs. Registered outside the
		// admin check because core also runs the tests from cron and REST.
		Admin\SiteHealth::init();
	}

	/**
	 * Contexts where Attic's own storage and schedule need to be current:
	 * the admin, WP-CLI, and cron (which runs the scheduled scan itself).
	 */
	private static function in_management_context(): bool {
		return is_admin()
			|| wp_doing_cron()
			|| ( defined( 'WP_CLI' ) && \WP_CLI );
	}

	/**
	 * Defaults for a brand-new install only (activation never fires on a
	 * plugin update, and an existing settings row is left untouched).
	 *
	 * Weekly scans keep the dashboard widget and Site Health check current
	 * without anyone remembering to rescan. No email recipient is set, so
	 * nothing is mailed until the site owner opts in.
	 */
	public static function apply_install_defaults(): void {
		if ( false !== get_option( Settings::OPTION, false ) ) {
			return;
		}
		add_option( Settings::OPTION, [ 'schedule_frequency' => 'weekly' ], '', false );
	}

	/**
	 * @param array<string,array{interval:int,display:string}> $schedules
	 * @return array<string,array{interval:int,display:string}>
	 */
	public static function cron_schedules( array $schedules ): array {
		$schedules['monthly'] ??= [
			'interval' => 30 * DAY_IN_SECONDS,
			'display'  => __( 'Every 30 days', 'attic-safe-database-audit' ),
		];
		return $schedules;
	}
}
