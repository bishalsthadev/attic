import type { DesignSystem, Page, SlideMeta } from '@open-slide/core';

export const design: DesignSystem = {
	palette: { bg: '#0D1015', text: '#E7EAEF', accent: '#43B2BC' },
	fonts: {
		display: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
		body: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
	},
	typeScale: { hero: 168, body: 30 },
	radius: 10,
};

const FILL = {
	width: '100%',
	height: '100%',
	background: '#1a1d23', // Outside the asset square — cropped away.
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',
} as const;

/**
 * The Attic mark: a roofline over a stored crate. Stroke-based so it stays
 * legible down to 128 px.
 */
function AtticMark({ size }: { size: number }) {
	return (
		<svg width={size} height={size} viewBox="0 0 1080 1080" role="img" aria-label="Attic">
			<defs>
				<radialGradient id="glow" cx="50%" cy="38%" r="65%">
					<stop offset="0%" stopColor="#16262a" />
					<stop offset="100%" stopColor="#0D1015" />
				</radialGradient>
			</defs>
			<rect width="1080" height="1080" fill="url(#glow)" />

			{/* faint rafter lines */}
			<g stroke="#1B2027" strokeWidth="6">
				<line x1="150" y1="150" x2="930" y2="930" />
				<line x1="930" y1="150" x2="150" y2="930" />
			</g>

			{/* roof */}
			<polyline
				points="250,585 540,315 830,585"
				fill="none"
				stroke="#43B2BC"
				strokeWidth="78"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
			{/* tie beam — completes the A */}
			<line
				x1="368" y1="512" x2="712" y2="512"
				stroke="#E7EAEF"
				strokeWidth="54"
				strokeLinecap="round"
			/>

			{/* crate */}
			<rect
				x="420" y="668" width="240" height="180"
				rx="18"
				fill="none"
				stroke="#A2ACBA"
				strokeWidth="30"
			/>
			<line x1="540" y1="668" x2="540" y2="848" stroke="#A2ACBA" strokeWidth="24" />
		</svg>
	);
}

const Icon: Page = () => (
	<div style={FILL}>
		<AtticMark size={1080} />
	</div>
);

export const meta: SlideMeta = {
	title: 'Attic — plugin icon (square, crop center 1080)',
	createdAt: new Date().toISOString(),
};

export default [Icon] satisfies Page[];
