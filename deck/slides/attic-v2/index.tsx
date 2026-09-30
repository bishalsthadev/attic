import type { ReactNode } from 'react';
import type { DesignSystem, Page, SlideMeta } from '@open-slide/core';
import { useSlidePageNumber } from '@open-slide/core';

export const design: DesignSystem = {
  palette: { bg: '#0D1015', text: '#E7EAEF', accent: '#43B2BC' },
  fonts: {
    display: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    body: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  },
  typeScale: { hero: 168, body: 30 },
  radius: 10,
};

/* ---- palette values outside the DesignSystem shape ---- */
const muted = '#A2ACBA';
const faint = '#7B8695';
const line = '#252B34';
const line2 = '#333B46';
const surface = '#15191F';
const surface2 = '#1B2027';
const codeBg = '#11151B';
const accentSoft = '#122A2C';
const good = '#5CBF8B';
const goodSoft = '#13251C';
const warn = '#D6A33F';
const warnSoft = '#272013';
const bad = '#E0796C';
const badSoft = '#2A1714';
const mono = 'ui-monospace, "SF Mono", SFMono-Regular, Menlo, Consolas, monospace';

const fill = {
  width: '100%',
  height: '100%',
  fontFamily: 'var(--osd-font-body)',
  background: 'var(--osd-bg)',
  color: 'var(--osd-text)',
} as const;

/* ---------- shared chrome ---------- */

const Eyebrow = ({ children }: { children: ReactNode }) => (
  <div
    style={{
      fontFamily: mono,
      fontSize: 22,
      letterSpacing: '0.18em',
      textTransform: 'uppercase',
      color: 'var(--osd-accent)',
    }}
  >
    {children}
  </div>
);

const Foot = () => {
  const { current, total } = useSlidePageNumber();
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'baseline',
        fontFamily: mono,
        fontSize: 20,
        letterSpacing: '0.08em',
        color: faint,
        borderTop: `1px solid ${line}`,
        paddingTop: 22,
        marginTop: 28,
      }}
    >
      <span>ATTIC V2 &middot; BUILD SPECIFICATION</span>
      <span>
        {String(current).padStart(2, '0')} / {String(total).padStart(2, '0')}
      </span>
    </div>
  );
};

const Frame = ({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  children: ReactNode;
}) => (
  <div style={{ ...fill, padding: '88px 90px 68px', display: 'flex', flexDirection: 'column' }}>
    <Eyebrow>{eyebrow}</Eyebrow>
    <h2
      style={{
        fontFamily: 'var(--osd-font-display)',
        fontSize: 56,
        fontWeight: 700,
        letterSpacing: '-0.022em',
        lineHeight: 1.12,
        margin: '14px 0 0',
      }}
    >
      {title}
    </h2>
    <div style={{ flex: 1, minHeight: 0, marginTop: 40 }}>{children}</div>
    <Foot />
  </div>
);

const Body = ({ children, size = 30 }: { children: ReactNode; size?: number }) => (
  <p style={{ fontSize: size, lineHeight: 1.55, color: muted, margin: 0, maxWidth: 1500 }}>
    {children}
  </p>
);

const Lead = ({ children }: { children: ReactNode }) => (
  <p style={{ fontSize: 34, lineHeight: 1.45, color: 'var(--osd-text)', margin: 0, maxWidth: 1480 }}>
    {children}
  </p>
);

const Card = ({
  title,
  children,
  accented,
}: {
  title: ReactNode;
  children: ReactNode;
  accented?: boolean;
}) => (
  <div
    style={{
      background: surface,
      border: `1px solid ${accented ? 'var(--osd-accent)' : line}`,
      borderRadius: 'var(--osd-radius)',
      padding: '28px 32px',
      display: 'flex',
      flexDirection: 'column',
      gap: 14,
    }}
  >
    <div style={{ fontSize: 28, fontWeight: 650, letterSpacing: '-0.01em' }}>{title}</div>
    <div style={{ fontSize: 26, lineHeight: 1.5, color: muted }}>{children}</div>
  </div>
);

const Note = ({
  tone = 'info',
  heading,
  children,
}: {
  tone?: 'info' | 'risk' | 'stop';
  heading: string;
  children: ReactNode;
}) => {
  const map = {
    info: { edge: 'var(--osd-accent)', bg: accentSoft },
    risk: { edge: warn, bg: warnSoft },
    stop: { edge: bad, bg: badSoft },
  }[tone];
  return (
    <div
      style={{
        borderLeft: `4px solid ${map.edge}`,
        background: map.bg,
        borderRadius: '0 8px 8px 0',
        padding: '22px 30px',
      }}
    >
      <div
        style={{
          fontFamily: mono,
          fontSize: 20,
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          color: faint,
          marginBottom: 10,
        }}
      >
        {heading}
      </div>
      <div style={{ fontSize: 26, lineHeight: 1.5, color: 'var(--osd-text)' }}>{children}</div>
    </div>
  );
};

const K = ({ children }: { children: ReactNode }) => (
  <code
    style={{
      fontFamily: mono,
      fontSize: '0.88em',
      background: surface2,
      padding: '2px 8px',
      borderRadius: 4,
      color: 'var(--osd-text)',
    }}
  >
    {children}
  </code>
);

const Pre = ({ children }: { children: string }) => (
  <pre
    style={{
      margin: 0,
      background: codeBg,
      border: `1px solid ${line}`,
      borderRadius: 8,
      padding: '24px 28px',
      fontFamily: mono,
      fontSize: 22,
      lineHeight: 1.5,
      color: 'var(--osd-text)',
      whiteSpace: 'pre',
    }}
  >
    {children}
  </pre>
);

const CodeLine = ({ code, note }: { code: string; note?: string }) => (
  <div style={{ display: 'flex', gap: 24, alignItems: 'baseline', fontFamily: mono, fontSize: 22 }}>
    <span style={{ whiteSpace: 'pre', minWidth: 640, lineHeight: 1.45 }}>{code}</span>
    {note ? <span style={{ color: faint, lineHeight: 1.45 }}>{note}</span> : null}
  </div>
);

const CodeBlock = ({ children }: { children: ReactNode }) => (
  <div
    style={{
      background: codeBg,
      border: `1px solid ${line}`,
      borderRadius: 8,
      padding: '24px 28px',
      display: 'flex',
      flexDirection: 'column',
      gap: 4,
    }}
  >
    {children}
  </div>
);

const Cols = ({ children, gap = 44 }: { children: ReactNode; gap?: number }) => (
  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap, alignItems: 'start' }}>
    {children}
  </div>
);

const Stack = ({ children, gap = 28 }: { children: ReactNode; gap?: number }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap }}>{children}</div>
);

const Bullet = ({ children }: { children: ReactNode }) => (
  <li style={{ fontSize: 28, lineHeight: 1.5, color: muted, marginBottom: 14 }}>{children}</li>
);

const List = ({ children }: { children: ReactNode }) => (
  <ul style={{ margin: 0, paddingLeft: 34 }}>{children}</ul>
);

const Th = ({ children, w, right }: { children: ReactNode; w?: number; right?: boolean }) => (
  <div
    style={{
      fontFamily: mono,
      fontSize: 19,
      letterSpacing: '0.1em',
      textTransform: 'uppercase',
      color: faint,
      padding: '16px 22px',
      background: surface2,
      width: w,
      flex: w ? undefined : 1,
      textAlign: right ? 'right' : 'left',
      borderBottom: `1px solid ${line2}`,
    }}
  >
    {children}
  </div>
);

const Td = ({
  children,
  w,
  strong,
  compact,
}: {
  children: ReactNode;
  w?: number;
  strong?: boolean;
  compact?: boolean;
}) => (
  <div
    style={{
      fontSize: compact ? 22 : 24,
      lineHeight: 1.4,
      color: strong ? 'var(--osd-text)' : muted,
      fontWeight: strong ? 600 : 400,
      padding: compact ? '13px 22px' : '18px 22px',
      width: w,
      flex: w ? undefined : 1,
      borderBottom: `1px solid ${line}`,
    }}
  >
    {children}
  </div>
);

const TdNum = ({
  children,
  w,
  compact,
}: {
  children: ReactNode;
  w?: number;
  compact?: boolean;
}) => (
  <div
    style={{
      fontFamily: mono,
      fontSize: compact ? 21 : 23,
      lineHeight: 1.4,
      color: 'var(--osd-text)',
      padding: compact ? '13px 22px' : '18px 22px',
      width: w,
      flex: w ? undefined : 1,
      textAlign: 'right',
      borderBottom: `1px solid ${line}`,
    }}
  >
    {children}
  </div>
);

const TdCell = ({ children, w }: { children: ReactNode; w?: number }) => (
  <div
    style={{
      padding: '18px 22px',
      width: w,
      flex: w ? undefined : 1,
      borderBottom: `1px solid ${line}`,
      display: 'flex',
      alignItems: 'center',
    }}
  >
    {children}
  </div>
);

const Tr = ({ children }: { children: ReactNode }) => (
  <div style={{ display: 'flex', alignItems: 'stretch' }}>{children}</div>
);

const Table = ({ children }: { children: ReactNode }) => (
  <div
    style={{
      border: `1px solid ${line}`,
      borderRadius: 8,
      background: surface,
      overflow: 'hidden',
    }}
  >
    {children}
  </div>
);

const Keyed = ({ tag, children }: { tag: string; children: ReactNode }) => (
  <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start' }}>
    <span
      style={{
        fontFamily: mono,
        fontSize: 20,
        fontWeight: 700,
        letterSpacing: '0.06em',
        color: 'var(--osd-accent)',
        background: accentSoft,
        borderRadius: 4,
        padding: '7px 14px',
        marginTop: 4,
        minWidth: 120,
        textAlign: 'center',
        whiteSpace: 'nowrap',
      }}
    >
      {tag}
    </span>
    <div style={{ fontSize: 27, lineHeight: 1.5, color: muted }}>{children}</div>
  </div>
);

const Week = ({ label, children }: { label: string; children: ReactNode }) => (
  <div
    style={{
      background: surface,
      border: `1px solid ${line}`,
      borderRadius: 'var(--osd-radius)',
      padding: '26px 30px',
      display: 'flex',
      flexDirection: 'column',
      gap: 12,
    }}
  >
    <div
      style={{
        fontFamily: mono,
        fontSize: 21,
        fontWeight: 700,
        letterSpacing: '0.12em',
        textTransform: 'uppercase',
        color: 'var(--osd-accent)',
      }}
    >
      {label}
    </div>
    <div style={{ fontSize: 25, lineHeight: 1.5, color: muted }}>{children}</div>
  </div>
);

/* ================= pages ================= */

const Cover: Page = () => (
  <div
    style={{
      ...fill,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      padding: '0 130px',
    }}
  >
    <Eyebrow>Attic v2 &middot; build specification</Eyebrow>
    <h1
      style={{
        fontFamily: 'var(--osd-font-display)',
        fontSize: 'var(--osd-size-hero)',
        fontWeight: 700,
        letterSpacing: '-0.035em',
        lineHeight: 1,
        margin: '30px 0 0',
      }}
    >
      Attic v2
    </h1>
    <p
      style={{
        fontSize: 38,
        lineHeight: 1.45,
        color: muted,
        maxWidth: 1180,
        margin: '38px 0 0',
      }}
    >
      WP-CLI, scheduled scans, trend analytics, and the rules that were too risky for v1 — plus
      remote map updates and multisite support.
    </p>
    <div
      style={{
        display: 'flex',
        gap: 70,
        marginTop: 64,
        paddingTop: 34,
        borderTop: `1px solid ${line}`,
        fontSize: 24,
        color: faint,
      }}
    >
      <span>
        <b style={{ color: muted }}>Working name</b>&nbsp;&nbsp;Attic 2.0
      </span>
      <span>
        <b style={{ color: muted }}>Targets</b>&nbsp;&nbsp;WP 6.5–7.1, PHP 8.1–8.4
      </span>
      <span>
        <b style={{ color: muted }}>Depends on</b>&nbsp;&nbsp;Attic 1.x (upgrade path)
      </span>
      <span>
        <b style={{ color: muted }}>Status</b>&nbsp;&nbsp;post-v1, planned
      </span>
    </div>
  </div>
);

const WhereV1Landed: Page = () => (
  <Frame eyebrow="Attic v2 · context" title="What v1 shipped, and what it proved">
    <Stack gap={30}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 26 }}>
        <Card title="5 detection rules">
          AutoloadBloat, GhostCron, OrphanTables, StrandedTransients, DeletedPluginData — each
          with budget-aware batch processing and keyset pagination.
        </Card>
        <Card title="Reference scanning">
          The differentiator. Searches wp-content for code references before flagging anything
          orphaned. Reverse index with mtime-keyed cache.
        </Card>
        <Card title="Quarantine, never delete">
          Undo system with 30-day purge window. Options copied to JSON, tables renamed (never
          dropped), cron hooks unscheduled with full restore hints.
        </Card>
        <Card title="Attribution map">
          54 hand-curated plugin entries mapping prefixes to owners. Longest-prefix-wins lookup.
          Volatile flag for known false positives.
        </Card>
      </div>
      <Note tone="info" heading="The acceptance test passed">
        Zero high-confidence findings with 25 popular plugins active, then with 12 deactivated. The
        product identity — quarantine, undo, proof — is validated.
      </Note>
    </Stack>
  </Frame>
);

const WhatV2Adds: Page = () => (
  <Frame eyebrow="Attic v2 · scope" title="Seven features, in priority order">
    <Table>
      <Tr>
        <Th w={100}>#</Th>
        <Th w={340}>Feature</Th>
        <Th>Why</Th>
      </Tr>
      <Tr>
        <TdNum w={100} compact>1</TdNum>
        <Td w={340} strong compact>WP-CLI</Td>
        <Td compact>Agencies and CI/CD need automation. First thing they ask for.</Td>
      </Tr>
      <Tr>
        <TdNum w={100} compact>2</TdNum>
        <Td w={340} strong compact>Scheduled scans</Td>
        <Td compact>Catch regressions without manual triggers. Email digest on completion.</Td>
      </Tr>
      <Tr>
        <TdNum w={100} compact>3</TdNum>
        <Td w={340} strong compact>Trend charts</Td>
        <Td compact>Prove value over time. Spot autoload creep. History enables comparison.</Td>
      </Tr>
      <Tr>
        <TdNum w={100} compact>4</TdNum>
        <Td w={340} strong compact>Orphaned meta (Rule 6)</Td>
        <Td compact>Highest row volume, highest risk — but the right v2 addition after v1 proves safe.</Td>
      </Tr>
      <Tr>
        <TdNum w={100} compact>5</TdNum>
        <Td w={340} strong compact>Multisite support</Td>
        <Td compact>Correctness trap that v1 avoided. Network-active plugins are not orphaned.</Td>
      </Tr>
      <Tr>
        <TdNum w={100} compact>6</TdNum>
        <Td w={340} strong compact>Remote map updates</Td>
        <Td compact>Keep attribution current without manual intervention. Opt-in with consent.</Td>
      </Tr>
      <Tr>
        <TdNum w={100} compact>7</TdNum>
        <Td w={340} strong compact>Table dropping</Td>
        <Td compact>Real DROP behind safety rails, after quarantine proves safe over 30 days.</Td>
      </Tr>
    </Table>
  </Frame>
);

const WPCLIIntro: Page = () => (
  <Frame eyebrow="Attic v2 · WP-CLI" title="WP-CLI: the first thing agencies ask for">
    <Stack gap={30}>
      <Lead>
        Every agency running Attic on client sites will ask for CLI within a week of install.
      </Lead>
      <Cols gap={34}>
        <Card title="Why">
          CI/CD pipelines, cron-based automation, scripted multi-site audits, no browser dependency.
          Agencies bill by the site — CLI lets them run Attic across a portfolio in one command.
        </Card>
        <Card title="Scope">
          <K>wp attic scan</K>, <K>wp attic findings</K>, <K>wp attic quarantine</K>,{' '}
          <K>wp attic status</K>. JSON output for scripting, table output for humans.
        </Card>
      </Cols>
      <Note tone="info" heading="The scanner architecture already works">
        WP-CLI runs in an <K>is_admin()</K> context. The tick-based, budget-aware scanner works
        unchanged — CLI just adds a loop wrapper that calls <K>tick_payload()</K> until done.
      </Note>
    </Stack>
  </Frame>
);

const WPCLIDetail: Page = () => (
  <Frame eyebrow="Attic v2 · WP-CLI" title="Command surface">
    <Stack gap={26}>
      <Pre>{`wp attic scan [--format=table|json] [--fields=progress,findings]
wp attic findings [--scan=ID] [--rule=RULE] [--confidence=high|review|info]
wp attic quarantine list
wp attic quarantine restore <batch_id>
wp attic quarantine purge <batch_id> [--yes]
wp attic status
wp attic map update [--source=URL]`}</Pre>
      <Note tone="risk" heading="Ghost cron context">
        WP-CLI does not fire <K>admin_init</K>. Ghost cron detection must run in the right context
        — the rule already handles this, but CLI must pass <K>--context=admin</K> or skip cron
        detection gracefully when called from CLI.
      </Note>
    </Stack>
  </Frame>
);

const ScheduledScans: Page = () => (
  <Frame eyebrow="Attic v2 · scheduled scans" title="Scheduled scans: catch regressions automatically">
    <Stack gap={30}>
      <Lead>
        A scan a user has to remember to run is a scan that stops getting run.
      </Lead>
      <Cols gap={34}>
        <Card title="WP-Cron path">
          Schedule via <K>wp_schedule_event()</K>, run the tick loop on each fire, email summary on
          completion. Works on any host, but unreliable on low-traffic sites.
        </Card>
        <Card title="System cron path">
          <K>wp attic scan --schedule</K> generates a crontab entry, runs via WP-CLI. More
          reliable for low-traffic sites and agency-managed fleets.
        </Card>
      </Cols>
      <Note tone="risk" heading="WP-Cron reliability">
        v1 deliberately avoided WP-Cron because unreliability is the exact thing Product 2 sells
        against. The scheduled scan feature must work correctly under both WP-Cron and system cron,
        and the UI must show which path is active.
      </Note>
    </Stack>
  </Frame>
);

const ScheduledScansDetail: Page = () => (
  <Frame eyebrow="Attic v2 · scheduled scans" title="Notification and history">
    <Stack gap={28}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 26 }}>
        <Card title="Email summary">
          On scan completion, send a digest: findings count, new vs resolved, autoload trend, link
          to full report. Informational only — no attachments, no inline data beyond the summary.
        </Card>
        <Card title="Scan history">
          Store last N scans with stats, enable comparison between runs. The data lives in{' '}
          <K>attic_scans.stats</K> already — v2 just exposes it.
        </Card>
        <Card title="Regression detection">
          Compare current scan to previous. Flag new findings prominently. A finding that was{' '}
          <K>review</K> and is now <K>high</K> gets a warning chip.
        </Card>
        <Card title="Fleet summary">
          For agencies: aggregate status across all client sites. One email, all sites, any
          regressions highlighted. The foundation for Product 2's fleet dashboard.
        </Card>
      </div>
      <Note tone="info" heading="Agencies can forward the email">
        The scan digest is designed to be forwarded to clients as a compliance breadcrumb. No
        branding removal needed — it already says "Attic" which is the agency's tool, not the
        client's.
      </Note>
    </Stack>
  </Frame>
);

const TrendCharts: Page = () => (
  <Frame eyebrow="Attic v2 · trend analytics" title="Trend charts: prove value over time">
    <Stack gap={30}>
      <Lead>
        A single scan tells you where you are. Trends tell you whether you're getting better.
      </Lead>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 26 }}>
        <Card title="Autoload size over time">
          Line chart of total autoloaded bytes per scan, with the 800KB Site Health threshold line.
          The one number users already recognize — now with historical context.
        </Card>
        <Card title="Findings count">
          Stacked bar chart by rule, showing open/quarantined/resolved over time. Visual proof that
          quarantine is working.
        </Card>
        <Card title="New vs resolved">
          Delta view showing what changed between scans. A finding that appeared and disappeared
          is different from one that persists.
        </Card>
        <Card title="Rule breakdown">
          Which rules fire most often on this site. Helps agencies prioritize cleanup work and
          justify billing.
        </Card>
      </div>
    </Stack>
  </Frame>
);

const TrendChartsDetail: Page = () => (
  <Frame eyebrow="Attic v2 · trend analytics" title="What the charts show and what they don't">
    <Stack gap={26}>
      <Table>
        <Tr>
          <Th w={280}>Chart</Th>
          <Th w={440}>Shows</Th>
          <Th>Doesn't show</Th>
        </Tr>
        <Tr>
          <Td w={280} strong>Autoload size</Td>
          <Td w={440}>Total bytes over time, trend direction</Td>
          <Td>Which specific options changed, why</Td>
        </Tr>
        <Tr>
          <Td w={280} strong>Findings count</Td>
          <Td w={440}>How many per rule, open vs resolved</Td>
          <Td>Why they appeared, whether changes were intentional</Td>
        </Tr>
        <Tr>
          <Td w={280} strong>New vs resolved</Td>
          <Td w={440}>What changed between scans</Td>
          <Td>Whether the change was good or bad</Td>
        </Tr>
        <Tr>
          <Td w={280} strong>Rule breakdown</Td>
          <Td w={440}>Which rules fire most often</Td>
          <Td>Whether the site is getting worse overall</Td>
        </Tr>
      </Table>
      <Note tone="risk" heading="Charts can be misread">
        A downward trend does not mean the site is safe — it means the scan found fewer issues. Add
        a footnote: "Automated scanning catches a subset of database issues. A clean scan is not a
        guarantee."
      </Note>
    </Stack>
  </Frame>
);

const Rule6Intro: Page = () => (
  <Frame eyebrow="Attic v2 · detection" title="Rule 6: orphaned meta and term relationships">
    <Stack gap={30}>
      <Lead>
        The highest row volume, highest risk rule — deferred from v1 for exactly those reasons.
      </Lead>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 26 }}>
        <Card title="Post meta">
          <K>wp_postmeta</K> rows whose post ID references a deleted post, or whose meta_key is not
          used by any active plugin. The largest source of orphaned data on most sites.
        </Card>
        <Card title="Term meta">
          <K>wp_termmeta</K> rows whose term ID references a deleted term, or whose meta_key is
          unused. Smaller volume but same pattern.
        </Card>
        <Card title="Term relationships">
          <K>wp_term_relationships</K> rows whose object_id references a deleted post or term.
          Used by galleries, post formats, and custom taxonomies.
        </Card>
        <Card title="Why deferred">
          WP-Sweep already does this free. The differentiator is not detection breadth — it is the
          same as v1: quarantine, undo, and code reference scanning before flagging.
        </Card>
      </div>
    </Stack>
  </Frame>
);

const Rule6Detail: Page = () => (
  <Frame eyebrow="Attic v2 · detection" title="How Rule 6 works">
    <Stack gap={26}>
      <Pre>{`Phase 1: Orphaned post meta
  JOIN wp_postmeta → wp_posts ON post_id = ID
  Rows where wp_posts.ID IS NULL (deleted parent post)
  Attribute meta_key by prefix map

Phase 2: Orphaned term meta
  JOIN wp_termmeta → wp_terms ON term_id = term_id
  Rows where wp_terms.term_id IS NULL (deleted parent term)
  Attribute meta_key by prefix map

Phase 3: Orphaned term relationships
  JOIN wp_term_relationships → wp_posts ON object_id = ID
  Rows where wp_posts.ID IS NULL (deleted object)`}</Pre>
      <Note tone="risk" heading="Phase 3 is the dangerous one">
        <K>wp_term_relationships</K> is used by galleries, post formats, and custom taxonomies. A
        missing parent post does not always mean the relationship is orphaned — some are
        intentionally dangling. Start with <K>review</K> confidence only, never <K>high</K>.
      </Note>
    </Stack>
  </Frame>
);

const Rule6Risk: Page = () => (
  <Frame eyebrow="Attic v2 · detection" title="Why Rule 6 was deferred, and how to ship it safely">
    <Stack gap={28}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start' }}>
          <span
            style={{
              fontFamily: mono,
              fontSize: 21,
              fontWeight: 700,
              color: 'var(--osd-accent)',
              background: accentSoft,
              borderRadius: 100,
              padding: '7px 15px',
              marginTop: 4,
              whiteSpace: 'nowrap',
            }}
          >
            1
          </span>
          <div>
            <span style={{ fontSize: 28, fontWeight: 650 }}>Volume</span>{' '}
            <span style={{ fontSize: 27, lineHeight: 1.5, color: muted }}>
              — A site with 10,000 posts can have 50,000+ meta rows. Batch processing must be
              budget-aware, using the same tick-based architecture as v1.
            </span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start' }}>
          <span
            style={{
              fontFamily: mono,
              fontSize: 21,
              fontWeight: 700,
              color: 'var(--osd-accent)',
              background: accentSoft,
              borderRadius: 100,
              padding: '7px 15px',
              marginTop: 4,
              whiteSpace: 'nowrap',
            }}
          >
            2
          </span>
          <div>
            <span style={{ fontSize: 28, fontWeight: 650 }}>False positives</span>{' '}
            <span style={{ fontSize: 27, lineHeight: 1.5, color: muted }}>
              — Meta keys used by themes, mu-plugins, or snippet plugins. Reference scanning must
              cover these — extend the needle set to include meta keys.
            </span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start' }}>
          <span
            style={{
              fontFamily: mono,
              fontSize: 21,
              fontWeight: 700,
              color: 'var(--osd-accent)',
              background: accentSoft,
              borderRadius: 100,
              padding: '7px 15px',
              marginTop: 4,
              whiteSpace: 'nowrap',
            }}
          >
            3
          </span>
          <div>
            <span style={{ fontSize: 28, fontWeight: 650 }}>Performance</span>{' '}
            <span style={{ fontSize: 27, lineHeight: 1.5, color: muted }}>
              — JOINs on <K>wp_postmeta</K> and <K>wp_termmeta</K> are slow on large sites.
              Keyset pagination is essential — no OFFSET.
            </span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start' }}>
          <span
            style={{
              fontFamily: mono,
              fontSize: 21,
              fontWeight: 700,
              color: 'var(--osd-accent)',
              background: accentSoft,
              borderRadius: 100,
              padding: '7px 15px',
              marginTop: 4,
              whiteSpace: 'nowrap',
            }}
          >
            4
          </span>
          <div>
            <span style={{ fontSize: 28, fontWeight: 650 }}>Restore complexity</span>{' '}
            <span style={{ fontSize: 27, lineHeight: 1.5, color: muted }}>
              — Restoring a deleted post's meta requires the post to exist. Quarantine must capture
              the full relationship, or restore must recreate the parent first.
            </span>
          </div>
        </div>
      </div>
      <Note tone="info" heading="Ship as review confidence only">
        For the first release of Rule 6, all findings start at <K>review</K>. Promote to{' '}
        <K>high</K> only after the false-positive rate is measured across 20+ real sites. The
        reference scan will handle most of the heavy lifting.
      </Note>
    </Stack>
  </Frame>
);

const MultisiteIntro: Page = () => (
  <Frame eyebrow="Attic v2 · multisite" title="Multisite: the correctness trap v1 avoided">
    <Stack gap={30}>
      <Lead>
        A plugin deactivated on Site 3 but network-active is not orphaned. v1 could not see this.
        v2 must.
      </Lead>
      <Cols gap={34}>
        <Card title="The problem">
          v1's <K>Installed.php</K> checks a single site's <K>active_plugins</K>. In multisite, a
          plugin can be inactive locally but active network-wide. Flagging it as orphaned breaks
          the network.
        </Card>
        <Card title="The fix">
          Check <K>get_site_option('active_sitewide_plugins')</K> in addition to{' '}
          <K>get_option('active_plugins')</K>. A plugin in either list is not orphaned. Extend{' '}
          <K>Installed.php</K> with a <K>is_network_active()</K> method.
        </Card>
      </Cols>
      <Note tone="risk" heading="Scanning scope is a design decision">
        v2 should scan the main site's tables by default, with an option to scan all sites. Scanning
        all sites is expensive and may time out on large networks. The UI must make the scope
        explicit.
      </Note>
    </Stack>
  </Frame>
);

const MultisiteDetail: Page = () => (
  <Frame eyebrow="Attic v2 · multisite" title="How multisite changes the detection rules">
    <Stack gap={26}>
      <Table>
        <Tr>
          <Th w={220}>Rule</Th>
          <Th w={420}>Single-site v1</Th>
          <Th>Multisite v2</Th>
        </Tr>
        <Tr>
          <Td w={220} strong>AutoloadBloat</Td>
          <Td w={420}>Scan <K>wp_options</K></Td>
          <Td>Also scan each site's <K>wp_N_options</K></Td>
        </Tr>
        <Tr>
          <Td w={220} strong>OrphanTables</Td>
          <Td w={420}>Check <K>wpdb{`->`}tables('all')</K></Td>
          <Td>Also check <K>wpdb{`->`}get_blog_prefix(N)</K> tables</Td>
        </Tr>
        <Tr>
          <Td w={220} strong>DeletedPluginData</Td>
          <Td w={420}>Check <K>active_plugins</K></Td>
          <Td>Also check <K>active_sitewide_plugins</K></Td>
        </Tr>
        <Tr>
          <Td w={220} strong>ReferenceScan</Td>
          <Td w={420}>Walk <K>wp-content</K></Td>
          <Td>Same — but also check mu-plugins at network level</Td>
        </Tr>
        <Tr>
          <Td w={220} strong>Rule 6 (meta)</Td>
          <Td w={420}>Scan main site's postmeta</Td>
          <Td>Optionally scan all sites' postmeta tables</Td>
        </Tr>
      </Table>
      <Note tone="info" heading="The attribution map works unchanged">
        The map matches by prefix, not by site. The only addition is checking network-active status
        before flagging. No new attribution logic needed.
      </Note>
    </Stack>
  </Frame>
);

const RemoteMap: Page = () => (
  <Frame eyebrow="Attic v2 · attribution map" title="Remote map updates: keep attribution current">
    <Stack gap={30}>
      <Lead>
        The curated map is the moat. Keeping it current is the maintenance burden. Remote updates
        solve both.
      </Lead>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 26 }}>
        <Card title="How it works">
          Check a version endpoint on scan start. If newer version available, download diff. Apply
          with user consent. One HTTP request per scan, cached for 24 hours.
        </Card>
        <Card title="Consent">
          First time only, via a Settings checkbox: "Allow Attic to check for attribution map
          updates." No automatic downloads without explicit opt-in.
        </Card>
        <Card title="Format">
          JSON diff against current version. Only new/changed entries are downloaded. Full map stays
          in <K>data/prefix-map.json</K>. User-authored entries are never overwritten.
        </Card>
        <Card title="Conflict resolution">
          Remote wins on prefix collisions (newer data). Local wins on <K>volatile</K> flag (user
          knowledge). Append-only from the remote side.
        </Card>
      </div>
      <Note tone="risk" heading="First external HTTP call">
        v1 has zero external HTTP calls. This is the first. The consent flow must be explicit, the
        endpoint must be HTTPS, and the UI must show what was updated. No telemetry, no tracking,
        no phone-home.
      </Note>
    </Stack>
  </Frame>
);

const RemoteMapDetail: Page = () => (
  <Frame eyebrow="Attic v2 · attribution map" title="Update mechanics">
    <Stack gap={26}>
      <Pre>{`On scan start (if consented):
  1. GET https://map.attic.dev/version.json
     → { "version": "2026.10.1", "diff_url": "..." }
  2. Compare to local data/prefix-map.json version
  3. If newer: GET diff_url → array of new/changed entries
  4. Merge into local map (user-authored entries preserved)
  5. Show notice: "Attribution map updated: 3 new plugins added."`}</Pre>
      <Note tone="info" heading="User-authored entries are sacred">
        The protect list and any manually added entries are never overwritten. The map is
        append-only from the remote side. If a user marked a plugin as <K>volatile</K>, that
        decision sticks even if the remote map says otherwise.
      </Note>
    </Stack>
  </Frame>
);

const TableDropping: Page = () => (
  <Frame eyebrow="Attic v2 · quarantine" title="Table dropping: when rename is not enough">
    <Stack gap={30}>
      <Lead>
        v1 renames tables to quarantine. v2 adds a safety-railed DROP path for tables that have
        proven safe to remove.
      </Lead>
      <Cols gap={34}>
        <Card title="The flow">
          Quarantine (rename) → wait 30 days → if site still works → show "Purge" button → typed
          confirmation → DROP. The 30-day window is the safety net.
        </Card>
        <Card title="Safety rails">
          Only for tables quarantined &gt; 30 days. Only with typed plugin name confirmation. Only
          after at least one scan shows no new findings referencing the table.
        </Card>
      </Cols>
      <Note tone="stop" heading="DROP is irreversible">
        The confirmation dialog must show: table name, original size, how long it has been
        quarantined, and a final "Type the plugin name to confirm" input. No button-only
        confirmation. This is the one action in the plugin that cannot be undone.
      </Note>
    </Stack>
  </Frame>
);

const TableDroppingDetail: Page = () => (
  <Frame eyebrow="Attic v2 · quarantine" title="The purge confirmation UI">
    <Stack gap={26}>
      <Pre>{`┌─────────────────────────────────────────────────┐
│  DROP wp_attic_quarantined_wpseo_links?         │
│                                                 │
│  This table was quarantined 34 days ago.        │
│  Original size: 2.1 MB.                         │
│  Owner: Yoast SEO (absent from disk).           │
│                                                 │
│  This action is irreversible.                   │
│                                                 │
│  Type the plugin slug to confirm: [________]    │
│                                                 │
│  [Cancel]                    [Drop table] (red) │
└─────────────────────────────────────────────────┘`}</Pre>
      <Note tone="info" heading="Button stays disabled until typed">
        The "Drop table" button is disabled until the plugin slug is typed correctly. The slug is
        shown in the prompt above the input. Double-check: the slug must match exactly, including
        hyphens.
      </Note>
    </Stack>
  </Frame>
);

const BuildSequence: Page = () => (
  <Frame eyebrow="Attic v2 · timeline" title="Build sequence: eight weeks">
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 30 }}>
      <Week label="Weeks 1–2 — automation foundation">
        WP-CLI command surface: <K>wp attic scan</K>, <K>wp attic findings</K>,{' '}
        <K>wp attic quarantine</K>, <K>wp attic status</K>. JSON output for scripting. Scheduled
        scans via WP-Cron and system cron paths. Email digest on completion.
      </Week>
      <Week label="Weeks 3–4 — analytics layer">
        Trend charts: autoload size over time, findings count by rule, new vs resolved deltas.
        Scan history storage and comparison. Regression detection between scans.
      </Week>
      <Week label="Weeks 5–6 — Rule 6 (orphaned meta)">
        Post meta, term meta, and term relationship orphan detection. Budget-aware batch processing.
        False-positive measurement across 20+ real sites. Reference scan extension for meta keys.
      </Week>
      <Week label="Weeks 7–8 — multisite, map, polish">
        Multisite support: network-active check, per-site scanning option. Remote map updates with
        consent flow. Table dropping with safety rails. i18n pass, Plugin Check, submit.
      </Week>
    </div>
  </Frame>
);

const ScopeDecisions: Page = () => (
  <Frame eyebrow="Attic v2 · scope" title="What v2 ships, what stays deferred">
    <Cols gap={54}>
      <Stack gap={20}>
        <div
          style={{
            fontFamily: mono,
            fontSize: 20,
            fontWeight: 700,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            color: good,
          }}
        >
          Ship
        </div>
        <List>
          <Bullet>WP-CLI command surface</Bullet>
          <Bullet>Scheduled scans (WP-Cron + system cron)</Bullet>
          <Bullet>Trend charts and scan history</Bullet>
          <Bullet>Orphaned meta (Rule 6)</Bullet>
          <Bullet>Multisite scanning</Bullet>
          <Bullet>Remote map updates</Bullet>
          <Bullet>Table dropping with safety rails</Bullet>
        </List>
      </Stack>
      <Stack gap={20}>
        <div
          style={{
            fontFamily: mono,
            fontSize: 20,
            fontWeight: 700,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            color: warn,
          }}
        >
          Defer
        </div>
        <List>
          <Bullet>Revisions cleanup (WP-Sweep does this free)</Bullet>
          <Bullet>Spam cleanup (WP-Sweep does this free)</Bullet>
          <Bullet>Fleet dashboard (Product 2 territory)</Bullet>
          <Bullet>Accessibility scanning (Product 3 territory)</Bullet>
          <Bullet>Remote map updates for paid products</Bullet>
        </List>
      </Stack>
    </Cols>
    <Note tone="info" heading="The line between v2 and separate product">
      Does it require hosted infrastructure? If yes, it is a product, not a v2 feature. Fleet
      dashboards, scheduled monitoring, and evidence export belong to Products 2 and 3. v2 stays
      a single-site-focused plugin with a CLI.
    </Note>
  </Frame>
);

const Sources: Page = () => (
  <Frame eyebrow="Attic v2 · provenance" title="Sources and references">
    <Stack gap={30}>
      <Body size={28}>
        API behaviour verified against current WordPress docs. All architectural decisions grounded
        in the v1 build specification and the foothold-to-flagship product plan.
      </Body>
      <CodeBlock>
        <CodeLine code="WP-CLI docs" note="wp-cli.org" />
        <CodeLine code="WP-Cron alternatives" note="developer.wordpress.org/plugins/cron" />
        <CodeLine code="WordPress multisite documentation" note="wordpress.org/support/article/multisite/" />
        <CodeLine code="Attic v1 build specification" note="deck/slides/attic-v1/" />
        <CodeLine code="Foothold to flagship product plan" note="deck/slides/foothold-to-flagship/" />
        <CodeLine code="Options API dev note" note="make.wordpress.org/core/2024/06/18/" />
      </CodeBlock>
    </Stack>
  </Frame>
);

export const meta: SlideMeta = {
  title: 'Attic v2 — build specification',
  createdAt: '2026-09-06T00:00:00.000Z',
};

export default [
  Cover,
  WhereV1Landed,
  WhatV2Adds,
  WPCLIIntro,
  WPCLIDetail,
  ScheduledScans,
  ScheduledScansDetail,
  TrendCharts,
  TrendChartsDetail,
  Rule6Intro,
  Rule6Detail,
  Rule6Risk,
  MultisiteIntro,
  MultisiteDetail,
  RemoteMap,
  RemoteMapDetail,
  TableDropping,
  TableDroppingDetail,
  BuildSequence,
  ScopeDecisions,
  Sources,
] satisfies Page[];
