import o from './orders.module.css';

/** Orders while they load: the cards' shapes, never an empty list. */
export default function OrdersLoading({ one = false }: { one?: boolean }) {
  return (
    <div className={o.list} role="status" aria-label="Loading your orders">
      {(one ? [0] : [0, 1, 2]).map((i) => (
        <div key={i} className={o.card} aria-hidden>
          <span className={o.shimmer} style={{ width: '30%', height: 20 }} />
          <span className={o.shimmer} style={{ width: '70%', height: 14, marginTop: 12 }} />
          {one && <span className={o.shimmer} style={{ width: '100%', height: 48, marginTop: 18 }} />}
        </div>
      ))}
    </div>
  );
}
