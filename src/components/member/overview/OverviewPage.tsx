'use client';

import Link from 'next/link';
import { useSiteUser } from '@/components/account/useSiteUser';
import s from '../member.module.css';
import p from '../page.module.css';
import { LoadError, PageHead, SkeletonRows } from '../parts';
import ComingUp from './ComingUp';
import OverviewTiles from './OverviewTiles';
import o from './overview.module.css';
import { todosOf, useOverview } from './useOverview';

/** My Account's Overview (T307): the numbers, what's coming up and what to do next, from the member's own records. */
export default function OverviewPage() {
  const user = useSiteUser();
  const { data, error, retry } = useOverview();
  const first = (user?.name || '').split(/\s+/)[0];
  const todos = data ? todosOf(data) : [];
  return (
    <>
      <PageHead
        title={first ? `Hi, ${first}` : 'My Account'}
        sub="Your household’s bookings, orders and everything to sign."
        action={
          <Link href="/experiences/" className={s.primary}>
            Find Experiences ↗
          </Link>
        }
      />
      {error && <LoadError message={error} onRetry={retry} />}
      {!error && !data && (
        <div className={o.tiles} aria-busy="true">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className={o.tile}>
              <span className={p.skel} style={{ width: '60%' }} />
              <span className={p.skel} style={{ width: 36, height: 26 }} />
              <span className={p.skel} style={{ width: '70%', height: 11 }} />
            </div>
          ))}
        </div>
      )}
      {data && <OverviewTiles data={data} />}
      {!error && (
        <div className={o.columns}>
          {data ? (
            <ComingUp items={data.bookings.items} />
          ) : (
            <div className={p.card}>
              <SkeletonRows rows={3} />
            </div>
          )}
          <section className={p.card} aria-labelledby="todo">
            <div className={p.cardHead}>
              <h2 id="todo">To Do</h2>
            </div>
            {!data ? (
              <SkeletonRows rows={2} />
            ) : !todos.length ? (
              <div className={p.empty}>
                <b>You’re all set</b>
                Nothing to sign or finish right now.
              </div>
            ) : (
              todos.map((t) => (
                <div key={t.key} className={p.row}>
                  <b className={o.todo}>{t.label}</b>
                  <Link href={t.href} className={p.pill}>
                    Open
                  </Link>
                </div>
              ))
            )}
          </section>
        </div>
      )}
    </>
  );
}
