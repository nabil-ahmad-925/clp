/* eslint-disable @next/next/no-img-element -- presigned album photos */
'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { addingLine, leaveMoment, type MomentPage } from '@/content/moments';
import p from '../people/people.module.css';
import b from './brand.module.css';
import al from './album.module.css';
import m from './site.module.css';
import s from './moments.module.css';

/** The host's logo and name above their album (when they show their brand). */
export function HostBrand({ host }: { host: NonNullable<MomentPage['item']['host']> }) {
  return (
    <span className={b.host}>
      {host.logo ? <img src={host.logo} alt="" /> : <i aria-hidden>{host.name.slice(0, 1)}</i>}
      {host.name}
    </span>
  );
}

/** The member's own photos still waiting for the host's review. */
export function Waiting({ data }: { data: MomentPage }) {
  const n = data.mine.waitingTotal;
  return (
    <section className={p.card}>
      <strong>{`${n} of your photo${n === 1 ? '' : 's'} wait${n === 1 ? 's' : ''} for ${data.item.by} to review`}</strong>
      <div className={s.waiting}>
        {data.mine.waiting.map((w) => (
          <span key={w.id}>
            <img src={w.thumb} alt="" loading="lazy" />
          </span>
        ))}
      </div>
    </section>
  );
}

/** What the album is and what the member may do (the design's info card with its icons), and Leave Album. */
export function About({ data }: { data: MomentPage }) {
  const router = useRouter();
  const [leaving, setLeaving] = useState(false);
  const [error, setError] = useState('');
  const a = data.item;
  const leave = async () => {
    if (!window.confirm(`Leave ${a.name}? You’ll need the code to join again. Photos you added stay in the album.`)) return;
    setLeaving(true);
    try {
      await leaveMoment(a.id);
      router.push('/moments/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'That didn’t work. Try again.');
      setLeaving(false);
    }
  };
  const rows: [string, string, string][] = [
    ['🔑', 'Joined with a code', 'Only people with the code see this album'],
    ['🏟', a.by, a.host ? 'Host' : 'Shared this album'],
    ['➕', 'Adding photos', addingLine(a)],
    ['🖨', 'Prints', a.prints ? 'The host allows prints of Print-Ready photos' : 'The host doesn’t offer prints for this album'],
    ['🖼', 'Your photos', data.mine.added ? `${data.mine.added} added by you` : 'None yet'],
    ['⬇', 'Downloads', 'The photos you added or tagged yourself or your kids in, at full quality for personal use · every download is logged'],
    ['🛡', 'Your name on previews', 'Others’ photos show your name, so copies can be traced'],
    ['🚫', 'Selling', 'Not allowed. Nobody earns from Moments'],
  ];
  return (
    <aside className={al.about} aria-label="About this album">
      {rows.map(([icon, k, v]) => (
        <div key={k} className={al.aboutRow}>
          <i aria-hidden>{icon}</i>
          <span>
            <b>{k}</b>
            <br />
            {v}
          </span>
        </div>
      ))}
      {error && <span className={p.error}>{error}</span>}
      <button type="button" className={m.leave} disabled={leaving} onClick={leave}>
        {leaving ? 'Leaving…' : 'Leave Album'}
      </button>
    </aside>
  );
}
