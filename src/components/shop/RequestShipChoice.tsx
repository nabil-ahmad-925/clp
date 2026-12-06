import type { BulkRequest, RequestAction, RequestActionInput } from '@/content/bulk';
import st from './requestStage.module.css';

type Act = (action: RequestAction, input: RequestActionInput) => void;
const money = (n: number) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/**
 * How their order ships (clp-api shared/ship-options.mjs): the ways CLP or the maker offer, at cost with nothing added,
 * each with its price for the whole order and days; they choose one and pay it with any payment or on its own before
 * it ships. Once that shipping is paid, the choice stays. Nothing until there are options, or once it has shipped.
 */
export default function RequestShipChoice({ r, busy, act }: { r: BulkRequest; busy: string; act: Act }) {
  const s = r.shipOptions;
  if (!s?.options.length || r.shipping) return null;
  const paid = s.paid > 0;
  const chosen = s.options.find((o) => o.chosen);
  return (
    <div className={st.box} data-on={!chosen ? 'true' : undefined}>
      <strong>{chosen ? 'SHIPPING' : 'CHOOSE HOW IT SHIPS'}</strong>
      <span>
        {chosen ? `${chosen.label} · ${money(chosen.price)} · ${chosen.days} day${chosen.days === 1 ? '' : 's'}${paid ? ' · paid' : ''}.` : 'Pick one. Shipping is at cost, with nothing added to it.'}{' '}
        {paid ? '' : 'Pay it with any payment, or on its own before your order ships.'}
      </span>
      <div role="radiogroup" aria-label="How it ships" style={{ display: 'grid', gap: 8 }}>
        {s.options.map((o) => (
          <button key={o.id} type="button" role="radio" aria-checked={o.chosen} className={st.shipOpt} disabled={Boolean(busy) || paid || o.chosen} onClick={() => act('ship-choose', { optionId: o.id })}>
            <b>
              {o.label} · {money(o.price)}
            </b>
            <span>
              {o.days} day{o.days === 1 ? '' : 's'} to arrive{o.note ? ` · ${o.note}` : ''}
              {o.chosen ? ' · your choice' : ''}
            </span>
          </button>
        ))}
      </div>
      {busy === 'ship-choose' && <span>Saving your choice…</span>}
    </div>
  );
}
