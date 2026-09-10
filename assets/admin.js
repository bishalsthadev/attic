(function () {
	'use strict';

	var cfg = window.AtticAdmin || {};
	var startBtn, stopBtn, progressWrap, fill, label, summary;
	var logWrap, logBody, logClear;
	var currentScanId = 0;
	var stalledCount = 0;
	var lastProgress = -1;
	var TICK_TIMEOUT = 30000; // 30 seconds per tick.
	var STALL_THRESHOLD = 3; // Show warning after N ticks with no progress.

	function el(id) {
		return document.getElementById(id);
	}

	// Minimal sprintf for the placeholder styles WordPress i18n emits:
	// numbered (%1$s, %2$d) and, failing that, positional (%s, %d).
	function fmt(template) {
		var args = Array.prototype.slice.call(arguments, 1);
		var next = 0;
		return String(template)
			.replace(/%(\d+)\$[sd]/g, function (m, n) {
				return String(args[Number(n) - 1]);
			})
			.replace(/%[sd]/g, function () {
				return String(args[next++]);
			});
	}

	function formatBytes(bytes) {
		return bytes >= 1048576
			? (bytes / 1048576).toFixed(1) + ' MB'
			: Math.round(bytes / 1024) + ' KB';
	}

	function post(action, data, signal) {
		var body = new URLSearchParams(
			Object.assign({ action: action, nonce: cfg.nonce }, data)
		);
		return fetch(cfg.ajaxUrl, {
			method: 'POST',
			credentials: 'same-origin',
			body: body,
			signal: signal
		}).then(function (res) {
			return res.json();
		});
	}

	function renderProgress(p) {
		progressWrap.hidden = false;
		fill.style.width = Math.min(100, p.progress) + '%';
		label.textContent = (p.phase_label || '') + ' — ' + p.progress + '%';

		// Render log entries.
		if (p.log && p.log.length) {
			renderLog(p.log);
		}

		// Live aggregate chip.
		var chip = el('attic-summary-chip');
		if (chip && typeof p.autoload_total_bytes === 'number' && p.autoload_total_bytes > 0) {
			chip.dataset.total = p.autoload_total_bytes;
			chip.dataset.count = p.autoload_count || 0;
			var kb = Math.round(p.autoload_total_bytes / 1024);
			var text = chip.querySelector('.attic-chip');
			text.className = 'attic-chip attic-chip--' + (kb >= 800 ? 'bad' : 'ok');
			text.textContent = formatBytes(p.autoload_total_bytes);
			chip.lastChild.textContent = ' ' + fmt(
				cfg.i18n.chipSoFar || 'autoloaded across %s options so far this scan.',
				new Intl.NumberFormat().format(p.autoload_count || 0)
			);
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

	function initChart() {
		if (typeof Chart === 'undefined' || !window.AtticChart) {
			return;
		}

		var chartData = window.AtticChart;
		var canvas = el('attic-trend-chart');
		if (!canvas) {
			return;
		}

		var SITE_HEALTH_LIMIT = 819200; // 800 KB.
		var limitLabel = cfg.i18n.siteHealthLine || '800 KB (Site Health limit)';

		// The Site Health reference line, drawn directly. This used to be
		// configured via chartjs-plugin-annotation, which was never enqueued
		// — so the line silently never appeared. An inline plugin keeps it
		// dependency-free.
		var limitLine = {
			id: 'atticLimitLine',
			afterDatasetsDraw: function (chart) {
				var y = chart.scales.y;
				var area = chart.chartArea;
				if (!y || !area) {
					return;
				}
				var py = y.getPixelForValue(SITE_HEALTH_LIMIT);
				if (py < area.top || py > area.bottom) {
					return; // Off-scale; drawing it would be misleading.
				}

				var c = chart.ctx;
				c.save();
				c.beginPath();
				c.setLineDash([6, 4]);
				c.lineWidth = 2;
				c.strokeStyle = '#d63638';
				c.moveTo(area.left, py);
				c.lineTo(area.right, py);
				c.stroke();

				c.setLineDash([]);
				c.font = '11px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
				var pad = 4;
				var w = c.measureText(limitLabel).width + pad * 2;
				var boxY = Math.max(area.top, py - 16);
				c.fillStyle = 'rgba(214, 54, 56, 0.85)';
				c.fillRect(area.left, boxY, w, 15);
				c.fillStyle = '#fff';
				c.textBaseline = 'top';
				c.fillText(limitLabel, area.left + pad, boxY + 2);
				c.restore();
			}
		};

		var ctx = canvas.getContext('2d');
		new Chart(ctx, {
			type: 'line',
			data: {
				labels: chartData.labels,
				datasets: [{
					label: cfg.i18n.chartSeries || 'Autoloaded bytes',
					data: chartData.data,
					borderColor: '#2271b1',
					backgroundColor: 'rgba(34, 113, 177, 0.1)',
					fill: true,
					tension: 0.3,
					pointRadius: 4,
					pointHoverRadius: 6
				}]
			},
			plugins: [limitLine],
			options: {
				responsive: true,
				maintainAspectRatio: false,
				plugins: {
					legend: {
						display: false
					},
					tooltip: {
						callbacks: {
							label: function (context) {
								return fmt(
									cfg.i18n.chartTooltip || '%1$s across %2$s options',
									formatBytes(context.parsed.y),
									new Intl.NumberFormat().format(
										chartData.counts[context.dataIndex] || 0
									)
								);
							}
						}
					}
				},
				scales: {
					y: {
						beginAtZero: true,
						// Keep the 800 KB line on-scale even for healthy sites.
						suggestedMax: SITE_HEALTH_LIMIT,
						ticks: {
							callback: function (value) {
								return formatBytes(value);
							}
						}
					}
				}
			}
		});

		// Export chart as PNG.
		var exportChartBtn = el('attic-export-chart');
		if (exportChartBtn) {
			exportChartBtn.addEventListener('click', function() {
				var link = document.createElement('a');
				link.download = 'attic-trend-' + new Date().toISOString().slice(0, 10) + '.png';
				link.href = canvas.toDataURL('image/png');
				link.click();
			});
		}

		// Export table as CSV.
		var exportTableBtn = el('attic-export-table');
		if (exportTableBtn) {
			exportTableBtn.addEventListener('click', function() {
				var csv = 'Scan,Bytes,Options\n';
				chartData.labels.forEach(function(label, i) {
					csv += label + ',' + chartData.data[i] + ',' + chartData.counts[i] + '\n';
				});
				var blob = new Blob([csv], { type: 'text/csv' });
				var url = URL.createObjectURL(blob);
				var link = document.createElement('a');
				link.download = 'attic-trend-' + new Date().toISOString().slice(0, 10) + '.csv';
				link.href = url;
				link.click();
				URL.revokeObjectURL(url);
			});
		}
	}

	function renderLog(entries) {
		logWrap.hidden = false;
		entries.forEach(function (entry) {
			var row = document.createElement('div');
			row.className = 'attic-log__entry';

			var time = document.createElement('span');
			time.className = 'attic-log__time';
			time.textContent = entry.time;

			var level = document.createElement('span');
			level.className = 'attic-log__level attic-log__level--' + entry.level;
			level.textContent = entry.level === 'warn' ? 'FLAG' :
				entry.level === 'error' ? 'ERR ' :
				entry.level === 'ok' ? 'OK  ' : 'INFO';

			var msg = document.createElement('span');
			msg.className = 'attic-log__message';
			msg.textContent = entry.message;

			row.appendChild(time);
			row.appendChild(level);
			row.appendChild(msg);
			logBody.appendChild(row);
		});

		// Auto-scroll to bottom.
		logBody.scrollTop = logBody.scrollHeight;
	}

	function tick(scanId) {
		var controller = new AbortController();
		var timeoutId = setTimeout(function () {
			controller.abort();
		}, TICK_TIMEOUT);

		return post('attic_scan_tick', { scan_id: scanId }, controller.signal).then(function (res) {
			clearTimeout(timeoutId);
			if (!res.success) {
				throw new Error(res.data && res.data.message || 'unknown');
			}
			if (res.data.aborted) {
				window.location.reload();
				return;
			}
			renderProgress(res.data);

			// Detect stalled scans: progress unchanged for N consecutive ticks.
			// But reset if there's log activity — the scan is still working.
			if (res.data.progress === lastProgress && !res.data.done) {
				if (res.data.log && res.data.log.length) {
					stalledCount = 0;
				} else {
					stalledCount++;
					if (stalledCount >= STALL_THRESHOLD) {
						label.textContent = cfg.i18n.stalled || 'Scan appears stuck.';
						startBtn.disabled = false;
						stopBtn.disabled = false;
						return;
					}
				}
			} else {
				stalledCount = 0;
				lastProgress = res.data.progress;
			}

			if (!res.data.done) {
				return tick(scanId);
			}
			renderSummary(scanId);
		}).catch(function (err) {
			clearTimeout(timeoutId);
			if (err && err.name === 'AbortError') {
				progressWrap.hidden = false;
				label.textContent = cfg.i18n.timeout || 'Request timed out.';
				startBtn.disabled = false;
				stopBtn.disabled = false;
				return;
			}
			throw err;
		});
	}

	/**
	 * Network scan: one site per request, driven from the browser. The server
	 * cannot loop the whole network inside a single request without being
	 * killed by the execution limit.
	 */
	function initNetworkScan() {
		var btn = el('attic-network-scan');
		var wrap = el('attic-network-progress');
		if (!btn || !wrap) {
			return;
		}

		var netFill = wrap.querySelector('.attic-progress__fill');
		var netLabel = wrap.querySelector('.attic-progress__label');

		function step(index) {
			return post('attic_network_scan', { index: index }).then(function (res) {
				if (!res.success) {
					throw new Error((res.data && res.data.message) || 'unknown');
				}

				var d = res.data;
				var pct = d.total ? Math.round((d.index / d.total) * 100) : 100;
				netFill.style.width = pct + '%';
				netLabel.textContent = fmt(
					cfg.i18n.networkProgress || 'Scanned %1$d of %2$d site(s)…',
					d.index,
					d.total
				);

				if (!d.done) {
					return step(d.index);
				}

				netLabel.textContent = fmt(
					cfg.i18n.networkDone || 'Network scan complete: %d site(s) scanned.',
					d.total
				);
				setTimeout(function () {
					window.location.reload();
				}, 1500);
			});
		}

		btn.addEventListener('click', function () {
			btn.disabled = true;
			wrap.hidden = false;
			netFill.style.width = '0%';
			netLabel.textContent = cfg.i18n.starting || 'Starting…';

			step(0).catch(function (err) {
				btn.disabled = false;
				netLabel.textContent = (cfg.i18n.networkFailed || 'Network scan failed.') +
					(err && err.message ? ' (' + err.message + ')' : '');
			});
		});
	}

	function init() {
		startBtn = el('attic-start-scan');
		stopBtn = el('attic-stop-scan');
		progressWrap = el('attic-progress');
		fill = progressWrap ? progressWrap.querySelector('.attic-progress__fill') : null;
		label = progressWrap ? progressWrap.querySelector('.attic-progress__label') : null;
		summary = el('attic-summary');
		logWrap = el('attic-log-wrap');
		logBody = el('attic-log');
		logClear = el('attic-log-clear');

		if (logClear) {
			logClear.addEventListener('click', function () {
				logBody.innerHTML = '';
			});
		}

		if (startBtn) {
			startBtn.addEventListener('click', function () {
				startBtn.disabled = true;
				stopBtn.hidden = false;
				stopBtn.disabled = false;
				stopBtn.textContent = cfg.i18n.stop;
				summary.hidden = true;
				summary.innerHTML = '';
				logBody.innerHTML = '';
				logWrap.hidden = false;
				label.textContent = cfg.i18n.starting;
				stalledCount = 0;
				lastProgress = -1;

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
		}

		if (stopBtn) {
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
		}

		// Destructive confirmations name the count and the undo window.
		var forms = document.querySelectorAll('.wrap form[method="post"]');
		forms.forEach(function (form) {
			if (!form.querySelector('input[name="finding_ids[]"]')) {
				return;
			}
			form.addEventListener('submit', function (e) {
				// Either dropdown can carry the action; the unused one is '-1'.
				var selected = ['action', 'action2']
					.map(function (name) {
						var sel = form.querySelector('select[name="' + name + '"]');
						return sel ? sel.value : '-1';
					})
					.filter(function (value) {
						return value && value !== '-1';
					});

				if (selected.indexOf('quarantine') === -1) {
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

		// Initialize trend chart if data is available.
		initChart();

		initNetworkScan();

		// Send Test Mail button.
		var testMailBtn = el('attic-send-test-mail');
		var testMailStatus = el('attic-test-mail-status');
		if (testMailBtn) {
			testMailBtn.addEventListener('click', function () {
				var emailInput = document.querySelector('input[name="attic_settings[schedule_email]"]');
				var email = emailInput ? emailInput.value.trim() : '';

				if (!email) {
					email = window.prompt(cfg.i18n.enterEmail || 'Enter an email address to send the test email to:');
					if (!email) {
						return;
					}
				}

				testMailBtn.disabled = true;
				testMailStatus.textContent = cfg.i18n.sendingTest || 'Sending…';
				testMailStatus.style.color = '';
				post('attic_send_test_mail', { test_email: email }).then(function (res) {
					testMailBtn.disabled = false;
					if (res.success) {
						testMailStatus.textContent = res.data.message;
						testMailStatus.style.color = '#00a32a';
					} else {
						testMailStatus.textContent = res.data && res.data.message || (cfg.i18n.testMailFailed || 'Failed to send test email.');
						testMailStatus.style.color = '#d63638';
					}
				}).catch(function () {
					testMailBtn.disabled = false;
					testMailStatus.textContent = cfg.i18n.testMailError || 'Request failed.';
					testMailStatus.style.color = '#d63638';
				});
			});
		}
	}

	document.addEventListener('DOMContentLoaded', init);
})();
