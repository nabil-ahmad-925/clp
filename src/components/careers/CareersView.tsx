import type { CSSProperties } from 'react';
import type { CareersPage } from '@/content/careers';
import CareersRoles, { RoleCard } from './CareersRoles';
import { Benefits, Culture, Featured, Hero, Quotes } from './CareersSections';
import { type Lang, word } from './careersWords';
import s from './careers.module.css';

type Props = { page: CareersPage; lang: Lang; onLang: (l: Lang) => void; embed: boolean };

/** One of the three templates (Classic, Showcase, Compact) in the partner's colors. */
export default function CareersView({ page, lang, onLang, embed }: Props) {
  const c = page.careers;
  const vars = { '--c-main': c.mainColor || page.partner.color || '#0B2A5B', '--c-accent': c.buttonColor || '#D9B77E' } as CSSProperties;
  const body = c.template === 'compact' ? <Compact page={page} lang={lang} embed={embed} /> : c.template === 'classic' ? <Classic page={page} lang={lang} embed={embed} /> : <Showcase page={page} lang={lang} embed={embed} />;
  return (
    <div className={`${s.page} ${embed ? s.embedded : ''}`} style={vars} lang={lang}>
      {c.template !== 'compact' && <Head page={page} lang={lang} onLang={onLang} />}
      {body}
      <p className={s.foot}>{word(lang, 'foot')}</p>
    </div>
  );
}

function Head({ page, lang, onLang }: Omit<Props, 'embed'>) {
  return (
    <div className={s.head}>
      <Crest page={page} />
      <b className={s.name}>{page.partner.name}</b>
      <span className={s.grow} />
      {page.careers.spanish && (
        <div className={s.seg} role="group" aria-label="Language">
          {(
            [
              ['en', 'English'],
              ['es', 'Español'],
            ] as const
          ).map(([k, l]) => (
            <button key={k} type="button" className={lang === k ? s.on : ''} aria-pressed={lang === k} onClick={() => onLang(k)}>
              {l}
            </button>
          ))}
        </div>
      )}
      <span className={s.kicker}>{word(lang, 'careers')}</span>
    </div>
  );
}

export function Crest({ page, size = 32 }: { page: CareersPage; size?: number }) {
  const p = page.partner;
  // eslint-disable-next-line @next/next/no-img-element -- the partner's own logo, from CLP's media
  return p.logo ? <img className={s.crest} src={p.logo} alt="" width={size} height={size} /> : <span className={s.crest} style={{ width: size, height: size }}>{p.mono || p.name.slice(0, 2).toUpperCase()}</span>;
}

type T = { page: CareersPage; lang: Lang; embed: boolean };

function Classic({ page, lang, embed }: T) {
  return (
    <div className={s.pad}>
      <h1 className={s.title}>{page.careers.headline || word(lang, 'openRoles')}</h1>
      {page.careers.intro && <p className={s.intro}>{page.careers.intro}</p>}
      <CareersRoles jobs={page.jobs} lang={lang} embed={embed} />
    </div>
  );
}

function Showcase({ page, lang, embed }: T) {
  const c = page.careers;
  const parts = { hero: <Hero page={page} lang={lang} />, culture: <Culture page={page} lang={lang} />, featured: <Featured page={page} lang={lang} embed={embed} />, roles: <section className={s.pad}><h2 className={s.h2}>{word(lang, 'allOpenRoles')}</h2><CareersRoles jobs={page.jobs} lang={lang} embed={embed} /></section>, benefits: <Benefits page={page} lang={lang} />, quotes: <Quotes page={page} lang={lang} /> };
  return (
    <>
      {c.sections.filter((x) => x.on).map((x) => (
        <div key={x.key}>{parts[x.key]}</div>
      ))}
    </>
  );
}

function Compact({ page, lang, embed }: T) {
  return (
    <div className={s.compact}>
      <div className={s.compactHead}>
        <Crest page={page} size={26} />
        <b>{`${word(lang, 'jobsAt')} ${page.partner.name}`}</b>
        <span className={s.grow} />
        <span className={s.muted}>{`${page.jobs.length} ${word(lang, 'open')}`}</span>
      </div>
      {page.jobs.length ? page.jobs.slice(0, 4).map((j) => <RoleCard key={j.id} job={j} lang={lang} embed={embed} compact />) : <p className={s.muted}>{word(lang, 'noneAtAll')}</p>}
    </div>
  );
}
