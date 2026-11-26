import { ORDER_STEPS, type OrderTrack } from '@/content/wsOrders';
import { shortDay } from '@/content/wsArrival';
import o from './orders.module.css';

/** One step's mark and words: done, where it is now (or late, or paused), or the date it's planned for. */
function stepOf(t: OrderTrack, i: number): [string, string] {
  const finished = t.state === 'done' && t.cur === 6;
  if (i < t.cur || (finished && i === 6)) return ['d', 'Done'];
  if (t.state === 'cancelled') return ['', '—'];
  if (i === t.cur) return t.state === 'hold' ? ['l', 'On hold'] : t.late ? ['l', 'Running late'] : ['c', 'Now'];
  const d = t.dates[i];
  return ['', d ? shortDay(d) : '—'];
}

/** The order's 7 steps (the design's timeline): Proof sent → Delivered. */
export default function OrderSteps({ t }: { t: OrderTrack }) {
  return (
    <ol className={o.steps}>
      {ORDER_STEPS.map((name, i) => {
        const [k, words] = stepOf(t, i);
        return (
          <li key={name} data-k={k} aria-current={k === 'c' || k === 'l' ? 'step' : undefined}>
            <i aria-hidden />
            <b>{name}</b>
            {words}
          </li>
        );
      })}
    </ol>
  );
}
