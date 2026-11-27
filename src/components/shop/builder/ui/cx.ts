import s from '../builder.module.css';

/** The builder's class names (the design's own, scoped by the CSS module): bx('cd', on && 'on'). */
export const bx = (...names: (string | false | null | undefined)[]) =>
  names
    .filter(Boolean)
    .flatMap((n) => String(n).split(' '))
    .map((n) => s[n] ?? n)
    .join(' ');
export const money = (n: number) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
/** A price change as the design writes it: "Included" or "+$12". */
export const px = (p: number) => (p ? `${p > 0 ? '+' : '−'}${money(Math.abs(p))}` : 'Included');
