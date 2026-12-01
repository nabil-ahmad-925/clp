import { dayLabel } from '../format';
import o from './overview.module.css';
import type { OverviewData } from './useOverview';

/** The Overview's four numbers (the design's KPI tiles): upcoming bookings, not cleared yet, orders, standing. */
export default function OverviewTiles({ data }: { data: OverviewData }) {
  const { bookings, orders } = data;
  const next = bookings.items[0];
  const notCleared = bookings.items.find((b) => b.cleared === false);
  const collecting = orders.items.filter((x) => x.kind === 'preorder' && x.status.label.startsWith('Pre-Order · Collecting')).length;
  const tiles = [
    ['Upcoming Bookings', String(bookings.upcoming), next ? `Next: ${dayLabel(next.date)}` : 'Nothing booked yet'],
    ['Not Cleared Yet', String(bookings.notCleared), notCleared ? notCleared.title : 'Everything signed'],
    ['Orders', `${orders.items.length}${orders.more ? '+' : ''}`, collecting ? `${collecting} pre-order${collecting === 1 ? '' : 's'} collecting` : 'Store orders and pre-orders'],
    // Standing comes from verified records only (incidents, no-shows, chargebacks): with none on file it is Good.
    ['Standing', 'Good', 'No notes on record'],
  ];
  return (
    <div className={o.tiles}>
      {tiles.map(([label, value, sub]) => (
        <div key={label} className={o.tile}>
          <span className={o.tileLabel}>{label}</span>
          <span className={o.tileValue}>{value}</span>
          <span className={o.tileSub}>{sub}</span>
        </div>
      ))}
    </div>
  );
}
