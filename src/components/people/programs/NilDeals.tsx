'use client';

import { useCallback, useState } from 'react';
import { dealAction, fetchNilDeals, money, type NilDeal, type NilRules } from '@/content/programs';
import { dateWord } from '@/content/people';
import { Skeleton } from '../PeopleShell';
import s from '../people.module.css';
import LoadError from '../recruiting/LoadError';
import { useLoad } from '../useLoad';
import { useBusy } from './useBusy';

const tone = (st: string) => (['paid', 'approved'].includes(st) ? s.pillGreen : ['declined', 'refunded', 'cancelled', 'dispute'].includes(st) ? s.pillRed : s.pillAmber);

/** NIL › Deals: offers to accept or decline, content to submit, and the finished deals. */
export default function NilDeals({ rules, guardian }: { rules: NilRules; guardian: boolean }) {
  const [status, setStatus] = useState<'open' | 'done'>('open');
  const [page, setPage] = useState(1);
  const fetcher = useCallback(() => fetchNilDeals(status, page), [status, page]);
  const { data, error, reload, set } = useLoad(fetcher);
  const put = (d: NilDeal) => set(data ? { ...data, rows: data.rows.map((x) => (x.id === d.id ? d : x)) } : data);
  return (
    <div className={s.list}>
      <div className={s.row}>
        {(['open', 'done'] as const).map((st) => (
          <button key={st} type="button" aria-pressed={status === st} className={`${status === st ? s.primary : s.secondary} ${s.sm}`} onClick={() => (setStatus(st), setPage(1))}>
            {st === 'open' ? 'Open' : 'Finished'}
          </button>
        ))}
      </div>
      {error ? (
        <LoadError error={error} onRetry={reload} />
      ) : !data ? (
        <Skeleton rows={2} />
      ) : !data.rows.length ? (
        <div className={s.card}>
          <strong className={s.cardTitle}>{status === 'open' ? 'No Offers Right Now' : 'No Finished Deals Yet'}</strong>
          <p className={s.muted}>Brands pick members from the NIL roster. Every offer is checked against your rule card before it reaches you.</p>
        </div>
      ) : (
        <>
          {data.rows.map((d) => (
            <Deal key={d.id} d={d} rules={rules} guardian={guardian} onSaved={put} />
          ))}
          {data.pages > 1 && (
            <div className={s.row}>
              <button type="button" className={`${s.secondary} ${s.sm}`} disabled={page <= 1} onClick={() => setPage(page - 1)}>
                Previous
              </button>
              <span className={s.small}>
                Page {data.page} of {data.pages}
              </span>
              <button type="button" className={`${s.secondary} ${s.sm}`} disabled={page >= data.pages} onClick={() => setPage(page + 1)}>
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function Deal({ d, rules, guardian, onSaved }: { d: NilDeal; rules: NilRules; guardian: boolean; onSaved: (d: NilDeal) => void }) {
  const { busy, error, run } = useBusy();
  const act = (action: 'accept' | 'decline' | 'dispute', body: object = {}) => run(async () => onSaved((await dealAction(d, action, body)).deal));
  const disputable = ['submitted', 'changes'].includes(d.status) && d.rounds >= rules.changeRounds;
  return (
    <article className={s.card}>
      <div className={s.row}>
        <div className={s.spacer}>
          <strong>
            {d.campaignTitle} · {d.brandName}
          </strong>
          <div className={s.small}>
            {d.cat} · offered {dateWord(d.createdAt)}
            {d.money ? ` · fee ${money(d.money.fee)} · you receive ${money(d.money.net)}` : ''}
          </div>
        </div>
        <span className={`${s.pill} ${tone(d.status)}`}>{d.statusWords}</span>
      </div>
      {d.trustNotice && <div className={s.note}>{d.trustNotice}</div>}
      {d.waitWhy && <div className={s.note}>{d.waitWhy}</div>}
      <div className={s.list} style={{ gap: 4 }}>
        {d.deliv.map((x, i) => (
          <span key={x} className={s.small}>
            {d.done[i] ? '✓' : '•'} {x}
          </span>
        ))}
      </div>
      {d.dispute && (
        <div className={s.note}>
          In dispute ({d.dispute.side}): {d.dispute.why}. CLP decides by {dateWord(d.dispute.decideBy)}.
        </div>
      )}
      {d.status === 'offered' && (
        <div className={s.row}>
          <span className={`${s.small} ${s.spacer}`}>The brand pays into escrow when {guardian ? 'you accept for your child' : 'you accept'}.</span>
          <button type="button" className={`${s.secondary} ${s.sm}`} disabled={busy} onClick={() => act('decline')}>
            Decline
          </button>
          <button type="button" className={`${s.primary} ${s.sm}`} disabled={busy} onClick={() => act('accept')}>
            Accept Offer
          </button>
        </div>
      )}
      {['escrow', 'changes'].includes(d.status) && <Submit d={d} onSaved={onSaved} />}
      {disputable && (
        <div className={s.row}>
          <span className={`${s.small} ${s.spacer}`}>The brand still hasn’t approved after {rules.changeRounds} rounds of changes.</span>
          <button type="button" className={`${s.danger} ${s.sm}`} disabled={busy} onClick={() => act('dispute', { why: '' })}>
            Open a Dispute
          </button>
        </div>
      )}
      {error && <div className={s.error}>{error}</div>}
    </article>
  );
}

/** The content for the brand: its link, the paid-content disclosure, each deliverable, and no school marks. */
function Submit({ d, onSaved }: { d: NilDeal; onSaved: (d: NilDeal) => void }) {
  const [link, setLink] = useState(d.content?.link ?? '');
  const [done, setDone] = useState<boolean[]>(d.done);
  const [disc, setDisc] = useState(false);
  const [marks, setMarks] = useState(false);
  const { busy, error, run } = useBusy();
  const logos = Boolean(d.comp.logo);
  return (
    <div className={s.list} style={{ gap: 8 }}>
      <label className={s.field}>
        Link to the Post or Video
        <input className={s.input} type="url" maxLength={300} placeholder="https://" value={link} onChange={(e) => setLink(e.target.value)} />
      </label>
      {d.deliv.map((x, i) => (
        <label key={x} className={s.row}>
          <input type="checkbox" checked={Boolean(done[i])} onChange={(e) => setDone(done.map((v, j) => (j === i ? e.target.checked : v)))} />
          <span>{x}</span>
        </label>
      ))}
      <label className={s.row}>
        <input type="checkbox" checked={disc} onChange={(e) => setDisc(e.target.checked)} />
        <span>The post has the paid-content disclosure (#ad or Paid Partnership)</span>
      </label>
      {logos && (
        <label className={s.row}>
          <input type="checkbox" checked={marks} onChange={(e) => setMarks(e.target.checked)} />
          <span>It shows school or association logos, uniforms or marks</span>
        </label>
      )}
      {error && <div className={s.error}>{error}</div>}
      <div className={s.row}>
        <button type="button" className={`${s.primary} ${s.sm}`} disabled={busy || !link.trim()} onClick={() => run(async () => onSaved((await dealAction(d, 'submit', { link: link.trim(), done, disc, schoolMarks: marks })).deal))}>
          {busy ? 'Sending…' : 'Submit Content'}
        </button>
      </div>
    </div>
  );
}
