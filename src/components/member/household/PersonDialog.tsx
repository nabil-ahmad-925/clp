'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { Household } from '@/content/member';
import s from '../member.module.css';
import p from '../page.module.css';
import PersonFields from './PersonFields';
import { missingIn, withPerson, withoutPerson, type PersonForm, type PersonKind } from './personForm';

const KINDS: [PersonKind, string][] = [
  ['kid', 'Kid'],
  ['guardian', 'Guardian'],
  ['pickup', 'Approved Pickup'],
];
const TITLES: Record<PersonKind, string> = { kid: 'Kid', guardian: 'Guardian', pickup: 'Approved Pickup' };

type Props = { household: Household; start: PersonForm; onSave: (next: Household) => Promise<string>; onClose: () => void };

/** Add Person / Edit: one pop-up for a kid, another guardian or an approved pickup adult (Remove when editing). */
export default function PersonDialog({ household, start, onSave, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [form, setForm] = useState(start);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    if (ref.current && !ref.current.open) ref.current.showModal();
  }, []);
  const editing = Boolean(start.id);
  const set = (change: Partial<PersonForm>) => setForm((f) => ({ ...f, ...change }));
  const pickupWithoutKids = form.kind === 'pickup' && !household.kids.length;

  const run = async (next: Household) => {
    setBusy(true);
    setError('');
    const failed = await onSave(next);
    setBusy(false);
    if (failed) setError(failed);
    else ref.current?.close();
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const missing = missingIn(form);
    if (missing) return setError(missing);
    void run(withPerson(household, form));
  };

  return (
    <dialog ref={ref} className={p.dialog} onClose={onClose} aria-labelledby="person-title">
      <form onSubmit={submit} noValidate>
        <h2 id="person-title">{editing ? `Edit ${TITLES[form.kind]}` : 'Add Person'}</h2>
        {!editing && (
          <div className={p.checks} role="radiogroup" aria-label="Who" style={{ marginBottom: 14 }}>
            {KINDS.map(([k, label]) => (
              <label key={k} className={p.check}>
                <input type="radio" name="kind" checked={form.kind === k} onChange={() => set({ kind: k })} />
                {label}
              </label>
            ))}
          </div>
        )}
        {pickupWithoutKids ? <p>Add a kid first, then the adults who may pick them up.</p> : <PersonFields form={form} kids={household.kids} set={set} />}
        {error && (
          <p className={p.dialogError} role="alert">
            {error}
          </p>
        )}
        <div className={p.dialogFoot}>
          {editing && (
            <button type="button" className={p.danger} disabled={busy} onClick={() => void run(withoutPerson(household, form))}>
              Remove
            </button>
          )}
          <button type="button" className={s.secondary} onClick={() => ref.current?.close()} disabled={busy}>
            Cancel
          </button>
          <button type="submit" className={s.primary} disabled={busy || pickupWithoutKids} aria-busy={busy || undefined}>
            Save
          </button>
        </div>
      </form>
    </dialog>
  );
}
