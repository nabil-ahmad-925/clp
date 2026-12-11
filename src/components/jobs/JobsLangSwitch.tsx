import Link from 'next/link';
import s from './jobsLang.module.css';

/**
 * The jobs board's English / Español switch (the design's): the Spanish board is its own page (/es/empleos/), so each
 * language has its own address. The roles themselves show as their posters wrote them.
 */
export default function JobsLangSwitch({ current }: { current: 'en' | 'es' }) {
  return (
    <nav className={s.seg} aria-label={current === 'es' ? 'Idioma' : 'Language'}>
      <Link href="/jobs/" hrefLang="en" lang="en" className={current === 'en' ? s.on : ''} aria-current={current === 'en' ? 'page' : undefined}>
        English
      </Link>
      <Link href="/es/empleos/" hrefLang="es" lang="es" className={current === 'es' ? s.on : ''} aria-current={current === 'es' ? 'page' : undefined}>
        Español
      </Link>
    </nav>
  );
}
