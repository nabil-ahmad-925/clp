import Link from 'next/link';
import s from './jobsLang.module.css';

/** The public board's Jobs | Athletes tabs (the design's): each its own page. */
export default function BoardTabs({ current }: { current: 'jobs' | 'athletes' }) {
  return (
    <nav className={s.seg} aria-label="Jobs or athletes">
      <Link href="/jobs/" className={current === 'jobs' ? s.on : ''} aria-current={current === 'jobs' ? 'page' : undefined}>
        Jobs
      </Link>
      <Link href="/athletes/" className={current === 'athletes' ? s.on : ''} aria-current={current === 'athletes' ? 'page' : undefined}>
        Athletes
      </Link>
    </nav>
  );
}
