import s from './checkout.module.css';

/** The drawer's and checkout's class names (the design's own, scoped by the CSS module): k('co-st', on && 'on'). */
export const k = (...names: (string | false | null | undefined)[]) =>
  names
    .filter(Boolean)
    .flatMap((n) => String(n).split(' '))
    .map((n) => s[n] ?? n)
    .join(' ');
