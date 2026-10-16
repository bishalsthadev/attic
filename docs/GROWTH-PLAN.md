# Attic growth plan

Baseline (2026-09-28): 0 active installs shown (<10), ~200 downloads, 0 reviews, 0 screenshots.
Rank: "autoloaded options" #58, "orphaned tables" #86, "database cleanup" not in top 100.

Check progress weekly:
- Downloads: `curl -s "https://api.wordpress.org/stats/plugin/1.0/downloads.php?slug=attic-safe-database-audit&limit=30"`
- Installs/ratings: https://wordpress.org/plugins/attic-safe-database-audit/advanced/

---

## Phase 1: Fix the listing (this week)

- [x] Rewrite readme intro around the Site Health warning, move developer detail down
- [x] Tags: `autoloaded options, database cleanup, site health, orphaned tables, cleanup`. The broad set (`database, cleanup, database cleanup, site health, performance`) shipped in 2.1.0 cost rank: "autoloaded options" fell 58 → 69 and "orphaned tables" 86 → out of the top 250 (checked 2026-09-30). Tags weigh in search even when few plugins use them.
  - [ ] Push the new Tags line to SVN `trunk/readme.txt` and `tags/2.1.0/readme.txt` (no version bump) around 2026-10-07, then re-check ranks
- [x] Add FAQ: "How do I fix 'Autoloaded options could affect performance'?" and "Will this make my site faster?"
- [x] Add `== Screenshots ==` captions
- [ ] Build a messy test site: install/activate/delete ~15 popular plugins (WooCommerce, Yoast, Elementor, Jetpack, Wordfence, WPForms, Rank Math…) so there are real findings
- [ ] Capture 6 screenshots matching the captions in readme.txt, 1280px+ wide, PNG, no personal data
  1. Scan results  2. Finding evidence  3. Quarantine  4. Trend chart  5. Settings  6. Network dashboard
- [ ] Save as `.wordpress/screenshot-1.png` … `screenshot-6.png`
- [ ] Push to SVN (a readme-only change needs no version bump; 2.1.0 ships the readme anyway):
  ```sh
  svn co https://plugins.svn.wordpress.org/attic-safe-database-audit svn-attic
  cp .wordpress/screenshot-*.png svn-attic/assets/
  cp readme.txt svn-attic/trunk/readme.txt
  cp readme.txt svn-attic/tags/<stable tag>/readme.txt   # the listing reads the Stable tag's readme
  cd svn-attic && svn add --force assets && svn ci -m "Readme rewrite and screenshots"
  ```
- [x] **Playground live preview**: written at `.wordpress/blueprints/blueprint.json`. It seeds Elementor/Yoast/WPForms leftovers, 2 orphaned tables, a ghost cron event, an expired transient and orphaned meta, then lands on Tools → Attic. Tested in Playground CLI.
  - [ ] Copy it to SVN `assets/blueprints/blueprint.json`, commit, then turn on "Live Preview" in the plugin's Advanced tab on wordpress.org
- [x] Add FAQ: "Is it safe to delete leftover plugin tables?"
- [ ] Wait ~15 minutes, then check the listing page renders correctly

## Phase 2: First reviews (weeks 1–3)

The listing looks untrustworthy at 0 ratings, and wordpress.org search ranks it lower.

- [ ] List 15 people with real, old WordPress sites (colleagues, friends, agency contacts, clients)
- [ ] Message each one personally: "Can you run a scan on your site and tell me what you think? If it's useful, an honest review would help a lot."
- [ ] Never ask for 5 stars, never trade anything for reviews (both break the plugin guidelines)
- [ ] Goal: 5 reviews
- [ ] Reply to every review and support thread within 24h (resolved-thread % is shown on the listing)

## Phase 3: Product changes that bring users (shipped in 2.2.0)

- [x] **Site Health integration**: filter `site_status_test_result` for core's `autoloaded_options` test and add an "Analyze with Attic" link to that warning. This is where users meet the problem. Plus Attic's own `attic_leftovers` Site Health test.
- [ ] **Name the offenders**: "Elementor left 340 KB" instead of "unknown prefix". The attribution map already knows this; named results get screenshotted and shared.
- [x] **First-scan notice**: a single dismissible notice after activation: "Run your first scan" (Dashboard and Plugins screens only)
- [x] **Result summary**: show "Autoload: 2.1 MB → 640 KB" after a quarantine (easy to screenshot and share)
- [x] **Review ask**: once, after a kept (un-restored) quarantine, with a dismiss option. Don't ask again.
- [x] **Retention**: "Database Health" dashboard widget, weekly scheduled scans by default on fresh installs (no email until an address is set). Active installs only count sites that keep the plugin on, so these matter more than downloads.
- [ ] Decide on PHP 7.4 support. Older neglected sites are the target market; check https://wordpress.org/about/stats/
- [x] Add `Plugin URI:` to the attic.php header. Set to the wordpress.org page for now (the GitHub repo is private); switch it to the landing page once that exists.
- [ ] Ship small updates every 2–4 weeks and bump `Tested up to` on every WP major

## Phase 4: Your own site and Google (weeks 2–6)

### Domain: use your personal domain

You don't need a separate domain for one free plugin. Use a subfolder on your personal site:

- `yourdomain.com/attic/`: the landing page
- `yourdomain.com/blog/fix-autoloaded-options-warning/`: the article

Why: an existing domain already has some trust with Google, a new domain starts at zero, and a subfolder shares the parent site's authority (a subdomain mostly doesn't).
Buy a dedicated domain (e.g. `atticwp.com`) only when you launch a Pro version, a second product, or need a brand for support and payments. Redirect the subfolder pages to it with 301s then.

### Landing page `/attic/`
- [ ] H1: "Fix WordPress autoloaded options safely, with undo"
- [ ] The 3 promises (nothing deleted up front / nothing guessed / nothing changes until you say so), screenshots, the video
- [ ] Big "Download free on WordPress.org" button linking to the plugin page
- [ ] Comparison section: Attic vs WP-Optimize vs Advanced Database Cleaner (be fair)
- [ ] FAQ (reuse readme FAQ)
- [ ] `SoftwareApplication` schema (JSON-LD) with `applicationCategory`, `operatingSystem: WordPress`, `offers: price 0`

### Articles (one every 2 weeks, one search question each)
- [ ] "How to fix 'Autoloaded options could affect performance' in WordPress": cover the manual SQL method honestly, then Attic as the safe method. **Write this first.**
- [ ] "Deleted a plugin? Here's what it left in your database (and how to remove it)"
- [ ] "How to find and remove orphaned tables in WordPress"
- [ ] "What are WordPress transients and when is it safe to delete them?"
- [ ] "Cleaning up 50 client sites with WP-CLI" (for agencies)
- [ ] Case study: "I scanned 5 old WordPress sites. Here's how much junk deleted plugins left behind" (real numbers)

Each article: the exact search phrase in the title/H1/URL, real screenshots, a link to the landing page and to wordpress.org.

### Google setup
- [ ] Add the site to Google Search Console and submit the sitemap
- [ ] Request indexing for each new article
- [ ] After 4–6 weeks, look at the Queries report and write the next article about what people actually searched

### Links pointing at the page (the biggest Google factor)
- [ ] Link the landing page from the wordpress.org profile (rainynewt), the GitHub repo README, LinkedIn and X bios
- [ ] Plugin URI in the plugin header (Phase 3)
- [ ] Every forum answer, Reddit post or newsletter feature links back to it

## Phase 5: Distribution (ongoing, ~2h/week)

- [ ] **wordpress.org forums**: search "autoloaded options", "orphaned tables", "leftover plugin data"; answer 2–3 threads a week. Help first, mention Attic only when it fits, and say you're the author.
- [ ] **Reddit**: r/WordPress and r/ProWordPress. Post the case study with real numbers, not an ad.
- [ ] **Facebook**: Advanced WordPress group (read its self-promotion rules first)
- [ ] **Newsletters / news sites**: pitch The Repository, MasterWP, WP Weekly, Post Status, WP Tavern
  One paragraph: what's new (undo-first cleanup), who it's for, link.
- [x] **Video**: recorded, `release/demo-video/attic-demo.mp4` (70s). Re-record any time: `wp eval-file release/demo-video/seed.php`, create a temp admin, `node record.mjs` (see script header).
  - [x] Uploaded to YouTube: https://youtu.be/C8nLYrIFiVk (embedded in readme.txt)
  Add the URL on its own line near the top of the readme Description, and put it on the landing page.
- [ ] **YouTubers**: email 3–5 WordPress speed/maintenance YouTubers with the video and a one-line pitch
- [ ] **Agencies**: post the WP-CLI + scheduled scan workflow where agency owners hang out (Post Status Slack, agency groups)
- [ ] **Core Trac / Performance team**: leave useful technical comments on autoload-related tickets (check the ticket numbers first). This gets you known by the people who write the "how to fix this" articles.
- [ ] **LinkedIn**: post each release and each article, not just the launch

## wordpress.org search: what actually moves rank

Roughly in order of weight:
1. **Plugin name** (the `===` line in readme). The biggest keyword signal. Current: "Attic – Autoload & Database Cleanup (Undo-Friendly)" (was "Attic — Safe Database Cleanup (Undo-Friendly)" until 2.1.1).
   **Experiment running since 2.2.0 (2026-10-16):** renamed to "Attic – Autoload & Database Cleanup (Undo-Friendly)" to target "autoload". Baseline the day before: "autoloaded options" #59/365, "orphaned tables" #79/482, "plugin leftovers" #155/746, "database cleanup" #168/3256, "site health" not in top 200. Re-check 2026-10-30 and 2026-11-06. Also check "autoload" and "autoload optimizer". If "autoloaded options" and "orphaned tables" both lose rank, revert the name in readme.txt (trunk + stable tag, no version bump needed).
2. **Active installs**: comes from everything else in this plan
3. **Ratings**: count and average
4. **Support**: resolved-thread percentage
5. **Freshness**: "Tested up to" current, updates at least every few months (bump `Tested up to` on every WP major, trunk + stable tag readme)
6. **Tags** (first 5 only), short description, description text

Don't keyword-stuff. The directory penalizes it and it reads badly.

## Monthly review
- [ ] Downloads trend, active installs, rating count
- [ ] Search rank for: autoloaded options, site health autoload, plugin leftovers, orphaned tables, database cleanup
- [ ] Search Console: impressions/clicks for the articles
- [ ] Pick next month's focus from whatever moved least
