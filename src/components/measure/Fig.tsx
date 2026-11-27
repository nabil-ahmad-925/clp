/**
 * The design's simple how-to-measure figure (mtFig): a plain body with the one measurement drawn in gold.
 */
const G = '#A8822F';
const BODY = '#E6E2D8';
const EDGE = '#8A8780';

function Line({ x1, y1, x2, y2 }: { x1: number; y1: number; x2: number; y2: number }) {
  return (
    <>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={G} strokeWidth={2.6} strokeLinecap="round" />
      <circle cx={x1} cy={y1} r={2} fill={G} />
      <circle cx={x2} cy={y2} r={2} fill={G} />
    </>
  );
}

const LINES: Record<string, [number, number, number, number]> = {
  chest: [37, 33, 63, 33],
  waist: [35, 47, 65, 47],
  hip: [34, 59, 66, 59],
  shoulder: [38, 23.5, 62, 23.5],
  length: [44, 24, 44, 58],
  height: [86, 6, 86, 96],
  inseam: [49.5, 63, 45, 94],
  thigh: [36.5, 66, 49, 66],
  neck: [45, 20, 55, 20],
};

function Mark({ k }: { k: string }) {
  if (k === 'sleeve')
    return (
      <>
        <polyline points="50,21 62,24 72,51" fill="none" stroke={G} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={50} cy={21} r={2} fill={G} />
        <circle cx={72} cy={51} r={2} fill={G} />
      </>
    );
  if (k === 'weight') return <rect x={30} y={94} width={40} height={4} rx={2} fill={G} />;
  const l = LINES[k];
  return l ? <Line x1={l[0]} y1={l[1]} x2={l[2]} y2={l[3]} /> : null;
}

export default function Fig({ k, className }: { k: string; className?: string }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className={className}>
      <circle cx={50} cy={13} r={7} fill={BODY} stroke={EDGE} strokeWidth={1.2} />
      <path d="M38,24 L62,24 L66,58 L34,58 Z" fill={BODY} stroke={EDGE} strokeWidth={1.2} />
      <path d="M38,25 L28,51 L32,53 L40,33 Z M62,25 L72,51 L68,53 L60,33 Z" fill={BODY} stroke={EDGE} strokeWidth={1.2} />
      <path d="M34,58 L38,95 L47,95 L49,63 L51,63 L53,95 L62,95 L66,58 Z" fill={BODY} stroke={EDGE} strokeWidth={1.2} />
      <Mark k={k} />
    </svg>
  );
}
