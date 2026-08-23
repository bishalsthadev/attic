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
      <span>FOOTHOLD TO FLAGSHIP &middot; PRODUCT PLAN</span>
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

const Pill = ({ tone, children }: { tone: 'go' | 'hold' | 'no'; children: ReactNode }) => {
  const map = {
    go: { bg: goodSoft, fg: good },
    hold: { bg: warnSoft, fg: warn },
    no: { bg: badSoft, fg: bad },
  }[tone];
  return (
    <span
      style={{
        display: 'inline-flex',
        fontFamily: mono,
        fontSize: 19,
        fontWeight: 600,
        letterSpacing: '0.09em',
        textTransform: 'uppercase',
        padding: '5px 12px',
        borderRadius: 5,
        background: map.bg,
        color: map.fg,
        whiteSpace: 'nowrap',
      }}
    >
      {children}
    </span>
  );
};

const Body = ({ children, size = 30 }: { children: ReactNode; size?: number }) => (
  <p style={{ fontSize: size, lineHeight: 1.55, color: muted, margin: 0, maxWidth: 1520 }}>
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
    <div style={{ fontSize: 25, lineHeight: 1.5, color: muted }}>{children}</div>
  </div>
);

const Note = ({
  tone = 'info',
  heading,
  children,
}: {
  tone?: 'info' | 'risk';
  heading: string;
  children: ReactNode;
}) => {
  const map = {
    info: { edge: 'var(--osd-accent)', bg: accentSoft },
    risk: { edge: warn, bg: warnSoft },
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

const Cols = ({ children, gap = 44 }: { children: ReactNode; gap?: number }) => (
  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap, alignItems: 'start' }}>
    {children}
  </div>
);

const Stack = ({ children, gap = 28 }: { children: ReactNode; gap?: number }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap }}>{children}</div>
);

const Bullet = ({ children }: { children: ReactNode }) => (
  <li style={{ fontSize: 28, lineHeight: 1.5, color: muted, marginBottom: 16 }}>{children}</li>
);

const List = ({ children }: { children: ReactNode }) => (
  <ul style={{ margin: 0, paddingLeft: 34 }}>{children}</ul>
);

const NumItem = ({ n, title, children }: { n: string; title: string; children: ReactNode }) => (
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
      {n}
    </span>
    <div>
      <span style={{ fontSize: 28, fontWeight: 650 }}>{title}</span>{' '}
      <span style={{ fontSize: 27, lineHeight: 1.5, color: muted }}>{children}</span>
    </div>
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

const Th = ({ children, w, right }: { children: ReactNode; w?: number; right?: boolean }) => (
  <div
    style={{
      fontFamily: mono,
      fontSize: 19,
      letterSpacing: '0.1em',
      textTransform: 'uppercase',
      color: faint,
      padding: '15px 22px',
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
      padding: compact ? '13px 22px' : '17px 22px',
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
      padding: compact ? '13px 22px' : '17px 22px',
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
      padding: '17px 22px',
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
  <div style={{ border: `1px solid ${line}`, borderRadius: 8, background: surface }}>{children}</div>
);

const Rate = ({ value, tone = 'go' }: { value: number; tone?: 'go' | 'mid' | 'low' }) => {
  const fg = tone === 'go' ? good : tone === 'mid' ? warn : bad;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14, width: '100%' }}>
      <span style={{ fontFamily: mono, fontSize: 22, width: 70, textAlign: 'right', color: fg }}>
        {value}%
      </span>
      <span style={{ flex: 1, height: 6, background: surface2, borderRadius: 100 }}>
        <span
          style={{
            display: 'block',
            height: '100%',
            width: `${value}%`,
            background: fg,
            borderRadius: 100,
          }}
        />
      </span>
    </div>
  );
};

const Quote = ({ text, tag }: { text: string; tag: string }) => (
  <div
    style={{
      background: surface,
      border: `1px solid ${line}`,
      borderLeft: `3px solid ${bad}`,
      borderRadius: '0 8px 8px 0',
      padding: '15px 20px',
    }}
  >
    <div style={{ fontSize: 24, fontStyle: 'italic', color: muted, lineHeight: 1.35 }}>{text}</div>
    <div
      style={{
        fontFamily: mono,
        fontSize: 17,
        letterSpacing: '0.09em',
        textTransform: 'uppercase',
        color: faint,
        marginTop: 9,
      }}
    >
      {tag}
    </div>
  </div>
);

const Rule = ({ check, wcag, level }: { check: ReactNode; wcag: string; level: string }) => (
  <div
    style={{
      display: 'flex',
      gap: 18,
      alignItems: 'baseline',
      borderBottom: `1px solid ${line}`,
      paddingBottom: 12,
      marginBottom: 12,
    }}
  >
    <span style={{ fontSize: 25, color: muted, flex: 1, lineHeight: 1.35 }}>{check}</span>
    <span style={{ fontFamily: mono, fontSize: 21, color: 'var(--osd-text)', whiteSpace: 'nowrap' }}>
      {wcag}
    </span>
    <span style={{ fontFamily: mono, fontSize: 19, color: faint, width: 34, textAlign: 'right' }}>
      {level}
    </span>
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
    <Eyebrow>WordPress plugin business &middot; product plan</Eyebrow>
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
      Foothold to Flagship
    </h1>
    <p style={{ fontSize: 38, lineHeight: 1.45, color: muted, maxWidth: 1200, margin: '38px 0 0' }}>
      Two low-maintenance utilities to build an install base and a licensing stack, then one
      accessibility product with a genuinely broken market to build a business on.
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
        <b style={{ color: muted }}>Drafted</b>&nbsp;&nbsp;20 August 2026
      </span>
      <span>
        <b style={{ color: muted }}>Method</b>&nbsp;&nbsp;wordpress.org plugin API + scraped 1–2★
        reviews
      </span>
      <span>
        <b style={{ color: muted }}>Status</b>&nbsp;&nbsp;pre-build, unvalidated with customers
      </span>
    </div>
  </div>
);

const FilterTable: Page = () => (
  <Frame eyebrow="The filter" title="What actually creates maintenance">
    <Stack gap={22}>
      <Body size={26}>
        The first two products are chosen to stay quiet: shipped, then largely left alone apart from
        compatibility passes and occasional support. The ranking below is the filter every idea was
        pushed through.
      </Body>
      <Table>
        <Tr>
          <Th w={420}>Dependency</Th>
          <Th>Why it costs you</Th>
        </Tr>
        <Tr>
          <Td w={420} strong compact>
            Third-party APIs
          </Td>
          <Td compact>
            <b style={{ color: bad }}>Worst offender.</b> A vendor deprecates an API version or
            changes its OAuth flow and your plugin breaks on a schedule you do not control.
          </Td>
        </Tr>
        <Tr>
          <Td w={420} strong compact>
            WooCommerce internals
          </Td>
          <Td compact>
            HPOS, block checkout and the new product editor landed with no legacy fallbacks,
            breaking interfaces thousands of extensions relied on.
          </Td>
        </Tr>
        <Tr>
          <Td w={420} strong compact>
            Custom Gutenberg blocks
          </Td>
          <Td compact>
            WP 7.0 enforces the iframed editor for Block API v3+. Plugins relying on parent-window
            globals, stylesheets or event listeners <b>break silently</b>.
          </Td>
        </Tr>
        <Tr>
          <Td w={420} strong compact>
            Page-builder addons
          </Td>
          <Td compact>
            You inherit Elementor&rsquo;s or Bricks&rsquo; release cadence, and their bugs arrive as
            your tickets.
          </Td>
        </Tr>
        <Tr>
          <Td w={420} strong compact>
            Frontend theme output
          </Td>
          <Td compact>
            Every theme is different. &ldquo;It looks broken in my theme&rdquo; never ends.
          </Td>
        </Tr>
        <Tr>
          <Td w={420} strong compact>
            Payments, security, email
          </Td>
          <Td compact>
            Failures are high-stakes, so you get blamed and the tickets arrive urgent.
          </Td>
        </Tr>
      </Table>
    </Stack>
  </Frame>
);

const Signature: Page = () => (
  <Frame eyebrow="The filter" title="The low-maintenance signature is the inverse">
    <Stack gap={32}>
      <Lead>
        Server-side PHP against core APIs that have not moved in a decade — hooks, <K>WP_Query</K>,
        cron, rewrite, options, capabilities — admin-side or invisible frontend output, no external
        service, and <i>few settings</i>.
      </Lead>
      <Body>Every setting is a misconfiguration someone will open a ticket about.</Body>
      <Note tone="risk" heading="One personal caveat">
        Payment gateways are the pull, given the background. They are also the single
        highest-maintenance plugin category that exists: gateway API churn, PCI scope, and
        money-is-missing tickets. Worth resisting.
      </Note>
    </Stack>
  </Frame>
);

const Sequence: Page = () => (
  <Frame eyebrow="Sequence" title="Three products, in this order">
    <Stack gap={30}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 26 }}>
        <Card title="1 · Orphaned data auditor">
          <b style={{ color: 'var(--osd-accent)' }}>Free.</b> Safe, reversible database cleanup. Its
          job is an install base and an email list — not revenue. Timeboxed to 3–4 weeks.
        </Card>
        <Card title="2 · Scheduled content ops">
          <b style={{ color: 'var(--osd-accent)' }}>Paid.</b> Content expiry and scheduled changes
          that actually fire. Thin field, weak incumbent, proven willingness to pay.
        </Card>
        <Card title="3 · Accessibility conformance" accented>
          <b style={{ color: 'var(--osd-accent)' }}>Flagship.</b> Continuous WCAG monitoring with an
          evidence trail. A 500,000-install market leader rated 58%, and a regulatory tailwind.
        </Card>
      </div>
      <Body size={27}>
        The order is not arbitrary. The first exists to buy distribution and de-risk the plumbing.
        The second is the first thing that earns. The third is the one worth years.
      </Body>
    </Stack>
  </Frame>
);

const OneLine: Page = () => (
  <Frame eyebrow="Sequence" title="Three separate plugins, one company">
    <Stack gap={32}>
      <Lead>
        Three wordpress.org listings, three licence keys, three products you could sell or sunset
        independently.
      </Lead>
      <Body>
        What they share is invisible to users: one internal code library, one vendor brand, one email
        list. All three share one buyer — agencies and people who maintain sites for other people —
        and one thesis, which is the reason to build them as a line rather than three unrelated
        plugins.
      </Body>
    </Stack>
  </Frame>
);

const P1Market: Page = () => (
  <Frame eyebrow="Product 1 &middot; free &middot; wordpress.org" title="Orphaned data auditor">
    <Stack gap={22}>
      <Body size={26}>
        Detection in this category is commoditized. Advanced Database Cleaner&rsquo;s premium tier
        already finds orphaned options, tables, post meta, user meta, transients and cron jobs, and
        it is well-maintained with a 98% rating. Building another detector is pointless.
      </Body>
      <Table>
        <Tr>
          <Th w={470}>Plugin</Th>
          <Th w={200} right>
            Installs
          </Th>
          <Th w={250}>Rating</Th>
          <Th w={200} right>
            Updated
          </Th>
          <Th>Read</Th>
        </Tr>
        <Tr>
          <Td w={470} strong>
            WP-Optimize
          </Td>
          <TdNum w={200}>1,000,000</TdNum>
          <TdCell w={250}>
            <Rate value={96} />
          </TdCell>
          <TdNum w={200}>2026-08-13</TdNum>
          <Td>Cleanup is a side feature of a cache suite</Td>
        </Tr>
        <Tr>
          <Td w={470} strong>
            Advanced Database Cleaner
          </Td>
          <TdNum w={200}>100,000</TdNum>
          <TdCell w={250}>
            <Rate value={98} />
          </TdCell>
          <TdNum w={200}>2026-07-13</TdNum>
          <Td>
            <b style={{ color: 'var(--osd-text)' }}>The incumbent.</b> Freemium, actively shipped
          </Td>
        </Tr>
        <Tr>
          <Td w={470} strong>
            WP-Sweep
          </Td>
          <TdNum w={200}>100,000</TdNum>
          <TdCell w={250}>
            <Rate value={94} />
          </TdCell>
          <TdNum w={200}>2026-08-10</TdNum>
          <Td>Free, no paid tier</Td>
        </Tr>
        <Tr>
          <Td w={470} strong>
            Plugins Garbage Collector
          </Td>
          <TdNum w={200}>10,000</TdNum>
          <TdCell w={250}>
            <Rate value={88} tone="mid" />
          </TdCell>
          <TdNum w={200}>2026-08-12</TdNum>
          <Td>Orphaned tables only; dated</Td>
        </Tr>
        <Tr>
          <Td w={470} strong>
            AAA Option Optimizer
          </Td>
          <TdNum w={200}>9,000</TdNum>
          <TdCell w={250}>
            <Rate value={92} />
          </TdCell>
          <TdNum w={200}>2026-03-11</TdNum>
          <Td>Runtime autoload tracking — the smart approach</Td>
        </Tr>
      </Table>
    </Stack>
  </Frame>
);

const P1Reviews: Page = () => (
  <Frame eyebrow="Product 1" title="What the reviews expose">
    <Stack gap={26}>
      <Body size={26}>
        The incumbent&rsquo;s one-star reviews cluster on two things, and neither is detection
        quality.
      </Body>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
        <Quote text="Just killed my website!" tag="1★ · ADC" />
        <Quote text="pro Version is useless and destroys my website" tag="1★ · ADC" />
        <Quote text="Webside just died" tag="1★ · ADC" />
        <Quote text="everything Available in Pro version!" tag="1★ · ADC" />
        <Quote text="The free version is useless" tag="1★ · ADC" />
        <Quote text="no more lifetime licence" tag="1★ · ADC" />
      </div>
      <Body size={25}>
        WP-Sweep ships a <b style={{ color: 'var(--osd-text)' }}>Known incompatibilities</b> section
        in its own readme — Elementor, WPML, Polylang, Revolution Slider, Custom Fonts, Meta Slider
        — plugins whose data it misreads as orphaned. A documented, unsolved false-positive problem
        that everyone pushes back onto the user via filters.
      </Body>
    </Stack>
  </Frame>
);

const P1Wedge: Page = () => (
  <Frame eyebrow="Product 1" title="The wedge: cleanup you can trust and reverse">
    <Stack gap={30}>
      <Body size={27}>
        Nothing in this space offers undo. Searching the plugin directory for rollback or undo in
        database cleanup returns nothing above 1,000 installs. Two features carry the product, and
        neither exists in the market.
      </Body>
      <Keyed tag="Undo">
        <b style={{ color: 'var(--osd-text)' }}>Quarantine, never delete.</b> Affected rows move to
        your own table as JSON with a batch ID and timestamp. &ldquo;Restore this batch&rdquo;
        re-inserts them. Auto-purge after 30 days. This answers every &ldquo;it killed my site&rdquo;
        review directly.
      </Keyed>
      <Keyed tag="Proof">
        <b style={{ color: 'var(--osd-text)' }}>Search the code before flagging.</b> Grep{' '}
        <K>wp-content</K> — plugins, themes, mu-plugins, child themes, snippet plugins — for the
        option name or meta key. If code references it, it is not orphaned.
      </Keyed>
    </Stack>
  </Frame>
);

const P1RulesA: Page = () => (
  <Frame eyebrow="Product 1" title="Detection rules, by value per unit of risk">
    <Stack gap={26}>
      <NumItem n="1" title="Autoloaded option bloat.">
        Highest value — these load on every request. Combine size ranking with runtime usage tracking
        accumulated over days. WP 6.6+ changed <K>autoload</K> from <K>yes</K>/<K>no</K> to{' '}
        <K>on</K>/<K>off</K>/<K>auto</K>/<K>auto-on</K>/<K>auto-off</K>; handle both. Safest
        remediation is not deletion but <i>flipping autoload off</i>, reversible by definition.
      </NumItem>
      <NumItem n="2" title="Ghost cron events.">
        Hooks in the <K>cron</K> option with no registered callback. They fire forever and do
        nothing. Cheap, near-zero risk, badly surfaced today.
      </NumItem>
      <NumItem n="3" title="Orphaned tables.">
        Outside core&rsquo;s list, unclaimed by any installed plugin, attributed by prefix.
      </NumItem>
    </Stack>
  </Frame>
);

const P1RulesB: Page = () => (
  <Frame eyebrow="Product 1" title="Detection rules, continued">
    <Stack gap={26}>
      <NumItem n="4" title="Stranded transients,">
        including orphaned <K>_transient_timeout_</K> pairs.
      </NumItem>
      <NumItem n="5" title="Leftovers from deleted plugins,">
        cross-referenced against what is actually in <K>wp-content/plugins</K>.
      </NumItem>
      <NumItem n="6" title="Orphaned meta and term relationships">
        — defer to v2. Highest row volume, highest risk, and WP-Sweep already does it free.
      </NumItem>
      <Note tone="info" heading="The moat is unglamorous">
        A hand-curated map of prefix → plugin: option prefixes, table names, cron hooks, meta keys,
        for the top few hundred plugins. It turns &ldquo;<K>wpseo_taxonomy_meta</K> — unknown, 2.1
        MB&rdquo; into &ldquo;Yoast SEO, currently installed, keep.&rdquo; Hard to copy, and it
        improves with every support ticket you answer.
      </Note>
    </Stack>
  </Frame>
);

const P1Traps: Page = () => (
  <Frame eyebrow="Product 1" title="Four false-positive traps">
    <Stack gap={26}>
      <Body size={28}>
        These are what break sites, and handling them <i>is</i> the product.
      </Body>
      <List>
        <Bullet>
          A plugin <b style={{ color: 'var(--osd-text)' }}>deactivated but not deleted</b> — its data
          is still needed. Almost certainly the top cause of the horror stories.
        </Bullet>
        <Bullet>
          <b style={{ color: 'var(--osd-text)' }}>Multisite</b> — inactive here, network-active or
          active elsewhere.
        </Bullet>
        <Bullet>
          Options read from <K>functions.php</K>, mu-plugins or snippet plugins — caught by the
          reference scan.
        </Bullet>
        <Bullet>Themes, especially child themes, writing their own options.</Bullet>
      </List>
    </Stack>
  </Frame>
);

const P1Scope: Page = () => (
  <Frame eyebrow="Product 1" title="v1 scope">
    <Stack gap={28}>
      <Note tone="info" heading="Ship">
        Batched, time-limited read-only scan that survives a large <K>wp_options</K> without timing
        out &middot; size-ranked autoload report &middot; runtime usage tracking &middot; attribution
        against the curated map &middot; code reference scanning &middot; quarantine-with-undo for
        autoload flags, ghost cron and orphaned tables only &middot; protect list with filters
        &middot; dry-run as the default and only initial mode.
      </Note>
      <Note tone="risk" heading="Defer">
        Meta and term cleanup, scheduled automation, multisite fleet view, WP-CLI, trend analytics.
      </Note>
      <Body size={26}>
        <b style={{ color: 'var(--osd-text)' }}>Free tier strategy:</b> make it genuinely complete —
        full scan, full report, no page limits, no crippling. Position explicitly against the
        &ldquo;everything&rsquo;s in Pro&rdquo; reviews. The cheapest differentiation available, and
        the whole point of this phase.
      </Body>
    </Stack>
  </Frame>
);

const P2Market: Page = () => (
  <Frame eyebrow="Product 2 &middot; first paid product" title="Scheduled content operations">
    <Stack gap={22}>
      <Body size={26}>
        The field is remarkably thin. One real incumbent, and it holds the softest rating of any
        category leader measured in this whole exercise.
      </Body>
      <Table>
        <Tr>
          <Th w={520}>Plugin</Th>
          <Th w={200} right>
            Installs
          </Th>
          <Th w={250}>Rating</Th>
          <Th w={200} right>
            Updated
          </Th>
          <Th>Read</Th>
        </Tr>
        <Tr>
          <Td w={520} strong>
            PublishPress Future{' '}
            <span style={{ fontFamily: mono, fontSize: 19, color: faint }}>post-expirator</span>
          </Td>
          <TdNum w={200}>100,000</TdNum>
          <TdCell w={250}>
            <Rate value={90} tone="mid" />
          </TdCell>
          <TdNum w={200}>2026-08-19</TdNum>
          <Td>The only real player. Has a Pro tier</Td>
        </Tr>
        <Tr>
          <Td w={520} strong>
            WP Scheduled Posts
          </Td>
          <TdNum w={200}>10,000</TdNum>
          <TdCell w={250}>
            <Rate value={92} />
          </TdCell>
          <TdNum w={200}>2026-07-29</TdNum>
          <Td>Scheduling publication — a different job</Td>
        </Tr>
        <Tr>
          <Td w={520} strong>
            Ninja Auto Post Expire
          </Td>
          <TdNum w={200}>1,000</TdNum>
          <TdCell w={250}>
            <Rate value={100} />
          </TdCell>
          <TdNum w={200}>2025-06-20</TdNum>
          <Td>1 rating; effectively dormant</Td>
        </Tr>
        <Tr>
          <Td w={520} strong>
            Schedule Unpublish
          </Td>
          <TdNum w={200}>60</TdNum>
          <TdCell w={250}>
            <Rate value={100} />
          </TdCell>
          <TdNum w={200}>2025-04-24</TdNum>
          <Td>Negligible</Td>
        </Tr>
      </Table>
    </Stack>
  </Frame>
);

const P2Reviews: Page = () => (
  <Frame eyebrow="Product 2" title="All fifteen one-star reviews are the same complaint">
    <Stack gap={28}>
      <Lead>Not features, not UI, not price — it did not fire.</Lead>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
        <Quote text="I’ve lost 3 clients because of this" tag="1★" />
        <Quote text="Hasn’t worked properly in ages" tag="1★" />
        <Quote text="Simply does not work. Too bad." tag="1★" />
        <Quote text="Stopped working" tag="1★" />
        <Quote text="Doesn’t work with newer versions of WP/PHP" tag="1★" />
        <Quote text="Not working, buggy" tag="1★" />
      </div>
      <Body size={26}>
        WP-Cron only fires on page loads, so a low-traffic site misses its window and the post never
        unpublishes. Reliability is the entire axis of competition here — and it is a problem you
        close with engineering rather than marketing.
      </Body>
    </Stack>
  </Frame>
);

const P2Product: Page = () => (
  <Frame eyebrow="Product 2" title="The product is the reliability story">
    <Stack gap={26}>
      <List>
        <Bullet>A real queue table with row-level locking</Bullet>
        <Bullet>Retries with backoff</Bullet>
        <Bullet>Missed-window recovery that catches up rather than silently skipping</Bullet>
        <Bullet>A system-cron and WP-CLI path</Bullet>
        <Bullet>
          A visible ledger answering &ldquo;did this actually run?&rdquo; for every scheduled action
        </Bullet>
      </List>
      <Body size={26}>Plus the same audit trail engine as Product 1.</Body>
    </Stack>
  </Frame>
);

const P2Honest: Page = () => (
  <Frame eyebrow="Product 2" title="Read the evidence honestly">
    <Stack gap={30}>
      <Body size={28}>
        Some of those one-stars are legacy from when the plugin was genuinely abandoned — one cites
        WordPress 4.9.4, another says &ldquo;appears to be abandoned by the author.&rdquo;
        PublishPress has since taken it over and ships actively.{' '}
        <b style={{ color: 'var(--osd-text)' }}>The incumbent is stronger than the raw reviews
        suggest.</b>
      </Body>
      <Note tone="risk" heading="What survives that discount">
        90% is soft, the complaint theme is unambiguous, and a Pro tier already proves people pay in
        this category.
      </Note>
    </Stack>
  </Frame>
);

const P3Number: Page = () => (
  <div style={{ ...fill, padding: '88px 90px 68px', display: 'flex', flexDirection: 'column' }}>
    <Eyebrow>Product 3 &middot; the flagship</Eyebrow>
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
      Accessibility conformance, done honestly
    </h2>
    <div
      style={{
        flex: 1,
        minHeight: 0,
        marginTop: 40,
        display: 'flex',
        gap: 60,
        alignItems: 'center',
      }}
    >
      <div
        style={{
          fontFamily: 'var(--osd-font-display)',
          fontSize: 300,
          lineHeight: 0.84,
          fontWeight: 700,
          letterSpacing: '-0.05em',
          color: bad,
        }}
      >
        58%
      </div>
      <div style={{ fontSize: 30, lineHeight: 1.5, color: muted, maxWidth: 700 }}>
        The rating on Elementor&rsquo;s <b style={{ color: 'var(--osd-text)' }}>Web Accessibility</b>{' '}
        (formerly Ally), the market-leading WordPress accessibility plugin — across 162 ratings, on{' '}
        <b style={{ color: 'var(--osd-text)' }}>500,000 installs</b>.
      </div>
    </div>
    <Foot />
  </div>
);

const P3Context: Page = () => (
  <Frame eyebrow="Product 3" title="The worst rating-at-scale found anywhere in this exercise">
    <Stack gap={30}>
      <Lead>
        For comparison, the weakest thing flagged in the two foothold categories was 84%.
      </Lead>
      <Body>
        Half a million sites running a product their owners actively resent, in a category where
        demand is being driven upward by law.
      </Body>
    </Stack>
  </Frame>
);

const P3Reviews: Page = () => (
  <Frame eyebrow="Product 3" title="The complaints are substantive, and they cluster">
    <Stack gap={24}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14 }}>
        <Quote text="Unusable bloatware. Replaced on every site I manage" tag="1★" />
        <Quote text="Installs Elementor menu and links by stealth" tag="1★" />
        <Quote text="Get Elementor off my dashboard" tag="1★" />
        <Quote text="It was good, now Elementor bought it" tag="1★" />
        <Quote text="Took a perfectly fine plugin and ruined it." tag="1★" />
        <Quote text="GDPR Disaster" tag="1★" />
        <Quote text="Crashed my website" tag="1★" />
        <Quote text="Missing tables in the database" tag="1★" />
        <Quote text="Caching is causing massive problems" tag="2★" />
      </div>
      <Body size={25}>
        Acquisition bloat and vendor self-promotion, a compliance tool that breaks compliance,
        instability, and — from the informed reviewers —{' '}
        <i>
          &ldquo;Toolbar creates more accessibility problems than whole plugin solves.&rdquo;
        </i>{' '}
        The overlay itself makes things worse.
      </Body>
    </Stack>
  </Frame>
);

const P3Field: Page = () => (
  <Frame eyebrow="Product 3" title="The rest of the field is open">
    <Stack gap={22}>
      <Table>
        <Tr>
          <Th w={520}>Plugin</Th>
          <Th w={200} right>
            Installs
          </Th>
          <Th w={250}>Rating</Th>
          <Th w={200} right>
            Updated
          </Th>
          <Th>Model</Th>
        </Tr>
        <Tr>
          <Td w={520} strong>
            Web Accessibility{' '}
            <span style={{ fontFamily: mono, fontSize: 19, color: faint }}>pojo-accessibility</span>
          </Td>
          <TdNum w={200}>500,000</TdNum>
          <TdCell w={250}>
            <Rate value={58} tone="low" />
          </TdCell>
          <TdNum w={200}>2026-07-07</TdNum>
          <Td>Overlay + scanner, Elementor-owned</Td>
        </Tr>
        <Tr>
          <Td w={520} strong>
            UserWay
          </Td>
          <TdNum w={200}>80,000</TdNum>
          <TdCell w={250}>
            <Rate value={80} tone="mid" />
          </TdCell>
          <TdNum w={200}>2025-12-08</TdNum>
          <Td>Overlay. Stale</Td>
        </Tr>
        <Tr>
          <Td w={520} strong>
            WP Accessibility
          </Td>
          <TdNum w={200}>60,000</TdNum>
          <TdCell w={250}>
            <Rate value={96} />
          </TdCell>
          <TdNum w={200}>2026-08-11</TdNum>
          <Td>Enhancer. Narrow, respected</Td>
        </Tr>
        <Tr>
          <Td w={520} strong>
            Accessibility Checker{' '}
            <span style={{ fontFamily: mono, fontSize: 19, color: faint }}>Equalize Digital</span>
          </Td>
          <TdNum w={200}>10,000</TdNum>
          <TdCell w={250}>
            <Rate value={98} />
          </TdCell>
          <TdNum w={200}>2026-07-15</TdNum>
          <Td>
            Checker. <b style={{ color: 'var(--osd-text)' }}>The real competitor</b>
          </Td>
        </Tr>
      </Table>
      <Body size={25}>
        Equalize Digital, the one doing it the right way, has only 10,000 installs at 98%.
      </Body>
    </Stack>
  </Frame>
);

const P3WhyBusinessA: Page = () => (
  <Frame eyebrow="Product 3" title="The entire overlay model is collapsing">
    <Stack gap={24}>
      <List>
        <Bullet>
          The <b style={{ color: 'var(--osd-text)' }}>FTC fined accessiBe $1 million</b> — order
          finalized April 2025 — over deceptive claims that its AI widget could make any site
          WCAG-compliant.
        </Bullet>
        <Bullet>
          <b style={{ color: 'var(--osd-text)' }}>
            38.5% of businesses sued in 2025 already had an accessibility tool installed,
          </b>{' '}
          usually an overlay.
        </Bullet>
        <Bullet>
          <b style={{ color: 'var(--osd-text)' }}>
            25% of accessibility lawsuits targeted sites using overlays
          </b>{' '}
          — cited as a barrier, not a defense. Roughly 1,400 widget-equipped companies were sued
          anyway.
        </Bullet>
        <Bullet>
          The National Federation of the Blind and{' '}
          <b style={{ color: 'var(--osd-text)' }}>700+ experts</b> formally oppose overlays.
        </Bullet>
      </List>
    </Stack>
  </Frame>
);

const P3WhyBusinessB: Page = () => (
  <Frame eyebrow="Product 3" title="And demand is climbing, driven by law">
    <Stack gap={28}>
      <Cols gap={34}>
        <Card title="5,500+ suits expected in 2026">
          5,100+ in 2025, up 20% year on year — the highest on record.
        </Card>
        <Card title="$1.75 B → $3.2 B">
          Market size in 2026, growing to $3.2 B by 2034.
        </Card>
      </Cols>
      <Note tone="info" heading="The line that matters most">
        &ldquo;Subscription-based conformance <b>monitoring</b> has replaced periodic audits as the
        dominant delivery model&rdquo; — driven by ESG reporting and government tender requirements
        demanding <i>continuous proof</i> of compliance. That is a recurring-revenue product shape,
        and nobody occupies it in WordPress.
      </Note>
    </Stack>
  </Frame>
);

const P3Build: Page = () => (
  <Frame eyebrow="Product 3" title="Continuous conformance monitoring, explicitly not an overlay">
    <Stack gap={24}>
      <Keyed tag="Scan">
        Scheduled scans of every page and template against WCAG 2.2 AA, with per-issue severity and
        the exact offending element.
      </Keyed>
      <Keyed tag="Fix">
        Guided remediation <i>in the editor</i>, fixing the underlying markup rather than masking it.
        Surfaced where the content is authored, not in a separate audit screen.
      </Keyed>
      <Keyed tag="Prove">
        Dated, exportable evidence: scan history, remediation log, trend over time. What agencies
        hand clients and what tenders demand — the same audit-trail engine as Products 1 and 2.
      </Keyed>
      <Keyed tag="Fleet">
        Agency view: every client site, one dashboard, per-site compliance posture and per-client
        branded reports. Plus VPAT-style documentation backed by real scan data.
      </Keyed>
    </Stack>
  </Frame>
);

const P3NeverSell: Page = () => (
  <Frame eyebrow="Product 3" title="Never sell “compliance”">
    <Stack gap={30}>
      <Lead>
        Sell <i>find real issues, fix them at the source, prove the work.</i>
      </Lead>
      <Note tone="risk" heading="The $1 M accessiBe order is both the cautionary precedent and your best marketing asset">
        Automated testing catches only a minority of WCAG failures; a product that states that
        plainly, and reports what it <b>cannot</b> assess, is differentiated precisely because the
        incumbents will not.
      </Note>
    </Stack>
  </Frame>
);

const P3Arch: Page = () => (
  <Frame eyebrow="Product 3" title="Scanning architecture forces a decision">
    <Stack gap={26}>
      <Body size={26}>
        Real accessibility testing needs a <b style={{ color: 'var(--osd-text)' }}>rendered DOM</b> —
        computed contrast, focus order, ARIA state. This cannot be done properly from PHP alone.
      </Body>
      <Cols gap={34}>
        <Card title="v1 — in-admin scanner">
          Rule engine inside an authenticated preview, findings to a custom table. Scan-on-save plus
          a sitemap crawl.
          <br />
          <br />
          <b style={{ color: 'var(--osd-text)' }}>Why start here:</b> real computed styles, no
          infrastructure, no hosting cost, ships as a plain plugin. Weak for scheduled monitoring.
        </Card>
        <Card title="v2 — hosted scanning service" accented>
          Headless browser workers crawl on a schedule, store history, serve the fleet dashboard,
          authenticate via a site token.
          <br />
          <br />
          <b style={{ color: 'var(--osd-text)' }}>Why it is the business:</b> PHP-only competitors
          cannot match it and it justifies subscription pricing. Also real COGS and being on call.
        </Card>
      </Cols>
    </Stack>
  </Frame>
);

const P3Fingerprint: Page = () => (
  <Frame eyebrow="Product 3" title="Architect the rule engine to move server-side without a rewrite">
    <Stack gap={30}>
      <Lead>
        Fingerprint findings by <K>rule + selector path + normalized snippet</K> so the same issue
        can be tracked across scans.
      </Lead>
      <Body>
        That fingerprint is what produces trend lines and the evidence trail, and it is worth getting
        right on day one. Build v1 to validate — but assume the engine moves.
      </Body>
    </Stack>
  </Frame>
);

const P3License: Page = () => (
  <Frame eyebrow="Product 3" title="A licensing flag that shapes the architecture">
    <Stack gap={26}>
      <Body size={27}>
        axe-core, the obvious engine, is MPL-2.0 — but it ships Exhibit B, &ldquo;Incompatible With
        Secondary Licenses.&rdquo; Its own issue tracker notes the correct SPDX identifier is{' '}
        <K>MPL-2.0-no-copyleft-exception</K>, which means it cannot be relicensed under the GPL.
        Bundling it inside a GPL plugin distributed on wordpress.org is legally murky.
      </Body>
      <Note tone="risk" heading="Two clean paths">
        Run it <b>server-side in your hosted service</b>, where you are not distributing it to end
        users at all; or use an Apache-2.0 engine such as IBM Equal Access, or your own rules, for
        the bundled plugin. Get a lawyer&rsquo;s read before writing code either way — and note this
        pushes toward the hosted architecture for a second, entirely independent reason.
      </Note>
    </Stack>
  </Frame>
);

const P3RulesErrors: Page = () => (
  <Frame
    eyebrow="Product 3 &middot; WCAG rules for v1"
    title={
      <>
        Reported as errors <Pill tone="go">Error</Pill>
      </>
    }
  >
    <Cols gap={54}>
      <div>
        <Rule check="Missing or empty alt on non-decorative images" wcag="1.1.1" level="A" />
        <Rule check="Text contrast below 4.5:1 (3:1 large)" wcag="1.4.3" level="AA" />
        <Rule check="Form inputs without a programmatic label" wcag="1.3.1 / 4.1.2" level="A" />
        <Rule check="Links and buttons with no accessible name" wcag="2.4.4 / 4.1.2" level="A" />
        <Rule check="Missing or invalid lang on <html>" wcag="3.1.1" level="A" />
        <Rule check="Missing page title" wcag="2.4.2" level="A" />
      </div>
      <div>
        <Rule check="ARIA referencing missing IDs; invalid roles" wcag="4.1.2" level="A" />
        <Rule check="Non-text and focus-indicator contrast" wcag="1.4.11" level="AA" />
        <Rule check="Target size below 24×24" wcag="2.5.8" level="AA" />
        <Rule check="Focus obscured by sticky elements" wcag="2.4.11" level="AA" />
        <Rule check="Data tables without header association" wcag="1.3.1" level="A" />
        <Rule check="Autoplay and reduced-motion violations" wcag="2.2.2" level="A" />
      </div>
    </Cols>
  </Frame>
);

const P3RulesReview: Page = () => (
  <Frame eyebrow="Product 3 &middot; WCAG rules for v1" title="Needs review, and manual only">
    <Stack gap={26}>
      <Body size={26}>
        The split between errors and needs-review is itself a product feature — and a credibility
        move.
      </Body>
      <div>
        <div style={{ marginBottom: 16 }}>
          <Pill tone="hold">Review</Pill>
        </div>
        <Rule check="Heading order skips; no h1" wcag="1.3.1" level="A" />
        <Rule check="Alt text present but unhelpful (“image”, a filename)" wcag="1.1.1" level="A" />
        <Rule check="Ambiguous link text out of context" wcag="2.4.4" level="A" />
        <Rule check="DOM order versus visual order" wcag="1.3.2" level="A" />
        <Rule check="Video without a captions track" wcag="1.2.2" level="A" />
      </div>
      <div>
        <div style={{ marginBottom: 16 }}>
          <Pill tone="no">Manual</Pill>
        </div>
        <Rule check="Keyboard traps" wcag="2.1.2" level="A" />
      </div>
    </Stack>
  </Frame>
);

const P3Remediation: Page = () => (
  <Frame eyebrow="Product 3" title="Remediation work, in the order it earns its keep">
    <List>
      <Bullet>A bulk alt-text queue ordered by how many pages use each image</Bullet>
      <Bullet>
        Contrast failures reported with the nearest passing value from the site&rsquo;s own palette
      </Bullet>
      <Bullet>A heading outline with the skip highlighted</Bullet>
      <Bullet>Form fields pointed at by block</Bullet>
      <Bullet>A list of ambiguous link texts with their page context</Bullet>
    </List>
  </Frame>
);

const P3Anchors: Page = () => (
  <Frame eyebrow="Product 3 &middot; pricing" title="A wide, empty gap in the market">
    <Stack gap={22}>
      <Body size={26}>
        There is a wide gap between what WordPress plugins charge and what the overlay vendors
        charge.
      </Body>
      <Table>
        <Tr>
          <Th w={420}>Anchor</Th>
          <Th w={320} right>
            Price
          </Th>
          <Th>Note</Th>
        </Tr>
        <Tr>
          <Td w={420} strong>
            Equalize Digital
          </Td>
          <TdNum w={320}>from $190/yr</TdNum>
          <Td>Free tier; Small Business $600/yr for 5 licences with onboarding and office hours</Td>
        </Tr>
        <Tr>
          <Td w={420} strong>
            UserWay
          </Td>
          <TdNum w={320}>$49–199/mo</TdNum>
          <Td>Per site. Pro $490/yr, single site, 100k pageviews</Td>
        </Tr>
        <Tr>
          <Td w={420} strong>
            accessiBe
          </Td>
          <TdNum w={320}>$49–199/mo</TdNum>
          <Td>Per site, priced on traffic or page count</Td>
        </Tr>
        <Tr>
          <Td w={420} strong>
            AudioEye
          </Td>
          <TdNum w={320}>from $490/mo</TdNum>
          <Td>Typical annual contracts $24k–75k, sales-assisted with a services layer</Td>
        </Tr>
      </Table>
    </Stack>
  </Frame>
);

const P3Tiers: Page = () => (
  <Frame eyebrow="Product 3 &middot; pricing" title="Proposed tiers">
    <Stack gap={22}>
      <Table>
        <Tr>
          <Th w={420}>Tier</Th>
          <Th w={280} right>
            Price
          </Th>
          <Th>What it unlocks</Th>
        </Tr>
        <Tr>
          <Td w={420} strong compact>
            Free — wordpress.org
          </Td>
          <TdNum w={280} compact>
            —
          </TdNum>
          <Td compact>
            Unlimited in-admin scanning, complete findings, no page caps, statement generator. How
            you harvest the 500,000 unhappy installs.
          </Td>
        </Tr>
        <Tr>
          <Td w={420} strong compact>
            Pro
          </Td>
          <TdNum w={280} compact>
            $149/yr
          </TdNum>
          <Td compact>
            Per site. Scheduled hosted monitoring, scan history and trend, evidence export,
            remediation queue, editor integration.
          </Td>
        </Tr>
        <Tr>
          <Td w={420} strong compact>
            Agency
          </Td>
          <TdNum w={280} compact>
            $599/yr
          </TdNum>
          <Td compact>
            25 sites, then $19/site. Fleet dashboard, per-client branded evidence reports, WP-CLI and
            CI hooks. <b style={{ color: 'var(--osd-text)' }}>This is the real business.</b>
          </Td>
        </Tr>
        <Tr>
          <Td w={420} strong compact>
            Enterprise
          </Td>
          <TdNum w={280} compact>
            from $2,400/yr
          </TdNum>
          <Td compact>
            Authenticated scanning, custom rule profiles (Section 508, EN 301 549), SSO, SLA, VPAT
            support.
          </Td>
        </Tr>
      </Table>
      <Body size={25}>
        Above Equalize Digital&rsquo;s entry point and far below the overlay vendors, while being
        more credible than either. Agencies are the target: they already bill accessibility work,
        they need per-client proof, and legal exposure makes them willing to pay properly.
      </Body>
    </Stack>
  </Frame>
);

const P3Risks: Page = () => (
  <Frame eyebrow="Product 3" title="Risks worth naming">
    <List>
      <Bullet>
        <b style={{ color: 'var(--osd-text)' }}>Elementor&rsquo;s distribution.</b> 500,000 installs
        and bundled cross-promotion is a real moat even for a product people dislike.
      </Bullet>
      <Bullet>
        <b style={{ color: 'var(--osd-text)' }}>Support has legal anxiety attached.</b> Every ticket
        carries an implied liability question.
      </Bullet>
      <Bullet>
        <b style={{ color: 'var(--osd-text)' }}>Hosted infrastructure is real COGS</b> and puts you
        on call. This is a company, not a plugin.
      </Bullet>
      <Bullet>
        <b style={{ color: 'var(--osd-text)' }}>Your report could be read as a guarantee.</b> This is
        the accessiBe failure mode.
      </Bullet>
      <Bullet>
        <b style={{ color: 'var(--osd-text)' }}>Equalize Digital is the credible rival.</b> Beat them
        on monitoring, evidence and fleet — not on checking.
      </Bullet>
      <Bullet>
        <b style={{ color: 'var(--osd-text)' }}>The automation ceiling.</b> Automated tests cannot
        assess most WCAG criteria. Honesty is the strategy, but it is still a constraint.
      </Bullet>
    </List>
  </Frame>
);

const RejectedA: Page = () => (
  <Frame eyebrow="Rejected" title="What was measured and dropped">
    <Stack gap={22}>
      <Body size={25}>
        Dissatisfaction at scale is the signal. Accessibility was the only category where a leader
        with a large install base is rated 58% <i>while</i> regulation drives demand up and the
        dominant product model is being legally dismantled.
      </Body>
      <Table>
        <Tr>
          <Th w={330}>Category</Th>
          <Th w={230}>Verdict</Th>
          <Th>Reasoning</Th>
        </Tr>
        <Tr>
          <Td w={330} strong compact>
            Roles &amp; capabilities
            <br />
            <span style={{ fontFamily: mono, fontSize: 18, color: faint }}>was Product 3</span>
            <br />
            <span style={{ fontSize: 20, fontWeight: 400 }}>
              User Role Editor 700k/90% · Members 300k/98%
            </span>
          </Td>
          <TdCell w={230}>
            <Pill tone="no">Dropped</Pill>
          </TdCell>
          <Td compact>
            Saturated with free, maintained, well-liked plugins — and the proposed differentiator, an
            audit trail, is <b style={{ color: 'var(--osd-text)' }}>already free and excellent</b>{' '}
            via Simple History (300k installs, 98% across 485 ratings). The genuine gap is
            &ldquo;don&rsquo;t lock admins out,&rdquo; which means owning the exact liability that
            makes the category support-hell.
          </Td>
        </Tr>
        <Tr>
          <Td w={330} strong compact>
            Custom fields
            <br />
            <span style={{ fontSize: 20, fontWeight: 400 }}>ACF 2M/90% · Meta Box 500k/96%</span>
          </Td>
          <TdCell w={230}>
            <Pill tone="no">Dropped</Pill>
          </TdCell>
          <Td compact>
            ACF&rsquo;s soft 90% is <i>political</i>, not product — the one-stars are the
            Automattic/WP Engine slug takeover. Meta Box already owns the lightweight, no-lock-in
            wedge, alongside Pods at 96% and Secure Custom Fields at 96%. Four healthy products and
            the instability has resolved.
          </Td>
        </Tr>
        <Tr>
          <Td w={330} strong compact>
            Site search
            <br />
            <span style={{ fontSize: 20, fontWeight: 400 }}>Relevanssi 100k/96%</span>
          </Td>
          <TdCell w={230}>
            <Pill tone="hold">Fallback</Pill>
          </TdCell>
          <Td compact>
            Genuinely fragmented, and Relevanssi&rsquo;s own readme warns it can consume hundreds of
            megabytes of database space — a real architectural opening. But nothing above 100k
            installs for a problem <i>every</i> site has suggests weak willingness to pay.{' '}
            <b style={{ color: 'var(--osd-text)' }}>The best alternative if accessibility fails
            validation.</b>
          </Td>
        </Tr>
      </Table>
    </Stack>
  </Frame>
);

const RejectedB: Page = () => (
  <Frame eyebrow="Rejected" title="Passed on for maintenance burden, or no opening">
    <Table>
      <Tr>
        <Th w={330}>Category</Th>
        <Th w={230}>Verdict</Th>
        <Th>Reasoning</Th>
      </Tr>
      <Tr>
        <Td w={330} strong>
          LMS &amp; courses
          <br />
          <span style={{ fontSize: 20, fontWeight: 400 }}>
            Tutor 100k/88% · LearnPress 70k/86% · Sensei 10k/70%
          </span>
        </Td>
        <TdCell w={230}>
          <Pill tone="hold">Passed</Pill>
        </TdCell>
        <Td>
          Real money and real dissatisfaction, but deep payments coupling means maximum support
          burden.
        </Td>
      </Tr>
      <Tr>
        <Td w={330} strong>
          Booking
          <br />
          <span style={{ fontSize: 20, fontWeight: 400 }}>
            Amelia 90k/92% · Bookly 60k/88% · Events Manager 70k/84%
          </span>
        </Td>
        <TdCell w={230}>
          <Pill tone="hold">Passed</Pill>
        </TdCell>
        <Td>Same problem — payments, timezones, calendar sync APIs.</Td>
      </Tr>
      <Tr>
        <Td w={330} strong>
          Media &amp; DAM
          <br />
          <span style={{ fontSize: 20, fontWeight: 400 }}>FileBird 200k/94% · Folders 90k/100%</span>
        </Td>
        <TdCell w={230}>
          <Pill tone="no">Dropped</Pill>
        </TdCell>
        <Td>Fragmented, but everyone is well-rated. No dissatisfaction to exploit.</Td>
      </Tr>
      <Tr>
        <Td w={330} strong>
          Multilingual
          <br />
          <span style={{ fontSize: 20, fontWeight: 400 }}>
            GTranslate 900k/98% · TranslatePress 400k/94%
          </span>
        </Td>
        <TdCell w={230}>
          <Pill tone="no">Dropped</Pill>
        </TdCell>
        <Td>Enormous scope, deep core coupling, and the incumbents are liked.</Td>
      </Tr>
    </Table>
  </Frame>
);

const Leverage: Page = () => (
  <Frame eyebrow="Leverage" title="Build the foundation once">
    <Stack gap={26}>
      <Keyed tag="Shared">
        <b style={{ color: 'var(--osd-text)' }}>The audit and undo ledger.</b> Product 1 needs
        &ldquo;what did I delete and can I restore it,&rdquo; Product 2 needs &ldquo;did this action
        fire,&rdquo; Product 3 needs &ldquo;prove this issue was fixed on this date.&rdquo; One
        engine, three surfaces.
      </Keyed>
      <Keyed tag="Shared">
        Admin list tables with filtering and pagination, licensing and update-server integration,
        settings framework, multisite handling, uninstall and data removal.
      </Keyed>
      <Body size={26}>
        That plumbing is easily 40% of each plugin. Writing it once as a private package means
        Products 2 and 3 are mostly domain logic.
      </Body>
    </Stack>
  </Frame>
);

const ThroughLine: Page = () => (
  <Frame eyebrow="Leverage" title="All three categories fail the same way">
    <Stack gap={30}>
      <Lead>
        Cleanup tools destroy sites. Role editors lock people out. Scheduled actions silently never
        run. Overlays claim compliance they cannot deliver.
      </Lead>
      <Note tone="info" heading="The through-line">
        Nobody in any of them offers <i>see what happened, undo it, prove it</i> — which is a product
        identity, not just a feature list.
      </Note>
    </Stack>
  </Frame>
);

const Validate: Page = () => (
  <Frame eyebrow="Before committing" title="What still needs validating">
    <Stack gap={20}>
      <Body size={26}>Everything above is desk research. None of it has met a customer.</Body>
      <NumItem n="1" title="Interview ten agencies.">
        Do they bill accessibility work today, what do they hand clients as proof, and would they pay
        for an evidence trail? The single assumption the flagship rests on.
      </NumItem>
      <NumItem n="2" title="Confirm the 500,000 are actually churning.">
        A bad rating is not the same as an available market.
      </NumItem>
      <NumItem n="3" title="Get a legal read">
        on the axe-core Exhibit B question and on report-disclaimer language.
      </NumItem>
      <NumItem n="4" title="Scan twenty real sites">
        with a prototype rule set and measure the false-positive rate. Products 1 and 3 both live or
        die on this number.
      </NumItem>
      <NumItem n="5" title="Check Product 2’s incumbent properly.">
        Install PublishPress Future and try to make it miss a window.
      </NumItem>
    </Stack>
  </Frame>
);

const Closing: Page = () => (
  <Frame eyebrow="Method" title="If runway matters more than distribution, invert 1 and 2">
    <Stack gap={30}>
      <Body size={27}>
        Install counts, ratings and update dates queried live from the wordpress.org plugin API on 20
        August 2026; review quotations scraped from public 1– and 2-star review listings. Install
        counts are the directory&rsquo;s own order-of-magnitude buckets, not exact figures.
      </Body>
      <Body size={25}>
        Sources: WP 7.0 Field Guide · FTC v. accessiBe (Hudson Cook) · overlay lawsuit data
        (accessibility.works) · ADA lawsuit tracker (ecomback) · digital accessibility market
        (Straits Research) · remediation platform market (Dataintelo) · Equalize Digital pricing ·
        overlay vendor pricing (a11yscope) · axe-core SPDX issue #4695 · Freemius conversion
        benchmarks.
      </Body>
    </Stack>
  </Frame>
);

export const meta: SlideMeta = {
  title: 'Foothold to Flagship — product plan',
  createdAt: '2026-08-21T15:04:46.898Z',
};

export default [
  Cover,
  FilterTable,
  Signature,
  Sequence,
  OneLine,
  P1Market,
  P1Reviews,
  P1Wedge,
  P1RulesA,
  P1RulesB,
  P1Traps,
  P1Scope,
  P2Market,
  P2Reviews,
  P2Product,
  P2Honest,
  P3Number,
  P3Context,
  P3Reviews,
  P3Field,
  P3WhyBusinessA,
  P3WhyBusinessB,
  P3Build,
  P3NeverSell,
  P3Arch,
  P3Fingerprint,
  P3License,
  P3RulesErrors,
  P3RulesReview,
  P3Remediation,
  P3Anchors,
  P3Tiers,
  P3Risks,
  RejectedA,
  RejectedB,
  Leverage,
  ThroughLine,
  Validate,
  Closing,
] satisfies Page[];
