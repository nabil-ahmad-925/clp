/** A space's or party's picture: a line drawing of what it is (a court, a room, a party, else a field). */
type Kind = 'field' | 'court' | 'room' | 'party';
const COLORS: Record<Kind, [string, string]> = { field: ['#1f5c3a', '#2b7a4e'], court: ['#8a4b1f', '#b06a34'], room: ['#2f3646', '#4a5468'], party: ['#7a5a1e', '#a67d30'] };
const spaceKind = (words: string): Kind => (/court|gym|futsal|pickle|basket/i.test(words) ? 'court' : /room|studio|lounge|suite/i.test(words) ? 'room' : 'field');

const Lines = ({ kind }: { kind: Kind }) =>
  kind === 'room' ? (
    <path d="M40 130V70h240v60M100 130V98h120v32M130 98v32M190 98v32M70 70l90-26 90 26" />
  ) : kind === 'party' ? (
    <path d="M0 34q40 34 80 0t80 0 80 0 80 0M30 46l10 22 12-18M110 46l10 22 12-18M190 46l10 22 12-18M270 46l10 22 12-18M112 150v-34h96v34M124 116V98h72v18M142 98V84M160 98V84M178 98V84" />
  ) : (
    <>
      <rect x="24" y="24" width="272" height="112" />
      <path d="M160 24v112" />
      <circle cx="160" cy="80" r="22" />
      {kind === 'court' ? <path d="M24 44c60 0 60 72 0 72M296 44c-60 0-60 72 0 72" /> : <path d="M24 50h38v60H24M296 50h-38v60h38" />}
    </>
  );

export default function VenueArt({ name, type = '', party = false }: { name: string; type?: string; party?: boolean }) {
  const kind = party ? 'party' : spaceKind(`${name} ${type}`);
  const [dark, light] = COLORS[kind];
  return (
    <svg viewBox="0 0 320 160" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <rect width="320" height="160" fill={dark} />
      {(kind === 'field' || kind === 'court') && [0, 2, 4, 6].map((i) => <rect key={i} x={i * 40} width="40" height="160" fill={light} opacity=".45" />)}
      <g fill="none" stroke="#fff" strokeWidth="2" strokeLinejoin="round" opacity=".75">
        <Lines kind={kind} />
      </g>
    </svg>
  );
}
