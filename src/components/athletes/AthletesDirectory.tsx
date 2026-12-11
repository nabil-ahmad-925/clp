'use client';

import { useEffect, useState } from 'react';
import { fetchPublicAthletes, type PublicAthlete, type PublicAthletesPage } from '@/content/publicAthletes';
import s from './athletes.module.css';

type State = { key: string; data?: PublicAthletesPage; error?: string };

/** The public athletes, one page at a time from the API, filtered by sport. Initials only: no photos in public. */
export default function AthletesDirectory() {
  const [sport, setSport] = useState('');
  const [page, setPage] = useState(1);
  const [tries, setTries] = useState(0);
  const key = `${sport}|${page}|${tries}`;
  const [state, setState] = useState<State>({ key: '' });
  useEffect(() => {
    let active = true;
    fetchPublicAthletes(sport, page).then(
      (data) => active && setState({ key, data }),
      (err) => active && setState({ key, error: err instanceof Error ? err.message : 'Athletes couldn’t load.' }),
    );
    return () => {
      active = false;
    };
  }, [sport, page, key]);
  const data = state.data;
  const current = state.key === key;
  const pick = (id: string) => (setSport(id), setPage(1));
  return (
    <div className={s.wrap}>
      {data && (
        <div className={s.chips} role="group" aria-label="Sport">
          {[{ id: '', label: 'All Sports' }, ...data.sports].map((x) => (
            <button key={x.id || 'all'} type="button" className={`${s.chip} ${sport === x.id ? s.chipOn : ''}`} aria-pressed={sport === x.id} onClick={() => pick(x.id)}>
              {x.label}
            </button>
          ))}
        </div>
      )}
      {current && state.error ? (
        <div className={s.error} role="alert">
          {state.error}{' '}
          <button type="button" className={s.retry} onClick={() => setTries((n) => n + 1)}>
            Try Again
          </button>
        </div>
      ) : !current || !data ? (
        <div className={s.grid} role="status" aria-busy="true" aria-label="Loading">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className={`${s.card} ${s.skeleton}`} />
          ))}
        </div>
      ) : !data.rows.length ? (
        <p className={s.empty}>No athletes {sport ? 'in this sport ' : ''}have a public profile yet.</p>
      ) : (
        <>
          <div className={s.grid}>{data.rows.map((a) => <Card key={a.id} a={a} />)}</div>
          {data.pages > 1 && (
            <div className={s.pager}>
              <button type="button" className={s.chip} disabled={data.page <= 1} onClick={() => setPage(data.page - 1)}>
                Previous
              </button>
              <span>{`Page ${data.page} of ${data.pages}`}</span>
              <button type="button" className={s.chip} disabled={data.page >= data.pages} onClick={() => setPage(data.page + 1)}>
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function Card({ a }: { a: PublicAthlete }) {
  const initials = a.name.split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  const main = a.sports[0];
  return (
    <div className={s.card}>
      <span className={s.avatar} aria-hidden>
        {initials}
      </span>
      <span className={s.text}>
        <b>{a.name}</b>
        <span className={s.muted}>{[main ? `${main.sportLabel} · ${main.posLabel}` : '', a.level].filter(Boolean).join(' · ')}</span>
        {(a.town || a.state) && <span className={s.muted}>{[a.town, a.state].filter(Boolean).join(', ')}</span>}
      </span>
    </div>
  );
}
