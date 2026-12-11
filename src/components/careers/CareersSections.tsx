'use client';

import { useState } from 'react';
import type { CareersPage } from '@/content/careers';
import { RoleCard } from './CareersRoles';
import { type Lang, word } from './careersWords';
import s from './careers.module.css';

type P = { page: CareersPage; lang: Lang };

/** The hero: the partner's photo, or their YouTube video (loaded only when played: CLP doesn't host video). */
export function Hero({ page, lang }: P) {
  const c = page.careers;
  const [playing, setPlaying] = useState(false);
  const words = (
    <div className={s.heroText}>
      <h1>{c.headline || `${word(lang, 'careers')} · ${page.partner.name}`}</h1>
      {c.intro && <p>{c.intro}</p>}
    </div>
  );
  if (c.hero.kind === 'video' && c.hero.youtube) {
    if (playing) return <iframe className={s.video} src={`https://www.youtube-nocookie.com/embed/${c.hero.youtube}?autoplay=1&rel=0`} title={c.headline || page.partner.name} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />;
    return (
      <div className={s.hero}>
        <button type="button" className={s.play} onClick={() => setPlaying(true)} aria-label={word(lang, 'playVideo')}>
          <span aria-hidden>▶</span>
        </button>
        {words}
      </div>
    );
  }
  return (
    <div className={s.hero}>
      {/* eslint-disable-next-line @next/next/no-img-element -- the partner's own photo, confirmed adults only */}
      {c.hero.image && <img className={s.heroImg} src={c.hero.image} alt="" />}
      {words}
    </div>
  );
}

export function Culture({ page, lang }: P) {
  const c = page.careers.culture;
  if (!c.text && !c.photos.length) return null;
  return (
    <section className={s.pad}>
      <h2 className={s.h2}>{`${word(lang, 'life')} ${page.partner.name}`}</h2>
      {c.text && <p className={s.intro}>{c.text}</p>}
      {c.photos.length > 0 && (
        <div className={s.gallery}>
          {c.photos.map((src) => (
            // eslint-disable-next-line @next/next/no-img-element -- the partner's own photos, confirmed adults only
            <img key={src} src={src} alt="" loading="lazy" />
          ))}
        </div>
      )}
    </section>
  );
}

/** Up to 3 roles the partner picked (the first two open roles when they picked none), with their covers. */
export function Featured({ page, lang, embed }: P & { embed: boolean }) {
  const picked = page.careers.featured.length ? page.jobs.filter((j) => page.careers.featured.includes(j.id)) : page.jobs.slice(0, 2);
  if (!picked.length) return null;
  return (
    <section className={`${s.pad} ${s.tint}`}>
      <h2 className={s.h2}>{word(lang, 'featured')}</h2>
      <div className={s.list}>
        {picked.map((j) => (
          <RoleCard key={j.id} job={j} lang={lang} embed={embed} cover />
        ))}
      </div>
    </section>
  );
}

export function Benefits({ page, lang }: P) {
  const list = page.careers.benefits;
  if (!list.length) return null;
  return (
    <section className={s.pad}>
      <h2 className={s.h2}>{word(lang, 'whyWork')}</h2>
      <div className={s.benefits}>
        {list.map((b) => (
          <div key={b.title} className={s.benefit}>
            <b>{b.title}</b>
            {b.text && <span className={s.muted}>{b.text}</span>}
          </div>
        ))}
      </div>
    </section>
  );
}

/** Only quotes their staff approved (none until then: no placeholder in public). */
export function Quotes({ page, lang }: P) {
  const list = page.careers.quotes;
  if (!list.length) return null;
  return (
    <section className={`${s.pad} ${s.tint}`}>
      <h2 className={s.h2}>{word(lang, 'fromStaff')}</h2>
      {list.map((q) => (
        <blockquote key={q.text} className={s.quote}>
          “{q.text}” <span className={s.muted}>{`· ${q.name}, ${q.role}`}</span>
        </blockquote>
      ))}
    </section>
  );
}
