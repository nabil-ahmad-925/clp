import s from './studio.module.css';

/** The studio's class names (the design's own, scoped by the CSS module): cx('d2bt2', on && 'k'). */
export const cx = (...names: (string | false | null | undefined)[]) =>
  names
    .filter(Boolean)
    .flatMap((n) => String(n).split(' '))
    .map((n) => s[n] ?? n)
    .join(' ');
