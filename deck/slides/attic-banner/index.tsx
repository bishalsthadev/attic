import type { DesignSystem, Page, SlideMeta } from '@open-slide/core';
import type { ReactNode } from 'react';

export const design: DesignSystem = {
	palette: { bg: '#0D1015', text: '#E7EAEF', accent: '#43B2BC' },
	fonts: {
		display: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
		body: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
	},
	typeScale: { hero: 168, body: 30 },
	radius: 10,
};

const mono = 'ui-monospace, "SF Mono", SFMono-Regular, Menlo, Consolas, monospace';

const FILL = {
	width: '100%',
	height: '100%',
	background: '#1a1d23', // Outside the banner band — cropped away.
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',
} as const;

function Mark({ size }: { size: number }) {
	return (
		<svg width={size} height={size} viewBox="0 0 1080 1080" role="img" aria-label="Attic mark">
			<polyline
				points="250,585 540,315 830,585"
				fill="none"
				stroke="#43B2BC"
				strokeWidth="78"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
			<line x1="368" y1="512" x2="712" y2="512" stroke="#E7EAEF" strokeWidth="54" strokeLinecap="round" />
			<rect x="420" y="668" width="240" height="180" rx="18" fill="none" stroke="#A2ACBA" strokeWidth="30" />
			<line x1="540" y1="668" x2="540" y2="848" stroke="#A2ACBA" strokeWidth="24" />
		</svg>
	);
}

const Chip = ({ children }: { children: ReactNode }) => (
	<span
		style={{
			fontFamily: mono,
			fontSize: 26,
			fontWeight: 600,
			letterSpacing: '0.08em',
			textTransform: 'uppercase',
			color: '#A2ACBA',
			border: '2px solid #333B46',
			borderRadius: 8,
			padding: '12px 24px',
			whiteSpace: 'nowrap',
		}}
	>
		{children}
	</span>
);

/**
 * Banner artwork lives in the central band (1920 × 622 — the exact aspect
 * of wordpress.org's 1544 × 500). Everything outside the band is cropped.
 */
const Banner: Page = () => (
	<div style={FILL}>
		<div
			style={{
				width: 1920,
				height: 622,
				background: 'linear-gradient(105deg, #10141A 0%, #0D1015 55%, #122A2C 130%)',
				display: 'flex',
				alignItems: 'center',
				overflow: 'hidden',
				position: 'relative',
			}}
		>
			{/* faint roofline watermark on the right */}
			<svg
				width="760" height="760" viewBox="0 0 1080 1080"
				style={{ position: 'absolute', right: -140, top: -40, opacity: 0.07 }}
			>
				<polyline
					points="120,900 540,180 960,900"
					fill="none" stroke="#43B2BC" strokeWidth="90"
					strokeLinecap="round" strokeLinejoin="round"
				/>
			</svg>

			{/* left accent edge */}
			<div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 14, background: '#43B2BC' }} />

			<div style={{ display: 'flex', alignItems: 'center', gap: 64, paddingLeft: 96 }}>
				<div
					style={{
						width: 380,
						height: 380,
						borderRadius: 48,
						background: '#15191F',
						border: '3px solid #252B34',
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						flexShrink: 0,
					}}
				>
					<Mark size={300} />
				</div>

				<div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
					<div
						style={{
							fontFamily: mono,
							fontSize: 30,
							fontWeight: 700,
							letterSpacing: '0.22em',
							textTransform: 'uppercase',
							color: '#43B2BC',
						}}
					>
						Safe database audit
					</div>

					<h1
						style={{
							fontFamily: design.fonts.display,
							fontSize: 210,
							fontWeight: 750,
							letterSpacing: '-0.03em',
							lineHeight: 0.95,
							margin: 0,
							color: '#E7EAEF',
						}}
					>
						Attic
					</h1>

					<div style={{ display: 'flex', gap: 20, marginTop: 6 }}>
						<Chip>Read-only scan</Chip>
						<Chip>Quarantine · never delete</Chip>
						<Chip>Code-reference verified</Chip>
					</div>
				</div>
			</div>
		</div>
	</div>
);

export const meta: SlideMeta = {
	title: 'Attic — banner (crop central band to 1544×500)',
	createdAt: new Date().toISOString(),
};

export default [Banner] satisfies Page[];
