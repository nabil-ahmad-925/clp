'use client';

import { useState } from 'react';
import { useSiteUser } from '@/components/account/useSiteUser';
import type { Household, HouseholdAdult } from '@/content/member';
import s from '../member.module.css';
import p from '../page.module.css';
import { LoadError, PageHead, SkeletonRows, useToast } from '../parts';
import PersonDialog from './PersonDialog';
import { emptyForm, formOfAdult, formOfKid, type PersonForm } from './personForm';
import { ageOf, useHousehold } from './useHousehold';
import h from './household.module.css';

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');

/** An adult's line: guardian with their share, or pickup with who and the vehicle. */
function adultLine(a: HouseholdAdult, hh: Household) {
  if (a.role === 'guardian') return ['Guardian', a.relation, a.payShare !== undefined ? `pays ${a.payShare}% · can’t see your payments` : 'can’t see your payments'].filter(Boolean).join(' · ');
  const who = (a.kids ?? []).map((id) => hh.kids.find((k) => k.id === id)?.name.split(' ')[0]).filter(Boolean);
  return ['Approved pickup', a.relation, who.length === hh.kids.length && who.length > 1 ? 'all kids' : `${who.join(', ')} only`, a.vehicle].filter(Boolean).join(' · ');
}

/**
 * Household & Guardians (T308): kids, the other guardians (and how a payment is split with them, once online checkout
 * is on) and the adults approved to pick each kid up. Saved to the member's account, whole, over the version read.
 */
export default function HouseholdPage() {
  const user = useSiteUser();
  const { data, error, retry, save } = useHousehold();
  const [editing, setEditing] = useState<PersonForm | null>(null);
  const toast = useToast();
  const hh = data?.household;
  const othersShare = hh?.adults.reduce((n, a) => n + (a.payShare ?? 0), 0) ?? 0;
  const hasShares = hh?.adults.some((a) => a.payShare !== undefined) ?? false;

  const row = (key: string, name: string, line: string, form: PersonForm | null) => (
    <div key={key} className={p.row}>
      <span className={h.face} aria-hidden>
        {initials(name)}
      </span>
      <div className={p.rowText} style={{ flex: 1 }}>
        <b>{name}</b>
        <span>{line}</span>
      </div>
      {form && (
        <button type="button" className={p.pill} onClick={() => setEditing(form)}>
          Edit
        </button>
      )}
    </div>
  );

  return (
    <>
      <PageHead
        title="Household & Guardians"
        sub="Kids, guardians and approved pickup adults. Other adults never see your payments."
        action={
          <button type="button" className={s.primary} disabled={!hh} onClick={() => setEditing(emptyForm('kid'))}>
            + Add Person
          </button>
        }
      />
      {error && <LoadError message={error} onRetry={retry} />}
      {!error && (
        <div className={h.columns}>
          <section className={p.card} aria-labelledby="kids">
            <div className={p.cardHead}>
              <h2 id="kids">Kids</h2>
            </div>
            {!hh ? <SkeletonRows rows={2} /> : !hh.kids.length ? <div className={p.empty}>No kids added yet.</div> : hh.kids.map((k) => row(k.id, `${k.name} · ${ageOf(k.born)}`, k.note || `Born ${k.born}`, formOfKid(k)))}
          </section>
          <section className={p.card} aria-labelledby="adults">
            <div className={p.cardHead}>
              <h2 id="adults">Guardians & Pickup</h2>
            </div>
            {!hh ? (
              <SkeletonRows rows={2} />
            ) : (
              <>
                {row('me', `${user?.name || 'You'} (you)`, hasShares ? `Guardian · pays ${Math.max(0, 100 - othersShare)}%` : 'Guardian', null)}
                {hh.adults.map((a) => row(a.id, a.name, adultLine(a, hh), formOfAdult(a)))}
              </>
            )}
          </section>
        </div>
      )}
      {hasShares && <p className={p.note}>Payment shares apply when you pay online for a booking for your kids.</p>}
      {editing && hh && (
        <PersonDialog
          household={hh}
          start={editing}
          onSave={async (next) => {
            const failed = await save(next);
            if (!failed) toast.show('Household saved');
            return failed;
          }}
          onClose={() => setEditing(null)}
        />
      )}
      {toast.node}
    </>
  );
}
