'use client';

import Link from 'next/link';
import { useState } from 'react';
import { setOpenToOffers, type Network } from '@/content/jobApplication';
import g from '../../pages/GuestMessages.module.css';
import s from './application.module.css';

/**
 * Open to Offers (the CLP Network) under the application card: other CLP partners may invite them to apply. Partners see
 * their first name, last initial and what they applied for, never their contact. Then the roles they were invited to.
 */
export default function NetworkBox({ id, t, network }: { id: string; t: string; network: Network }) {
  const [state, setState] = useState(network);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const toggle = async () => {
    setBusy(true);
    setError('');
    try {
      setState(await setOpenToOffers(id, t, !state.open));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save. Try again.');
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className={s.network}>
      <label className={s.switchRow}>
        <input type="checkbox" role="switch" checked={state.open} disabled={busy} onChange={() => void toggle()} />
        <span>
          <b>Open to Offers</b> Let other CLP partners invite you to apply. They see your first name, last initial and what you applied for, never your contact.
        </span>
      </label>
      {error && <p className={g.error}>{error}</p>}
      {state.invites.map((inv) => (
        <div key={inv.jobId} className={s.invite}>
          <span>
            <b>{inv.org}</b> invited you to apply · {inv.jobTitle}
          </span>
          <Link href={`/jobs/?job=${encodeURIComponent(inv.jobId)}`} className={`${g.secondarySm}`}>
            View Role
          </Link>
        </div>
      ))}
    </div>
  );
}
