'use client';

import { useState } from 'react';
import Link from 'next/link';
import s from '@/components/measure/measure.module.css';
import { mDone } from '@/content/wsMeasure';
import type { BCtx } from '../ctx';
import { readRoster } from '../engine/sizes';
import { sizesOf } from '../engine/sel';
import MeasureAdd from './MeasureAdd';
import MeasureDialog from './MeasureDialog';
import MeasurePerson from './MeasurePerson';
import { useMeasureTeam, type TeamApi } from './useMeasureTeam';

/**
 * Measure Each (the design's mtPanel): the team and how many are ready, the deadline, each person with a private link
 * (by e-mail; a mobile number gets Copy Link), adding people (or the name list's), Send Links, Remind, Lock. Kept on
 * the partner's account; a guest is asked to sign in.
 */
const today = () => new Date().toISOString().slice(0, 10);

function Guest() {
  return (
    <div className={s.blk}>
      Made to measure collects each person’s measurements from a private link. <Link href="/sign-in/?tab=partner">Sign In</Link> as a CLP partner to send the links, or
      request a quote now with a count per size and we’ll collect measurements after.
    </div>
  );
}

function Bar({ api, done, n }: { api: TeamApi; done: number; n: number }) {
  const t = api.team!;
  const fresh = t.people.filter((p) => p.st === 'new' && /@/.test(p.c)).length;
  const open = t.people.filter((p) => !mDone(p) && p.st !== 'new').length;
  if (t.locked)
    return (
      <div className={s.bar}>
        <button type="button" disabled={api.busy} onClick={() => void api.lock(false)}>
          Unlock
        </button>
      </div>
    );
  return (
    <div className={s.bar}>
      <button type="button" disabled={!fresh || api.busy} onClick={() => void api.send({})}>
        Send Links{fresh ? ` to ${fresh}` : ''}
      </button>
      <button type="button" disabled={!open || api.busy} onClick={() => void api.send({ remind: true })}>
        Remind{open ? ` ${open}` : ''}
      </button>
      <button type="button" className={s.k} disabled={!n || done !== n || api.busy} onClick={() => void api.lock(true)}>
        Lock Measurements
      </button>
    </div>
  );
}

function Team({ c, api }: { c: BCtx; api: TeamApi }) {
  const [editing, setEditing] = useState('');
  const t = api.team!;
  const n = t.people.length;
  const done = t.people.filter(mDone).length;
  const roster = readRoster(String(c.st.sel.roster ?? ''), sizesOf(c.T)).rows;
  const copy = (link: string) =>
    navigator.clipboard?.writeText(link).then(
      () => c.toast('Private link copied · send it by text or chat'),
      () => c.toast(link),
    );
  const person = t.people.find((p) => p.id === editing);
  return (
    <div className={s.f} style={{ gap: 0 }}>
      <div className={s.mtop}>
        <b>
          {done} of {n} ready{t.locked ? ' · locked' : ''}
        </b>
        <label>
          Deadline
          <input type="date" value={t.due} min={today()} disabled={t.locked || api.busy} onChange={(e) => e.target.value && void api.due(e.target.value)} />
        </label>
      </div>
      <div className={s.pr} role="progressbar" aria-valuenow={done} aria-valuemin={0} aria-valuemax={n} aria-label="Measurements complete">
        <i style={{ width: `${n ? Math.round((done / n) * 100) : 0}%` }} />
      </div>
      <p className={s.note}>
        {t.mode === 'adj' ? 'Each person picks a standard size and can adjust sleeve and body length.' : 'Each person enters their own measurements from a private link, with a how-to guide for every field.'} You can also
        enter them yourself. Makers get a sheet with first names and numbers only.
      </p>
      <div className={s.team}>
        {t.people.map((p) => (
          <MeasurePerson key={p.id} t={t} p={p} busy={api.busy} edit={() => setEditing(p.id)} send={() => void api.send({ ids: [p.id] })} copy={() => void copy(p.link)} remove={() => void api.remove(p.id).then((r) => r && c.toast(`${p.n} removed`))} />
        ))}
        {!n && <p className={s.note}>Add each person who needs a {c.unit}.</p>}
      </div>
      {!t.locked && <MeasureAdd busy={api.busy} add={api.add} problem={c.toast} />}
      {!t.locked && !n && roster.length > 0 && (
        <p className={s.note}>
          <button type="button" className={s.link} onClick={() => void api.addMany(roster.map((r) => ({ n: r.n, no: r.no.replace(/\D/g, '').slice(0, 3), c: '' })))}>
            Use the Names From Your Name List
          </button>
        </p>
      )}
      <Bar api={api} done={done} n={n} />
      {n > 0 && done < n && <div className={s.blk}>{n - done} still to go. Ordering opens when everyone is measured or has picked a standard size. You can request a quote now.</div>}
      {person && <MeasureDialog t={t} p={person} busy={api.busy} save={(enter) => api.enter(person.id, enter)} close={() => setEditing('')} />}
    </div>
  );
}

export default function MeasurePanel({ c }: { c: BCtx }) {
  const api = useMeasureTeam(c.item.id, c.partner, (mt) => c.st.change((x) => void (x.mt = mt)), c.toast);
  if (!c.partner) return <Guest />;
  return (
    <div style={{ marginTop: 18 }}>
      {api.error && (
        <p className={s.bad2} role="alert">
          {api.error}{' '}
          {!api.team && (
            <button type="button" className={s.link} onClick={() => void api.reload()}>
              Try Again
            </button>
          )}
        </p>
      )}
      {api.team ? <Team c={c} api={api} /> : !api.error && <div className={s.bone} aria-busy="true" aria-label="Loading the team" />}
    </div>
  );
}
