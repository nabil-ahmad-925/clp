import type { WsBundle } from '@/content/wsKinds';
import w from '../../wholesale.module.css';
import k from './kinds.module.css';

/** A kit's items: each with a size to pick (one that comes in one size has none), and how the kit ships. */
export default function KitSizes({ bundle, picked, onPick }: { bundle: WsBundle; picked: Record<string, string>; onPick: (p: Record<string, string>) => void }) {
  return (
    <div className={k.kit}>
      <strong>In this kit</strong>
      {bundle.items.map((i) => (
        <div key={i.id} className={k.kitRow}>
          {/* eslint-disable-next-line @next/next/no-img-element -- the item's own photo in CLP's storage */}
          {i.photo ? <img src={i.photo} alt="" /> : <span />}
          <span>{i.name}{i.qty > 1 ? ` ×${i.qty}` : ''}</span>
          {i.sizes.length > 1 ? (
            <select className={k.select} aria-label={`Size of ${i.name}`} value={picked[i.id] ?? ''} onChange={(e) => onPick({ ...picked, [i.id]: e.target.value })}>
              <option value="">Pick a size</option>
              {i.sizes.map((z) => <option key={z} value={z}>{z}</option>)}
            </select>
          ) : (
            <span className={w.fine}>{i.sizes[0] ?? 'One size'}</span>
          )}
        </div>
      ))}
      <span className={w.fine}>
        {bundle.ship === 'split' && bundle.packages > 1 ? `Ships in ${bundle.packages} packages, each from where it’s made` : 'Ships together in one box'}
        {bundle.shipping ? ` · $${bundle.shipping.toFixed(2)} shipping per kit` : ''} · arrives with its slowest part{bundle.lead ? ` (${bundle.lead})` : ''}. One order, one arrival date.
      </span>
    </div>
  );
}
