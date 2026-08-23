<?php
namespace Attic;

use Attic\Support\Schema;
use Attic\Admin\Menu;
use Attic\Scan\Scanner;
use Attic\Usage\AutoloadTracker;

final class Plugin {

	public function boot(): void {
		Schema::init();
		AutoloadTracker::init();

		if ( is_admin() ) {
			Menu::init();
			Scanner::init_ajax();
		}
	}
}
