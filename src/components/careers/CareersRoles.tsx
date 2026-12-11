'use client';

import { useState } from 'react';
import { type CareersFilter, filterOf } from '@/content/careers';
import { type Job, payText } from '@/content/jobs';
import { SITE_URL } from '@/content/site';
import { type Lang, typeWord, word } from './careersWords';
import s from './careers.module.css';

const FILTERS: [CareersFilter, 'all' | 'coaching' | 'events' | 'internships'][] = [
  ['all', 'all'],
  ['coaching', 'coaching'],
  ['events', 'events'],
  ['internships', 'internships'],
];

/** Every open role, filtered by the design's All · Coaching · Events & Front Desk · Internships. */
export default function CareersRoles({ jobs, lang, embed }: { jobs: Job[]; lang: Lang; embed: boolean }) {
  const [filter, setFilter] = useState<CareersFilter>('all');
  if (!jobs.length) return <p className={s.empty}>{word(lang, 'noneAtAll')}</p>;
  const shown = jobs.filter((j) => filter === 'all' || filterOf(j) === filter);
  return (
    <>
      <div className={s.chips} role="group" aria-label="Filter roles">
        {FILTERS.map(([k, w]) => (
          <button key={k} type="button" className={`${s.chip} ${filter === k ? s.chipOn : ''}`} aria-pressed={filter === k} onClick={() => setFilter(k)}>
            {word(lang, w)}
          </button>
        ))}
      </div>
      <div className={s.list}>{shown.length ? shown.map((j) => <RoleCard key={j.id} job={j} lang={lang} embed={embed} />) : <p className={s.empty}>{word(lang, 'none')}</p>}</div>
    </>
  );
}

/** One role: it opens on CLP (its page and Apply With CLP). Embedded, in a new tab, out of the partner's site frame. */
export function RoleCard({ job, lang, embed, compact = false, cover = false }: { job: Job; lang: Lang; embed: boolean; compact?: boolean; cover?: boolean }) {
  const href = `${embed ? SITE_URL : ''}/jobs/?job=${encodeURIComponent(job.id)}`;
  const pay = payText(job);
  // The role's cover, as the jobs board shows it (new covers are confirmed adults only when posted).
  const photo = cover ? job.image : '';
  return (
    <a className={`${s.role} ${compact ? s.roleCompact : ''}`} href={href} {...(embed ? { target: '_blank', rel: 'noopener' } : {})}>
      {/* eslint-disable-next-line @next/next/no-img-element -- the role's own cover, from CLP's media */}
      {photo && <img className={s.roleCover} src={photo} alt="" />}
      <span className={s.roleText}>
        <b>{job.title}</b>
        <span className={s.muted}>{[job.location, pay].filter(Boolean).join(' · ')}</span>
      </span>
      {compact ? (
        <span className={s.applyWord}>{`${word(lang, 'apply')} ›`}</span>
      ) : (
        <span className={s.pills}>
          <span className={s.pill}>{typeWord(lang, job.type)}</span>
          {job.backgroundCheck && <span className={`${s.pill} ${s.pillGold}`}>{word(lang, 'youth')}</span>}
        </span>
      )}
    </a>
  );
}
