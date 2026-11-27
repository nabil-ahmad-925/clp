import b from '../../builder.module.css';
import k from '../kit.module.css';
import { money } from '../../ui/cx';

/** The kit's class names: the builder's shared one and the kit's own (kit.module.css), both when both style it. */
export const kx = (...names: (string | false | null | undefined)[]) =>
  names
    .filter(Boolean)
    .flatMap((n) => String(n).split(' '))
    .map((n) => [b[n], k[n]].filter(Boolean).join(' ') || n)
    .join(' ');

/** A price change as the kit writes it (the design's kPx): a guest sees Upgrade or Included, a partner the amount. */
export const kpx = (p: number, partner: boolean) => {
  if (!partner) return p > 0 ? 'Upgrade' : p < 0 ? 'Lower price' : 'Included';
  return p > 0 ? `+${money(p)}` : p < 0 ? `−${money(-p)}` : 'Included';
};
