'use client';

import Link from 'next/link';
import PeopleShell from '../PeopleShell';
import s from '../people.module.css';

/** CLP Programs (/programs/): the Free Agent Program and the NIL Program, each with its own page. */
export default function ProgramsHome() {
  return (
    <PeopleShell title="CLP Programs" sub="Introductions to clubs and teams, and brand deals, run by CLP. You approve every step.">
      {() => (
        <div className={s.grid2}>
          <section className={s.card}>
            <strong className={s.cardTitle}>Free Agent Program</strong>
            <p className={s.muted}>For adults 18+ not in college: players, coaches and staff. Get introduced to clubs, teams and programs, privately. You never pay CLP.</p>
            <div className={s.row}>
              <Link href="/programs/free-agent/" className={s.primary}>
                Open Free Agent Program
              </Link>
            </div>
          </section>
          <section className={s.card}>
            <strong className={s.cardTitle}>NIL Program</strong>
            <p className={s.muted}>Brand deals, appearances and content for athletes, coaches and creators. A parent or guardian runs an under-18’s.</p>
            <div className={s.row}>
              <Link href="/programs/nil/" className={s.primary}>
                Open NIL Program
              </Link>
            </div>
          </section>
        </div>
      )}
    </PeopleShell>
  );
}
