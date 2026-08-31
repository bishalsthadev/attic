(function () {
	'use strict';

	var cfg = window.AtticAdmin || {};
	var startBtn, stopBtn, progressWrap, fill, label, summary;
	var currentScanId = 0;

	function el(id) {
		return document.getElementById(id);
	}

	function post(action, data) {
		var body = new URLSearchParams(
			Object.assign({ action: action, nonce: cfg.nonce }, data)
		);
		return fetch(cfg.ajaxUrl, {
			method: 'POST',
			credentials: 'same-origin',
			body: body
		}).then(function (res) {
			return res.json();
		});
	}

	function renderProgress(p) {
		progressWrap.hidden = false;
		fill.style.width = Math.min(100, p.progress) + '%';
		label.textContent = (p.phase_label || '') + ' — ' + p.progress + '%';

		// Live aggregate chip.
		var chip = el('attic-summary-chip');
		if (chip && typeof p.autoload_total_bytes === 'number' && p.autoload_total_bytes > 0) {
			chip.dataset.total = p.autoload_total_bytes;
			chip.dataset.count = p.autoload_count || 0;
			var kb = Math.round(p.autoload_total_bytes / 1024);
			var tone = kb >= 800 ? 'bad' : 'ok';
			var text = chip.querySelector('.attic-chip');
			text.className = 'attic-chip attic-chip--' + tone;
			text.textContent = kb >= 1024
				? (kb / 1024).toFixed(1) + ' MB'
				: kb + ' KB';
			chip.lastChild.textContent = ' autoloaded across ' +
				new Intl.NumberFormat().format(p.autoload_count || 0) +
				' options so far this scan.';
		}
	}

	function renderSummary(scanId) {
		progressWrap.hidden = true;
		stopBtn.hidden = true;
		summary.hidden = false;
		summary.innerHTML =
			'<p><strong>' + cfg.i18n.complete + '</strong></p>' +
			'<p><a class="button button-secondary" href="' + cfg.findingsUrl +
			'&scan=' + scanId + '">' + cfg.i18n.findings + '</a></p>';

		// Reload so the recent scans table picks up the completed scan.
		setTimeout(function () {
			window.location.reload();
		}, 1500);
	}

	function tick(scanId) {
		return post('attic_scan_tick', { scan_id: scanId }).then(function (res) {
			if (!res.success) {
				throw new Error(res.data && res.data.message || 'unknown');
			}
			if (res.data.aborted) {
				window.location.reload();
				return;
			}
			renderProgress(res.data);
			if (!res.data.done) {
				return tick(scanId);
			}
			renderSummary(scanId);
		});
	}

	function init() {
		startBtn = el('attic-start-scan');
		stopBtn = el('attic-stop-scan');
		progressWrap = el('attic-progress');
		fill = progressWrap.querySelector('.attic-progress__fill');
		label = progressWrap.querySelector('.attic-progress__label');
		summary = el('attic-summary');

		startBtn.addEventListener('click', function () {
			startBtn.disabled = true;
			stopBtn.hidden = false;
			stopBtn.disabled = false;
			stopBtn.textContent = cfg.i18n.stop;
			summary.hidden = true;
			summary.innerHTML = '';
			label.textContent = cfg.i18n.starting;

			post('attic_scan_start', {})
				.then(function (res) {
					if (!res.success) {
						throw new Error(res.data && res.data.message || 'unknown');
					}
					currentScanId = res.data.scan_id;
					renderProgress(res.data);
					if (res.data.done) {
						renderSummary(res.data.scan_id);
						return null;
					}
					return tick(res.data.scan_id);
				})
				.catch(function (err) {
					progressWrap.hidden = false;
					label.textContent = cfg.i18n.error +
						(err && err.message ? ' (' + err.message + ')' : '');
					startBtn.disabled = false;
					stopBtn.hidden = true;
				});
		});

		stopBtn.addEventListener('click', function () {
			if (!currentScanId) {
				return;
			}
			stopBtn.disabled = true;
			stopBtn.textContent = cfg.i18n.stopping;
			post('attic_scan_stop', { scan_id: currentScanId }).then(function () {
				window.location.reload();
			});
		});

		// Destructive confirmations name the count and the undo window.
		var forms = document.querySelectorAll('.wrap form[method="post"]');
		forms.forEach(function (form) {
			if (!form.querySelector('input[name="finding_ids[]"]')) {
				return;
			}
			form.addEventListener('submit', function (e) {
				var action = form.querySelector('select[name="action"]') ||
					form.querySelector('select[name="action2"]');
				if (!action || action.value !== 'quarantine') {
					return;
				}
				var count = form.querySelectorAll('input[name="finding_ids[]"]:checked').length;
				if (count === 0) {
					e.preventDefault();
					return;
				}
				var msg = cfg.i18n.confirmQuarantine
					.replace('%1$s', String(count))
					.replace('%2$s', String(cfg.purgeDays || 30));
				if (!window.confirm(msg)) {
					e.preventDefault();
				}
			});
		});
	}

	document.addEventListener('DOMContentLoaded', init);
})();
