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
      <span>ATTIC V1 &middot; BUILD SPECIFICATION</span>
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

const Chip = ({ tone, children }: { tone: 'go' | 'hold' | 'no' | 'neu'; children: ReactNode }) => {
  const map = {
    go: { bg: goodSoft, fg: good },
    hold: { bg: warnSoft, fg: warn },
    no: { bg: badSoft, fg: bad },
    neu: { bg: surface2, fg: muted },
  }[tone];
  return (
    <span
      style={{
        display: 'inline-flex',
        fontFamily: mono,
        fontSize: 20,
        fontWeight: 600,
        letterSpacing: '0.09em',
        textTransform: 'uppercase',
        padding: '6px 14px',
        borderRadius: 6,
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
  <p style={{ fontSize: size, lineHeight: 1.55, color: muted, margin: 0, maxWidth: 1500 }}>
    {children}
  </p>
);

const Lead = ({ children }: { children: ReactNode }) => (
  <p style={{ fontSize: 34, lineHeight: 1.45, color: 'var(--osd-text)', margin: 0, maxWidth: 1480 }}>
    {children}
  </p>
);

const Card = ({ title, children }: { title: ReactNode; children: ReactNode }) => (
  <div
    style={{
      background: surface,
      border: `1px solid ${line}`,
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

const TableName = ({ children }: { children: ReactNode }) => (
  <div
    style={{
      fontFamily: mono,
      fontSize: 24,
      fontWeight: 700,
      color: 'var(--osd-accent)',
      marginBottom: 8,
    }}
  >
    {children}
  </div>
);

const Field = ({ names, desc }: { names: string; desc?: string }) => (
  <div style={{ display: 'flex', gap: 20, alignItems: 'baseline', fontSize: 22, lineHeight: 1.5 }}>
    <span style={{ fontFamily: mono, color: 'var(--osd-text)' }}>{names}</span>
    {desc ? <span style={{ fontFamily: mono, color: faint }}>{desc}</span> : null}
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

const Th = ({ children, w }: { children: ReactNode; w?: number }) => (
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
}: {
  children: ReactNode;
  w?: number;
  strong?: boolean;
}) => (
  <div
    style={{
      fontSize: 24,
      lineHeight: 1.4,
      color: strong ? 'var(--osd-text)' : muted,
      fontWeight: strong ? 600 : 400,
      padding: '18px 22px',
      width: w,
      flex: w ? undefined : 1,
      borderBottom: `1px solid ${line}`,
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

const Check = ({ children }: { children: ReactNode }) => (
  <div style={{ display: 'flex', gap: 18, alignItems: 'flex-start' }}>
    <div
      style={{
        width: 18,
        height: 18,
        border: `2px solid ${line2}`,
        borderRadius: 4,
        marginTop: 9,
        flexShrink: 0,
      }}
    />
    <div style={{ fontSize: 26, lineHeight: 1.45, color: muted }}>{children}</div>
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

const RuleNum = ({ children }: { children: ReactNode }) => (
  <span
    style={{
      fontFamily: mono,
      fontSize: 21,
      fontWeight: 700,
      letterSpacing: '0.08em',
      color: 'var(--osd-accent)',
      background: accentSoft,
      borderRadius: 100,
      padding: '8px 18px',
      marginRight: 20,
      verticalAlign: 'middle',
    }}
  >
    {children}
  </span>
);

const Rate = ({ value, tone = 'go' }: { value: number; tone?: 'go' | 'mid' | 'low' }) => {
  const fg = tone === 'go' ? good : tone === 'mid' ? warn : bad;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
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

const TdNum = ({ children, w }: { children: ReactNode; w?: number }) => (
  <div
    style={{
      fontFamily: mono,
      fontSize: 23,
      lineHeight: 1.4,
      color: 'var(--osd-text)',
      padding: '18px 22px',
      width: w,
      flex: w ? undefined : 1,
      textAlign: 'right',
      borderBottom: `1px solid ${line}`,
    }}
  >
    {children}
  </div>
);

const TdRate = ({ children, w }: { children: ReactNode; w?: number }) => (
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

const Quote = ({ text, tag }: { text: string; tag: string }) => (
  <div
    style={{
      background: surface,
      border: `1px solid ${line}`,
      borderLeft: `3px solid ${bad}`,
      borderRadius: '0 8px 8px 0',
      padding: '16px 22px',
    }}
  >
    <div style={{ fontSize: 25, fontStyle: 'italic', color: muted, lineHeight: 1.35 }}>{text}</div>
    <div
      style={{
        fontFamily: mono,
        fontSize: 18,
        letterSpacing: '0.09em',
        textTransform: 'uppercase',
        color: faint,
        marginTop: 10,
      }}
    >
      {tag}
    </div>
  </div>
);

const Wedge = ({ tag, title, children }: { tag: string; title: string; children: ReactNode }) => (
  <div style={{ display: 'flex', gap: 26, alignItems: 'flex-start' }}>
    <span
      style={{
        fontFamily: mono,
        fontSize: 21,
        fontWeight: 700,
        letterSpacing: '0.06em',
        color: 'var(--osd-accent)',
        background: accentSoft,
        borderRadius: 4,
        padding: '8px 16px',
        marginTop: 6,
        whiteSpace: 'nowrap',
        minWidth: 130,
        textAlign: 'center',
      }}
    >
      {tag}
    </span>
    <div>
      <div style={{ fontSize: 30, fontWeight: 650, marginBottom: 10 }}>{title}</div>
      <div style={{ fontSize: 27, lineHeight: 1.5, color: muted }}>{children}</div>
    </div>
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
    <Eyebrow>Product one &middot; build specification</Eyebrow>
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
      Attic v1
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
      A read-only WordPress database audit that quarantines instead of deleting, and searches your
      code before it calls anything orphaned. Free on wordpress.org, timeboxed to four weeks.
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
        <b style={{ color: muted }}>Working name</b>&nbsp;&nbsp;Attic — provisional, check slug
      </span>
      <span>
        <b style={{ color: muted }}>Targets</b>&nbsp;&nbsp;WP 6.5–7.1, PHP 8.1–8.4
      </span>
      <span>
        <b style={{ color: muted }}>Licence</b>&nbsp;&nbsp;GPLv3+
      </span>
    </div>
  </div>
);

const Sequence: Page = () => (
  <Frame eyebrow="Where this sits" title="Product one of three, and the only free one">
    <Stack gap={30}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 26 }}>
        <Card title="1 · Orphaned data auditor">
          <b style={{ color: 'var(--osd-accent)' }}>Attic — free.</b> Safe, reversible database
          cleanup. Its job is an install base and an email list, not revenue. Timeboxed.
        </Card>
        <Card title="2 · Scheduled content ops">
          First paid product. Content expiry and scheduled changes that actually fire. Thin field,
          weak incumbent, proven willingness to pay.
        </Card>
        <Card title="3 · Accessibility conformance">
          The flagship. Continuous WCAG monitoring with an evidence trail. A 500,000-install market
          leader rated 58%, and a regulatory tailwind.
        </Card>
      </div>
      <Body size={27}>
        Three separate listings, three licence keys, three products you could sell or sunset
        independently. What they share is invisible to users: one internal code library, one vendor
        brand, one email list. All three have the same buyer — agencies and people who maintain
        sites for other people.
      </Body>
    </Stack>
  </Frame>
);

const Market: Page = () => (
  <Frame eyebrow="Product 1 &middot; the category" title="Detection is already commoditized">
    <Stack gap={24}>
      <Body size={26}>
        Advanced Database Cleaner&rsquo;s premium tier already finds orphaned options, tables, post
        meta, user meta, transients and cron jobs, and it is well-maintained. Building another
        detector is pointless.
      </Body>
      <Table>
        <Tr>
          <Th w={480}>Plugin</Th>
          <Th w={200}>Installs</Th>
          <Th w={260}>Rating</Th>
          <Th w={200}>Updated</Th>
          <Th>Read</Th>
        </Tr>
        <Tr>
          <Td w={480} strong>
            WP-Optimize
          </Td>
          <TdNum w={200}>1,000,000</TdNum>
          <TdRate w={260}>
            <Rate value={96} />
          </TdRate>
          <TdNum w={200}>2026-08-13</TdNum>
          <Td>Cleanup is a side feature of a cache suite</Td>
        </Tr>
        <Tr>
          <Td w={480} strong>
            Advanced Database Cleaner
          </Td>
          <TdNum w={200}>100,000</TdNum>
          <TdRate w={260}>
            <Rate value={98} />
          </TdRate>
          <TdNum w={200}>2026-07-13</TdNum>
          <Td>
            <b style={{ color: 'var(--osd-text)' }}>The incumbent.</b> Freemium, actively shipped
          </Td>
        </Tr>
        <Tr>
          <Td w={480} strong>
            WP-Sweep
          </Td>
          <TdNum w={200}>100,000</TdNum>
          <TdRate w={260}>
            <Rate value={94} />
          </TdRate>
          <TdNum w={200}>2026-08-10</TdNum>
          <Td>Free, no paid tier</Td>
        </Tr>
        <Tr>
          <Td w={480} strong>
            Plugins Garbage Collector
          </Td>
          <TdNum w={200}>10,000</TdNum>
          <TdRate w={260}>
            <Rate value={88} tone="mid" />
          </TdRate>
          <TdNum w={200}>2026-08-12</TdNum>
          <Td>Orphaned tables only; dated</Td>
        </Tr>
        <Tr>
          <Td w={480} strong>
            AAA Option Optimizer
          </Td>
          <TdNum w={200}>9,000</TdNum>
          <TdRate w={260}>
            <Rate value={92} />
          </TdRate>
          <TdNum w={200}>2026-03-11</TdNum>
          <Td>Runtime autoload tracking — the smart approach</Td>
        </Tr>
      </Table>
    </Stack>
  </Frame>
);

const Reviews: Page = () => (
  <Frame eyebrow="Product 1 &middot; the category" title="What the reviews expose">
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
        And WP-Sweep ships a <b style={{ color: 'var(--osd-text)' }}>Known incompatibilities</b>{' '}
        section in its own readme — plugins whose data it misreads as orphaned. The category has a
        documented, unsolved false-positive problem that everyone pushes back onto the user via
        filters. Nothing in this space offers undo above 1,000 installs.
      </Body>
    </Stack>
  </Frame>
);

const TheWedge: Page = () => (
  <Frame eyebrow="Product 1 &middot; the bet" title="Not “find orphaned data.” Cleanup you can trust and reverse.">
    <Stack gap={32}>
      <Wedge tag="Undo" title="Quarantine, never delete">
        Affected rows move to your own table as JSON with a batch ID and timestamp. &ldquo;Restore
        this batch&rdquo; re-inserts them. Auto-purge after 30 days. This answers every &ldquo;it
        killed my site&rdquo; review directly.
      </Wedge>
      <Wedge tag="Proof" title="Search the code before flagging">
        Grep <K>wp-content</K> — plugins, themes, mu-plugins, child themes, snippet plugins — for
        the option name or meta key. If code references it, it is not orphaned. This is the cause of
        the false positives that everyone else documents as a limitation.
      </Wedge>
      <Body size={26}>Two features carry the product, and neither exists in the market.</Body>
    </Stack>
  </Frame>
);

const Foundation: Page = () => (
  <Frame eyebrow="Leverage" title="Build the foundation once">
    <Stack gap={28}>
      <Body size={28}>
        Product 1 needs &ldquo;what did I delete and can I restore it,&rdquo; Product 2 needs
        &ldquo;did this action fire,&rdquo; Product 3 needs &ldquo;prove this issue was fixed on this
        date.&rdquo; <b style={{ color: 'var(--osd-text)' }}>One engine, three surfaces.</b> Plus
        admin list tables, licensing, settings, multisite handling, uninstall — easily 40% of each
        plugin.
      </Body>
      <Note tone="info" heading="The through-line">
        All three categories fail the same way. Cleanup tools destroy sites. Scheduled actions
        silently never run. Overlays claim compliance they cannot deliver. Nobody in any of them
        offers <i>see what happened, undo it, prove it</i> — which is a product identity, not just a
        feature list.
      </Note>
    </Stack>
  </Frame>
);

const Shape: Page = () => (
  <Frame eyebrow="The product in four claims" title="What Attic is, and what it refuses to be">
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 34 }}>
      <Card title="Read-only by default">
        A scan reports. Nothing changes until a person takes an explicit, separate, confirmed
        action.
      </Card>
      <Card title="Quarantine, never delete">
        Options and cron entries are copied to quarantine before removal. Tables are renamed, never
        dropped.
      </Card>
      <Card title="Search the code first">
        Nothing is called orphaned until <K>wp-content</K> has been searched for it. This is the
        differentiator.
      </Card>
      <Card title="Genuinely free, four weeks">
        Full scanning, no row caps, no crippling. The return is the install base and the email
        list, not revenue.
      </Card>
    </div>
  </Frame>
);

const AcceptanceTest: Page = () => (
  <Frame eyebrow="Before any code" title="The one test that defines this product">
    <Stack gap={32}>
      <Lead>
        Install the 25 most popular plugins. Activate all of them. Run a full scan.{' '}
        <b>Assert zero high-confidence findings.</b> Then deactivate twelve of them without
        deleting, re-run, and assert <i>still</i> zero high-confidence findings.
      </Lead>
      <Body>
        Everything else in this document is in service of passing that test. The incumbent has a 98%
        rating and 100,000 installs; it is not beaten on detection breadth, it is beaten on never
        being the reason someone&rsquo;s site broke. If a release cannot pass this test, it does not
        ship.
      </Body>
    </Stack>
  </Frame>
);

const NonNegotiables: Page = () => (
  <Frame eyebrow="Before any code" title="Non-negotiables">
    <Note tone="stop" heading="Four rules that outrank every feature">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div>
          <b>v1 never deletes anything.</b> Options and cron entries are copied to quarantine before
          removal. Tables are renamed, never dropped.
        </div>
        <div>
          <b>A deactivated plugin is not a deleted plugin.</b> Its data is never flagged as
          orphaned.
        </div>
        <div>
          <b>Nothing is called orphaned until the codebase has been searched for it.</b>
        </div>
        <div>
          <b>Report-only by default.</b> Every action is an explicit, separate, confirmed step.
        </div>
      </div>
    </Note>
  </Frame>
);

const LayoutA: Page = () => (
  <Frame eyebrow="Layout" title="File structure — root and scan engine">
    <Stack gap={26}>
      <CodeBlock>
        <CodeLine code="attic/" />
        <CodeLine code="  attic.php" note="plugin header, PHP/WP version guard, bootstrap" />
        <CodeLine code="  uninstall.php" note={'drops own tables unless "keep data" is set'} />
        <CodeLine code="  composer.json" />
        <CodeLine code="  data/prefix-map.json" note="the curated attribution map" />
        <CodeLine code="  readme.txt" />
        <CodeLine code="  src/Plugin.php" />
        <CodeLine code="  src/Support/{Schema,Db,Log,Caps,Settings}.php" />
        <CodeLine code="  src/Scan/" />
        <CodeLine code="    Scanner.php" note="state machine, budget-aware tick()" />
        <CodeLine code="    Cursor.php" note="persisted per-rule keyset position" />
        <CodeLine code="    Finding.php" />
        <CodeLine code="    Rules/Rule.php" note="interface: id(), batch(Cursor): Finding[]" />
        <CodeLine code="    Rules/AutoloadBloat.php" />
        <CodeLine code="    Rules/GhostCron.php" />
        <CodeLine code="    Rules/OrphanTables.php" />
        <CodeLine code="    Rules/StrandedTransients.php" />
        <CodeLine code="    Rules/DeletedPluginData.php" />
      </CodeBlock>
      <Body size={26}>
        Composer with PSR-4, and the shared library as a path repository so Products 2 and 3 can
        consume it later. Ship <K>vendor/</K> in the release build.
      </Body>
    </Stack>
  </Frame>
);

const LayoutB: Page = () => (
  <Frame eyebrow="Layout" title="File structure — inventory, reference, quarantine, admin">
    <CodeBlock>
      <CodeLine code="  src/Inventory/" />
      <CodeLine code="    Installed.php" note="plugins, mu-plugins, themes, network state" />
      <CodeLine code="    Attributor.php" note="longest-prefix-wins lookup" />
      <CodeLine code="    PrefixMap.php" />
      <CodeLine code="  src/Reference/" />
      <CodeLine code="    Indexer.php" note="one pass over wp-content, needle set" />
      <CodeLine code="    Index.php" note="cached, keyed on file list + mtimes" />
      <CodeLine code="  src/Quarantine/" />
      <CodeLine code="    Quarantine.php" note="store(), restore(), purge()" />
      <CodeLine code="    Batch.php" />
      <CodeLine code="  src/Usage/" />
      <CodeLine code="    AutoloadTracker.php" note="runtime option-read accumulation" />
      <CodeLine code="  src/Admin/" />
      <CodeLine code="    Menu.php  ScanPage.php  FindingsTable.php" />
      <CodeLine code="    QuarantinePage.php  SettingsPage.php" />
      <CodeLine code="  assets/{admin.js,admin.css}" />
      <CodeLine code="  languages/" />
    </CodeBlock>
  </Frame>
);

const SchemaA: Page = () => (
  <Frame eyebrow="Storage" title="Schema — scans and findings">
    <Stack gap={26}>
      <Body size={26}>
        Four tables via <K>dbDelta</K>, versioned behind an <K>attic_db_version</K> option. All
        prefixed <K>{'{$wpdb->prefix}attic_'}</K>.
      </Body>
      <CodeBlock>
        <TableName>attic_scans</TableName>
        <Field names="id, started_at, finished_at, status" desc="(running|done|aborted)" />
        <Field names="ruleset_version, wp_version, stats" desc="(json: counts, total autoload bytes)" />
      </CodeBlock>
      <CodeBlock>
        <TableName>attic_findings</TableName>
        <Field names="id, scan_id, rule, target_type" desc="(option|table|cron|transient)" />
        <Field names="target_key, size_bytes, confidence" desc="(high|review|info)" />
        <Field names="attributed_slug, attributed_state" desc="(active|inactive|absent|unknown)" />
        <Field names="code_refs, prefix_refs" desc="(smallint: literal hits / weak hits)" />
        <Field names="evidence" desc="(json)" />
        <Field names="state" desc="(open|ignored|quarantined|restored)" />
        <Field names="fingerprint" desc="(sha1 of rule|type|key — UNIQUE with scan_id)" />
        <Field names="first_seen_scan, last_seen_scan" />
      </CodeBlock>
    </Stack>
  </Frame>
);

const SchemaB: Page = () => (
  <Frame eyebrow="Storage" title="Schema — quarantine and usage">
    <Stack gap={26}>
      <CodeBlock>
        <TableName>attic_quarantine_batches</TableName>
        <Field names="id, created_at, created_by, note" />
        <Field names="item_count, restored_at, purge_after" />
      </CodeBlock>
      <CodeBlock>
        <TableName>attic_quarantine</TableName>
        <Field names="id, batch_id, target_type, target_key" />
        <Field names="payload" desc="(longtext json: full original row/rows)" />
        <Field names="restore_hint" desc="(json: autoload value, cron schedule args, renamed-to)" />
        <Field names="restored_at" />
      </CodeBlock>
      <CodeBlock>
        <TableName>attic_usage &nbsp;— runtime autoload tracking</TableName>
        <Field names="option_name" desc="(PK)" />
        <Field names="last_seen_at, seen_count" />
      </CodeBlock>
    </Stack>
  </Frame>
);

const SchemaNotes: Page = () => (
  <Frame eyebrow="Storage" title="Two things to get right on day one">
    <Stack gap={34}>
      <Body>
        The <b style={{ color: 'var(--osd-text)' }}>fingerprint</b> is what lets you say &ldquo;this
        finding was here last month too&rdquo; and, later, drives trend lines in the paid products.
        Get it in on day one even though v1 does not display it — retrofitting stable identity onto
        historical rows is not possible.
      </Body>
      <Note tone="risk" heading="Do not autoload your own options">
        A plugin that audits autoload bloat and then autoloads its own settings is the review a
        competitor will screenshot. Every option this plugin writes uses <K>autoload: false</K>{' '}
        explicitly.
      </Note>
    </Stack>
  </Frame>
);

const ScanIntro: Page = () => (
  <Frame eyebrow="Engine" title="The scan loop is the riskiest part. Build it first.">
    <Stack gap={30}>
      <Lead>
        Scan a <K>wp_options</K> table with a quarter of a million rows on shared hosting without
        timing out. If that does not work, nothing else matters.
      </Lead>
      <Body>
        A scan is a state machine with a persisted cursor, driven by authenticated admin AJAX with a
        progress bar. <b style={{ color: 'var(--osd-text)' }}>Not</b> WP-Cron: this is a tool a
        person runs deliberately, and cron unreliability is the exact thing Product 2 sells against.
      </Body>
    </Stack>
  </Frame>
);

const TickContract: Page = () => (
  <Frame eyebrow="Engine" title={<>The <K>tick()</K> contract — one AJAX request</>}>
    <Pre>{`budget = min( 5s wall clock,
              80% of max_execution_time,
              64MB memory delta )

while budget remains and rules remain:
    rule     = next incomplete rule
    cursor   = load( scan_id, rule )
    findings = rule->batch( cursor, limit: 500 )
    persist findings + cursor

return { progress, phase_label, findings_so_far, done }`}</Pre>
  </Frame>
);

const Keyset: Page = () => (
  <Frame eyebrow="Engine" title="Keyset pagination, never OFFSET">
    <Stack gap={26}>
      <Body size={28}>
        On a large options table <K>LIMIT 500 OFFSET 200000</K> degrades badly; ordering on the
        primary key and carrying the last id does not.
      </Body>
      <Pre>{`SELECT option_id, option_name, LENGTH(option_value) AS sz
FROM {$wpdb->options}
WHERE autoload IN ('yes','on','auto','auto-on')
  AND option_id > %d
ORDER BY option_id ASC
LIMIT %d`}</Pre>
      <Body size={26}>
        Every direct query needs a <K>phpcs:ignore WordPress.DB.DirectDatabaseQuery</K> with a real
        justification in the comment. Reviewers read these, and unexplained direct SQL is the most
        common cause of a rejected submission in this plugin category.
      </Body>
    </Stack>
  </Frame>
);

const AutoloadFacts: Page = () => (
  <Frame eyebrow="Engine" title="Autoload values changed, and core already handles the giants">
    <Stack gap={28}>
      <Body size={28}>
        WordPress 6.6 extended the <K>autoload</K> column from <K>yes</K>/<K>no</K> to also accept{' '}
        <K>on</K>, <K>off</K>, <K>auto</K>, <K>auto-on</K> and <K>auto-off</K>; the legacy values
        remain valid, so both must be matched.
      </Body>
      <Cols gap={34}>
        <Card title="150,000 bytes">
          Core&rsquo;s own heuristic — a value serialising above this is stored <K>auto-off</K>{' '}
          automatically.
        </Card>
        <Card title="800 KB">
          Site Health flags a <b style={{ color: bad }}>critical</b> issue when total autoloaded
          size passes this line.
        </Card>
      </Cols>
      <Note tone="info" heading="What that means for your thresholds">
        The multi-hundred-kilobyte monsters are already handled by core, so the value you add is in
        the aggregate figure and in the long tail of 10–100 KB options nobody reads. Align the
        headline warning with Site Health&rsquo;s 800 KB so your report agrees with the one users
        already see.
      </Note>
    </Stack>
  </Frame>
);

const RulesOverview: Page = () => (
  <Frame eyebrow="Detection" title="Five rules">
    <Table>
      <Tr>
        <Th w={130}>Rule</Th>
        <Th w={520}>Target</Th>
        <Th>High confidence only when</Th>
      </Tr>
      <Tr>
        <Td w={130} strong>
          01
        </Td>
        <Td w={520} strong>
          Autoloaded option bloat
        </Td>
        <Td>Size-flagged and unread and no literal code reference</Td>
      </Tr>
      <Tr>
        <Td w={130} strong>
          02
        </Td>
        <Td w={520} strong>
          Ghost cron events
        </Td>
        <Td>The hook&rsquo;s prefix attributes to a plugin absent from disk entirely</Td>
      </Tr>
      <Tr>
        <Td w={130} strong>
          03
        </Td>
        <Td w={520} strong>
          Orphaned tables
        </Td>
        <Td>Owning plugin absent from disk and no code references the suffix</Td>
      </Tr>
      <Tr>
        <Td w={130} strong>
          04
        </Td>
        <Td w={520} strong>
          Stranded transients
        </Td>
        <Td>Timeout has passed — the lowest-risk rule in the set</Td>
      </Tr>
      <Tr>
        <Td w={130} strong>
          05
        </Td>
        <Td w={520} strong>
          Leftovers from deleted plugins
        </Td>
        <Td>The owning plugin appears in none of the installed-plugin sources</Td>
      </Tr>
    </Table>
  </Frame>
);

const Rule1: Page = () => (
  <Frame
    eyebrow="Detection"
    title={
      <>
        <RuleNum>Rule 1</RuleNum>Autoloaded option bloat
      </>
    }
  >
    <Stack gap={26}>
      <Body size={28}>
        Highest value, because these load on <i>every</i> request. Two independent signals combine
        into confidence.
      </Body>
      <Cols gap={34}>
        <Card title="Size">
          Flag options above a configurable floor (default 10 KB), plus always report the aggregate
          against the 800 KB line.
        </Card>
        <Card title="Runtime usage">
          <K>AutoloadTracker</K> records which autoloaded options are actually read. Unread across
          7+ days and 200+ tracked requests is a strong candidate.
        </Card>
      </Cols>
      <Note tone="info" heading="Remediation is not deletion">
        Flip autoload off with <K>wp_set_option_autoload()</K> (WP 6.4+, and it keeps the object
        cache consistent for you). The data stays, the request stops paying for it, and undo is a
        single call back. The safest useful action in the whole plugin — lead with it.
      </Note>
    </Stack>
  </Frame>
);

const Rule1Detail: Page = () => (
  <Frame eyebrow="Detection &middot; Rule 1" title="Tracking reads without writing on every read">
    <Stack gap={30}>
      <Body size={28}>
        Accumulate in memory during the request, then a single batched upsert on <K>shutdown</K> —
        never a write per <K>get_option</K> call.
      </Body>
      <div style={{ display: 'flex', gap: 22, alignItems: 'center' }}>
        <Chip tone="go">High</Chip>
        <Body size={26}>only when size-flagged and unread and no literal code reference</Body>
      </div>
      <div style={{ display: 'flex', gap: 22, alignItems: 'center' }}>
        <Chip tone="hold">Review</Chip>
        <Body size={26}>everything else</Body>
      </div>
    </Stack>
  </Frame>
);

const Rule2: Page = () => (
  <Frame
    eyebrow="Detection"
    title={
      <>
        <RuleNum>Rule 2</RuleNum>Ghost cron events
      </>
    }
  >
    <Stack gap={26}>
      <Body size={28}>
        Scheduled hooks with no registered callback. They fire forever and do nothing. Read{' '}
        <K>_get_cron_array()</K> and test <K>has_action( $hook )</K>.
      </Body>
      <Note tone="risk" heading="The timing trap">
        Callbacks register on <K>plugins_loaded</K>, <K>init</K> and later, and many register{' '}
        <i>conditionally</i> — frontend only, REST only, admin only. A <K>has_action()</K> check
        that runs too early, or in the wrong context, will report live hooks as ghosts. Run this
        rule no earlier than <K>admin_init</K>, and treat a bare negative as Review, never High.
        Promote to high confidence only when the hook&rsquo;s prefix attributes to a plugin that is{' '}
        <b>absent from disk entirely</b>.
      </Note>
      <Body size={26}>
        Remediation: record the full schedule — hook, timestamp, recurrence, args — into{' '}
        <K>restore_hint</K>, then <K>wp_unschedule_hook()</K>. Restore replays{' '}
        <K>wp_schedule_event()</K> from the hint.
      </Body>
    </Stack>
  </Frame>
);

const Rule3: Page = () => (
  <Frame
    eyebrow="Detection"
    title={
      <>
        <RuleNum>Rule 3</RuleNum>Orphaned tables
      </>
    }
  >
    <Stack gap={26}>
      <Body size={28}>
        Enumerate with <K>SHOW TABLE STATUS</K> to get names alongside{' '}
        <K>data_length + index_length</K>, so the report can lead with reclaimable megabytes.
        Subtract <K>{"$wpdb->tables('all')"}</K> and the multisite set, then attribute the remainder
        by prefix.
      </Body>
      <Note tone="info" heading="Rename is the perfect reversible operation">
        Quarantining a table as JSON is absurd — it could be gigabytes. Instead{' '}
        <K>RENAME TABLE wp_foo TO wp_attic_quarantined_foo</K>. Effectively instant regardless of
        size, the data is fully intact, restore is one more rename, and if the site breaks the fix
        is obvious. Actual <K>DROP</K> happens only at purge, only after 30 days, and only behind an
        explicit typed confirmation.
      </Note>
      <Body size={26}>
        A table you cannot attribute at all is <b style={{ color: warn }}>Review</b> —
        unattributable is not the same as unused.
      </Body>
    </Stack>
  </Frame>
);

const Rule4: Page = () => (
  <Frame
    eyebrow="Detection"
    title={
      <>
        <RuleNum>Rule 4</RuleNum>Stranded transients
      </>
    }
  >
    <Stack gap={24}>
      <Body size={28}>Lowest risk in the set, and a good place to build user trust early.</Body>
      <List>
        <Bullet>
          <K>_transient_timeout_*</K> rows whose value is in the past — both rows are safe to remove
        </Bullet>
        <Bullet>Timeout rows with no matching value row</Bullet>
        <Bullet>Value rows with no timeout — legitimate, but flag large ones</Bullet>
        <Bullet>
          Site transients: <K>_site_transient_*</K> in options, or <K>sitemeta</K> on multisite
        </Bullet>
      </List>
      <Note tone="risk" heading="Check for an external object cache first">
        When <K>wp_using_ext_object_cache()</K> is true, transients never touch the options table at
        all. Finding none is then the <i>correct</i> result, and the UI must say so rather than
        showing a clean bill of health that means nothing.
      </Note>
    </Stack>
  </Frame>
);

const Rule5: Page = () => (
  <Frame
    eyebrow="Detection"
    title={
      <>
        <RuleNum>Rule 5</RuleNum>Leftovers from deleted plugins
      </>
    }
  >
    <Stack gap={24}>
      <Body size={28}>
        The rule users actually want, and the one that most needs the safety machinery.{' '}
        <K>Inventory\Installed</K> builds the ground truth:
      </Body>
      <List>
        <Bullet>
          <K>get_plugins()</K> — everything on disk, active or not
        </Bullet>
        <Bullet>
          <K>get_option('active_plugins')</K> and <K>get_site_option('active_sitewide_plugins')</K>
        </Bullet>
        <Bullet>
          <K>get_mu_plugins()</K>, plus active theme and parent theme text domains
        </Bullet>
      </List>
      <Body size={26}>
        A prefix-matched option, table or cron hook is a candidate only when its owning plugin
        appears in <b style={{ color: 'var(--osd-text)' }}>none</b> of those. Anything belonging to
        an installed-but-inactive plugin goes to a separate, purely informational list with no
        action attached.
      </Body>
    </Stack>
  </Frame>
);

const Rule5Warning: Page = () => (
  <Frame eyebrow="Detection &middot; Rule 5" title="This is the review that kills you">
    <Note tone="stop" heading="Encode it as an assertion, not a comment">
      <div style={{ fontSize: 32, lineHeight: 1.5 }}>
        &ldquo;A plugin deactivated but not deleted&rdquo; is almost certainly the top cause of the
        incumbent&rsquo;s <i>Just killed my website!</i> reviews. Someone deactivates a plugin to
        troubleshoot, runs a cleaner, loses the data, reactivates, and everything is gone.
      </div>
    </Note>
  </Frame>
);

const RefIntro: Page = () => (
  <Frame eyebrow="The differentiator" title="Reference scanning">
    <Stack gap={30}>
      <Lead>Before anything is called orphaned, search the code for it.</Lead>
      <Body>
        This is what WP-Sweep documents as a known limitation and pushes onto users via filters —
        Elementor, WPML, Polylang, Revolution Slider and the rest of its incompatibility list are
        all just &ldquo;code we did not look at.&rdquo;
      </Body>
      <Note tone="info" heading="Build a reverse index, not one grep per finding">
        Collect the needle set from all candidate findings first, then stream every file once.
      </Note>
    </Stack>
  </Frame>
);

const RefIndex: Page = () => (
  <Frame eyebrow="The differentiator" title="The indexer, in one pass">
    <Pre>{`needles = option names + table suffixes + cron hooks
          from candidate findings
roots   = wp-content/{plugins,mu-plugins,themes} + wp-config.php
skip    = node_modules, .git, .svn, dist, build, *.min.js,
          files > 2MB, non-{php,js,json,inc} extensions

for each file (single pass):
    contents = read
    for each needle:
        if   str_contains(contents, needle)  ->  literal hit   [strong]
        elif str_contains(contents, prefix)  ->  prefix hit    [weak]

cache index keyed on sha1(sorted file paths + mtimes + sizes)`}</Pre>
  </Frame>
);

const RefSignals: Page = () => (
  <Frame eyebrow="The differentiator" title="Why the weak signal matters, and how to fail">
    <Stack gap={32}>
      <Body size={30}>
        Plenty of code builds names dynamically — <K>{"get_option( $this->prefix . '_settings' )"}</K>{' '}
        will never literal-match. A prefix hit is not proof of use, but it is enough to demote a
        finding out of high confidence, which is the whole job.
      </Body>
      <Note tone="risk" heading="Degrade honestly">
        If the filesystem is unreadable — restrictive permissions, unusual hosting — mark every
        finding <b>unverified</b> and say so in the UI. Silently skipping the check and reporting
        high confidence anyway is the failure mode that breaks sites.
      </Note>
    </Stack>
  </Frame>
);

const MapIntro: Page = () => (
  <Frame eyebrow="The moat" title="Attribution map">
    <Stack gap={26}>
      <Body size={28}>
        What turns <i>&ldquo;wpseo_taxonomy_meta — unknown, 2.1 MB&rdquo;</i> into{' '}
        <i>&ldquo;Yoast SEO, installed and active, keep.&rdquo;</i> Unglamorous, hard to copy, and
        it improves with every support ticket you answer.
      </Body>
      <Pre>{`{
  "version": "2026.08.1",
  "entries": [
    {
      "slug":     "wordpress-seo",
      "name":     "Yoast SEO",
      "options":  ["wpseo", "wpseo_"],
      "tables":   ["yoast_indexable", "yoast_migrations"],
      "cron":     ["wpseo_"],
      "volatile": false
    }
  ]
}`}</Pre>
    </Stack>
  </Frame>
);

const MapBuild: Page = () => (
  <Frame eyebrow="The moat" title="How the map gets built — and the volatile flag">
    <Stack gap={30}>
      <Body size={28}>
        Compile to a longest-prefix-wins lookup at runtime. Seed the list from the wordpress.org API
        — pull the top few hundred plugins by install count — then hand-verify each one&rsquo;s
        prefixes by reading its source. That is a genuine grind of a few days, and it is the part
        nobody will bother to replicate.
      </Body>
      <Note tone="risk" heading="volatile: true">
        Carries the known-false-positive knowledge: plugins whose data legitimately looks orphaned.
        Seed it from WP-Sweep&rsquo;s own published incompatibility list. Volatile entries are never
        promoted to high confidence, whatever the other signals say.
      </Note>
    </Stack>
  </Frame>
);

const QuarantineTable: Page = () => (
  <Frame eyebrow="Undo" title="Quarantine and restore, per target type">
    <Table>
      <Tr>
        <Th w={230}>Type</Th>
        <Th>Quarantine</Th>
        <Th>Restore</Th>
        <Th w={330}>Purge after 30d</Th>
      </Tr>
      <Tr>
        <Td w={230} strong>
          Option
        </Td>
        <Td>Full row to JSON incl. autoload value, then delete</Td>
        <Td>Re-insert; on name conflict skip and report</Td>
        <Td w={330}>Delete quarantine row</Td>
      </Tr>
      <Tr>
        <Td w={230} strong>
          Transient
        </Td>
        <Td>Value + timeout rows together</Td>
        <Td>Re-insert both</Td>
        <Td w={330}>Delete quarantine row</Td>
      </Tr>
      <Tr>
        <Td w={230} strong>
          Cron event
        </Td>
        <Td>Hook, timestamp, recurrence, args to restore_hint; wp_unschedule_hook()</Td>
        <Td>Replay wp_schedule_event()</Td>
        <Td w={330}>Delete quarantine row</Td>
      </Tr>
      <Tr>
        <Td w={230} strong>
          Table
        </Td>
        <Td>RENAME to wp_attic_quarantined_*</Td>
        <Td>RENAME back</Td>
        <Td w={330}>DROP — typed confirmation only</Td>
      </Tr>
    </Table>
  </Frame>
);

const QuarantineNotes: Page = () => (
  <Frame eyebrow="Undo" title="Batches, idempotence, and the bug you will never reproduce">
    <Stack gap={30}>
      <Body size={28}>
        Every action creates a batch with actor, timestamp, item count and an optional note, and the
        Quarantine screen restores a whole batch in one click. Restore must be idempotent — someone
        will double-click it.
      </Body>
      <Note tone="risk" heading="Cache invalidation is where this silently breaks">
        After any option write or delete: <K>wp_cache_delete( $name, 'options' )</K> <i>and</i>{' '}
        <K>wp_cache_delete( 'alloptions', 'options' )</K>. Miss the second and the site keeps
        serving a stale <K>alloptions</K> blob containing an option you just removed — the change
        appears to work, then reverses on the next cache miss. Prefer core&rsquo;s option functions
        wherever they reach the row precisely so this is handled for you.
      </Note>
    </Stack>
  </Frame>
);

const AdminUI: Page = () => (
  <Frame eyebrow="Surface" title="Admin UI">
    <Stack gap={30}>
      <Cols gap={34}>
        <Card title="Placement">
          Submenu under <b style={{ color: 'var(--osd-text)' }}>Tools</b>, not a top-level menu. A
          top-level icon for a diagnostic tool is exactly the &ldquo;get this off my
          dashboard&rdquo; complaint aimed at bloated competitors. Capability <K>manage_options</K>,
          filterable.
        </Card>
        <Card title="Screens">
          <b style={{ color: 'var(--osd-text)' }}>Scan</b> (run, progress, summary) &middot;{' '}
          <b style={{ color: 'var(--osd-text)' }}>Findings</b> (<K>WP_List_Table</K>, filter by
          rule, confidence, attribution, size) &middot;{' '}
          <b style={{ color: 'var(--osd-text)' }}>Quarantine</b> (batches, restore) &middot;{' '}
          <b style={{ color: 'var(--osd-text)' }}>Settings</b> (thresholds, protect list,
          keep-data-on-uninstall).
        </Card>
      </Cols>
      <Body size={26}>
        The headline on the Scan screen is total autoloaded size with a status chip against the 800
        KB line, because it is the one number that matches what Site Health already tells users.
      </Body>
    </Stack>
  </Frame>
);

const Evidence: Page = () => (
  <Frame eyebrow="Surface" title="The Evidence column is the trust surface">
    <Stack gap={30}>
      <Body size={30}>
        Every finding shows its full reasoning inline: which rule fired, what it attributed to and
        that plugin&rsquo;s state on disk, how many literal and prefix code references were found,
        and size. A finding the user cannot audit is a finding they should not act on.
      </Body>
      <Note tone="info" heading="Destructive confirmations name the count and the undo window">
        <i>
          &ldquo;Quarantine 14 options (2.1 MB). Restorable from Quarantine until 19
          September.&rdquo;
        </i>{' '}
        Never a bare &ldquo;Are you sure?&rdquo;
      </Note>
    </Stack>
  </Frame>
);

const Rails: Page = () => (
  <Frame eyebrow="Rails" title="Protect list and filters">
    <Stack gap={28}>
      <Body size={28}>A hard-coded never-touch set, ahead of any rule:</Body>
      <List>
        <Bullet>
          Core options — <K>siteurl</K> <K>home</K> <K>blogname</K> <K>active_plugins</K>{' '}
          <K>db_version</K> <K>cron</K> <K>rewrite_rules</K> <K>wp_user_roles</K>
        </Bullet>
        <Bullet>
          Every table in <K>{"$wpdb->tables('all')"}</K>, and this plugin&rsquo;s own data
        </Bullet>
      </List>
      <Body size={26}>
        Then the extension points, documented in readme.txt from day one because agencies will need
        them:
      </Body>
      <CodeBlock>
        <CodeLine code="attic_protected_options" note="also _tables, _cron_hooks" />
        <CodeLine code="attic_finding_confidence" note="last word on any single finding" />
        <CodeLine code="attic_reference_scan_roots" note="unusual layouts, custom content dirs" />
      </CodeBlock>
    </Stack>
  </Frame>
);

const Checklist: Page = () => (
  <Frame eyebrow="Shipping" title="wordpress.org checklist">
    <Cols gap={54}>
      <Stack gap={20}>
        <Check>
          Run the official <b style={{ color: 'var(--osd-text)' }}>Plugin Check</b> plugin until
          clean — it is the de-facto submission gate now.
        </Check>
        <Check>
          Justify every direct query with an inline <K>phpcs:ignore</K> comment explaining why core
          APIs cannot reach that row.
        </Check>
        <Check>
          Nonce, capability check and sanitisation on every action; escape on every output.
        </Check>
        <Check>
          <b style={{ color: 'var(--osd-text)' }}>No external HTTP calls at all in v1</b>, including
          telemetry. Remote map updates are a paid-product feature and need explicit consent.
        </Check>
      </Stack>
      <Stack gap={20}>
        <Check>
          <K>Requires at least</K>, <K>Tested up to</K>, <K>Requires PHP</K> accurate; graceful bail
          with an admin notice below minimum.
        </Check>
        <Check>
          <K>uninstall.php</K> removes your tables and options, honouring the keep-data setting.
        </Check>
        <Check>
          readme.txt with a real FAQ answering &ldquo;is this safe&rdquo; and &ldquo;how do I
          undo&rdquo; — those two questions are your positioning.
        </Check>
        <Check>Submit early. The review queue is the long pole, not the code.</Check>
      </Stack>
    </Cols>
  </Frame>
);

const FreeMeansFree: Page = () => (
  <Frame eyebrow="Shipping" title="Free means genuinely free">
    <Note tone="info" heading="The cheapest differentiation available">
      <div style={{ fontSize: 32, lineHeight: 1.5 }}>
        Full scanning, complete findings, no page or row caps, no crippling. The incumbent&rsquo;s
        one-star reviews are half <i>&ldquo;everything&rsquo;s in Pro&rdquo;</i>, and undercutting
        that is the cheapest differentiation available. This product&rsquo;s return is the install
        base and the email list, not revenue.
      </div>
    </Note>
  </Frame>
);

const TestPlan: Page = () => (
  <Frame eyebrow="Verification" title="Test plan">
    <Table>
      <Tr>
        <Th w={280}>Axis</Th>
        <Th w={470}>Coverage</Th>
        <Th>Why</Th>
      </Tr>
      <Tr>
        <Td w={280} strong>
          WordPress
        </Td>
        <Td w={470}>6.5, 6.6, 7.0, 7.1</Td>
        <Td>6.5 predates the new autoload values; 6.6 introduced them and the Site Health check</Td>
      </Tr>
      <Tr>
        <Td w={280} strong>
          PHP
        </Td>
        <Td w={470}>8.1 → 8.4</Td>
        <Td>Realistic host spread</Td>
      </Tr>
      <Tr>
        <Td w={280} strong>
          Install type
        </Td>
        <Td w={470}>Single, multisite subdirectory</Td>
        <Td>Network-active plugins are a correctness trap even though network scanning is deferred</Td>
      </Tr>
      <Tr>
        <Td w={280} strong>
          Object cache
        </Td>
        <Td w={470}>None, and Redis</Td>
        <Td>Transients vanish from options entirely under an external cache</Td>
      </Tr>
      <Tr>
        <Td w={280} strong>
          Scale
        </Td>
        <Td w={470}>250k row wp_options</Td>
        <Td>The timeout requirement. Test on constrained resources, not your laptop</Td>
      </Tr>
      <Tr>
        <Td w={280} strong>
          False positives
        </Td>
        <Td w={470}>25 popular plugins, then 12 deactivated</Td>
        <Td>
          <b style={{ color: 'var(--osd-text)' }}>The acceptance test.</b> Zero high-confidence
          findings in both states
        </Td>
      </Tr>
      <Tr>
        <Td w={280} strong>
          Round trip
        </Td>
        <Td w={470}>Every target type</Td>
        <Td>Quarantine then restore leaves the site byte-identical</Td>
      </Tr>
    </Table>
  </Frame>
);

const Fixtures: Page = () => (
  <Frame eyebrow="Verification" title="A fixture generator, so every rule has a positive case">
    <Lead>
      Inject known bad data — N oversized autoloaded options, ghost cron hooks, orphan tables,
      expired transients — so every rule has a positive case and every restore has a round trip.
    </Lead>
  </Frame>
);

const BuildSequence: Page = () => (
  <Frame eyebrow="Four weeks" title="Build sequence">
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 30 }}>
      <Week label="Week 1 — the risky part first">
        Plugin skeleton, schema, the scan state machine with cursors and budgets, Rule 1 (autoload
        bloat), and the findings list table. Exit criterion: a full scan of a 250,000-row options
        table on constrained resources without a timeout. If that slips, everything slips.
      </Week>
      <Week label="Week 2 — the other four rules">
        Ghost cron, orphan tables, stranded transients, deleted-plugin leftovers.{' '}
        <K>Inventory\Installed</K> and the attribution map seeded to roughly 100 entries. The
        Evidence column rendering. Autoload usage tracker.
      </Week>
      <Week label="Week 3 — the difference">
        The reference indexer with its mtime-keyed cache. Quarantine and restore for all four target
        types, including the table rename path. Confirmation flows and the Quarantine screen. This
        is the week that makes the product different from its competitors.
      </Week>
      <Week label="Week 4 — ship it">
        Settings and protect list, uninstall, i18n pass, readme and directory assets, Plugin Check
        to clean, the fixture generator and the false-positive acceptance suite. Map expanded toward
        250 entries. Submit.
      </Week>
    </div>
  </Frame>
);

const Scope: Page = () => (
  <Frame eyebrow="Four weeks" title="Hold the line on scope">
    <Stack gap={30}>
      <Note tone="risk" heading="Explicitly out of v1">
        Post and term meta cleanup, revisions and spam (WP-Sweep does these free), multisite network
        scanning, WP-CLI, scheduled scans, trend charts, actual table dropping, and any remote map
        updates.
      </Note>
      <Body size={30}>
        Each one is defensible on its own and collectively they are how a four-week plugin becomes a
        six-month plugin. This product&rsquo;s job is to exist, be trusted, and build a list.
      </Body>
    </Stack>
  </Frame>
);

const Sources: Page = () => (
  <Frame eyebrow="Provenance" title="API behaviour verified against current WordPress docs">
    <Stack gap={30}>
      <Body size={28}>
        Verified August 2026. <K>wp_set_option_autoload()</K> since 6.4; extended autoload values
        and the 800 KB Site Health check since 6.6; core&rsquo;s own 150,000-byte auto-off heuristic
        per the Options API dev note.
      </Body>
      <CodeBlock>
        <CodeLine code="Options API dev note" note="make.wordpress.org/core/2024/06/18/" />
        <CodeLine code="Trac #61276" note="autoloaded options check" />
        <CodeLine code="update_option reference" note="developer.wordpress.org" />
        <CodeLine code="Plugin Check" note="wordpress.org/plugins/plugin-check/" />
      </CodeBlock>
    </Stack>
  </Frame>
);

export const meta: SlideMeta = {
  title: 'Attic v1 — build specification',
  createdAt: '2026-08-21T14:50:25.408Z',
};

export default [
  Cover,
  Sequence,
  Market,
  Reviews,
  TheWedge,
  Foundation,
  Shape,
  AcceptanceTest,
  NonNegotiables,
  LayoutA,
  LayoutB,
  SchemaA,
  SchemaB,
  SchemaNotes,
  ScanIntro,
  TickContract,
  Keyset,
  AutoloadFacts,
  RulesOverview,
  Rule1,
  Rule1Detail,
  Rule2,
  Rule3,
  Rule4,
  Rule5,
  Rule5Warning,
  RefIntro,
  RefIndex,
  RefSignals,
  MapIntro,
  MapBuild,
  QuarantineTable,
  QuarantineNotes,
  AdminUI,
  Evidence,
  Rails,
  Checklist,
  FreeMeansFree,
  TestPlan,
  Fixtures,
  BuildSequence,
  Scope,
  Sources,
] satisfies Page[];
