'use client';

import { useState } from 'react';
import { longDay, type InternEval, type Internship } from '@/content/internship';
import g from '../../pages/GuestMessages.module.css';
import EvalSignDialog from './EvalSignDialog';
import SelfEvalDialog from './SelfEvalDialog';
import s from './internship.module.css';

/** One evaluation's line: what it waits on, or when it was signed and sent. */
function evalLine(e: InternEval) {
  if (!e.intern) return `Signed by ${e.supervisor?.name ?? 'your supervisor'} · waiting for your signature`;
  if (e.sentOn) return `Signed by both · sent to your school ${longDay(e.sentOn)}`;
  return `Signed by both on ${longDay(e.intern.on)}`;
}

/**
 * Your Internship, under the application card once the hire is set up (T017): hours done vs required, learning goals,
 * the evaluations the supervisor signed (Review & Sign), and the self-evaluation when the team asks for it. Drafts the
 * supervisor hasn't signed never show here.
 */
export default function InternshipBox({ id, t, internship }: { id: string; t: string; internship: Internship }) {
  const [i, setI] = useState(internship);
  const [open, setOpen] = useState<InternEval | 'self' | null>(null);
  const pct = i.hoursRequired ? Math.min(100, Math.round((i.hoursDone / i.hoursRequired) * 100)) : 0;
  const achieved = i.goals.filter((x) => x.status === 'Achieved').length;
  const done = (next: Internship) => {
    setI(next);
    setOpen(null);
  };
  return (
    <div className={s.box}>
      <div className={s.head}>
        <span className={s.k}>Your Internship</span>
        <b>{`${i.school} · ${i.credit}`}</b>
        <span className={s.muted}>{`Supervisor ${i.supervisor} · ${longDay(i.start)} to ${longDay(i.end)}`}</span>
      </div>
      <div className={s.meter}>
        <span>Hours completed vs required</span>
        <b>{`${i.hoursDone} / ${i.hoursRequired} h`}</b>
        <i aria-hidden>
          <i style={{ width: `${pct}%` }} />
        </i>
      </div>
      {i.goals.length > 0 && (
        <details className={s.goals}>
          <summary>{`Learning goals achieved · ${achieved} of ${i.goals.length}`}</summary>
          <ol>
            {i.goals.map((x) => (
              <li key={x.text}>
                {x.text} · <b>{x.status}</b>
                {x.note ? ` · ${x.note}` : ''}
              </li>
            ))}
          </ol>
        </details>
      )}
      {i.evals.map((e) => (
        <div key={e.kind} className={s.row}>
          <span>
            <b>{`${e.label} Evaluation`}</b> {evalLine(e)}
          </span>
          <button type="button" className={e.intern ? g.secondarySm : `${g.primary} ${s.small}`} onClick={() => setOpen(e)}>
            {e.intern ? 'View' : 'Review & Sign'}
          </button>
        </div>
      ))}
      {i.self.status === 'Requested' && (
        <div className={s.row}>
          <span>
            <b>Self-Evaluation</b> {`Requested ${longDay(i.self.requestedOn)} · rate yourself on the same 8 competencies`}
          </span>
          <button type="button" className={`${g.primary} ${s.small}`} onClick={() => setOpen('self')}>
            Rate Yourself
          </button>
        </div>
      )}
      {i.self.status === 'Submitted' && (
        <div className={s.row}>
          <span>
            <b>Self-Evaluation</b> {`Sent ${longDay(i.self.on ?? '')}`}
          </span>
        </div>
      )}
      {open === 'self' && <SelfEvalDialog id={id} t={t} onClose={() => setOpen(null)} onDone={done} />}
      {open && open !== 'self' && <EvalSignDialog id={id} t={t} e={open} onClose={() => setOpen(null)} onDone={done} />}
    </div>
  );
}
