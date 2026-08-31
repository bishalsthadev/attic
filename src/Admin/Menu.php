<?php
namespace Attic\Admin;

use Attic\Support\Caps;

defined( 'ABSPATH' ) || exit;

final class Menu {

	public const PAGE_SLUG = 'attic-safe-database-audit';

	public static function init(): void {
		add_action( 'admin_menu', [ self::class, 'register' ] );
		add_action( 'admin_init', [ SettingsPage::class, 'init' ] );
		add_action( 'admin_enqueue_scripts', [ self::class, 'assets' ] );
		add_action( 'admin_post_attic_restore_batch', [ QuarantinePage::class, 'handle_restore' ] );
	}

	public static function register(): void {
		add_management_page(
			__( 'Attic — Database Audit', 'attic-safe-database-audit' ),
			__( 'Attic', 'attic-safe-database-audit' ),
			Caps::manage(),
			self::PAGE_SLUG,
			[ ScanPage::class, 'render' ]
		);
	}

	public static function assets( string $hook ): void {
		if ( 'tools_page_' . self::PAGE_SLUG !== $hook ) {
			return;
		}

		wp_enqueue_style(
			'attic-admin',
			plugins_url( 'assets/admin.css', \Attic\ATTIC_FILE ),
			[],
			\Attic\ATTIC_VERSION
		);

		wp_enqueue_script(
			'attic-admin',
			plugins_url( 'assets/admin.js', \Attic\ATTIC_FILE ),
			[],
			\Attic\ATTIC_VERSION,
			true
		);

		wp_localize_script(
			'attic-admin',
			'AtticAdmin',
			[
				'ajaxUrl' => admin_url( 'admin-ajax.php' ),
				'nonce'   => wp_create_nonce( 'attic_admin' ),
				'findingsUrl' => admin_url( 'tools.php?page=' . self::PAGE_SLUG . '&view=findings' ),
				'purgeDays' => \Attic\Support\Settings::load()->purge_after_days(),
			'i18n'    => [
				'starting'  => __( 'Starting…', 'attic-safe-database-audit' ),
				'complete'  => __( 'Scan complete.', 'attic-safe-database-audit' ),
				'error'     => __( 'Scan failed. Check the PHP error log.', 'attic-safe-database-audit' ),
				'findings'  => __( 'View findings', 'attic-safe-database-audit' ),
				'stop'      => __( 'Stop scan', 'attic-safe-database-audit' ),
				'stopping'  => __( 'Stopping…', 'attic-safe-database-audit' ),
				'stopped'   => __( 'Scan stopped.', 'attic-safe-database-audit' ),
				/* translators: 1: item count, 2: undo window days */
				'confirmQuarantine' => __( 'Quarantine %1$s item(s)? Restorable from Quarantine for %2$s days.', 'attic-safe-database-audit' ),
			],
			]
		);
	}
}
