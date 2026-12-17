'use client';

import { useState } from 'react';
import { answerCounter, usd, useLabel, type MyLicense } from '@/content/licenses';
import r from '../removal.module.css';

/** Where their request stands; a counter price is accepted or declined here. */
export default function LicenseStatus({ item, onChange }: { item: MyLicense; onChange: (item: MyLicense) => void }) {
  const [busy, setBusy] = useState<'accept' | 'decline' | ''>('');
  const [error, setError] = useState('');
  const what = `${useLabel(item)} for ${item.org}`;
  const answer = async (a: 'accept' | 'decline') => {
    setBusy(a);
    setError('');
    try {
      onChange((await answerCounter(item, a)).item);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'That didn’t work. Try again.');
    }
    setBusy('');
  };
  if (item.status === 'approved')
    return (
      <p className={r.box} role="status">
        <strong>Approved at {usd(item.price ?? 0)}. Waiting for payment.</strong>
        <span>{what}. Paying for licenses isn’t open yet, and the file is sent once you’ve paid.</span>
      </p>
    );
  if (item.status === 'countered')
    return (
      <div className={r.box}>
        <strong>The photographer asks {usd(item.price ?? 0)}</strong>
        <span>
          {what}. {item.offer ? `You offered ${usd(item.offer)}.` : 'You didn’t make an offer.'}
        </span>
        {error && (
          <p className={r.error} role="alert">
            {error}
          </p>
        )}
        <div className={r.row}>
          <button type="button" className={r.cancel} disabled={Boolean(busy)} onClick={() => void answer('decline')}>
            {busy === 'decline' ? 'Declining…' : 'Decline'}
          </button>
          <button type="button" className={r.send} disabled={Boolean(busy)} onClick={() => void answer('accept')}>
            {busy === 'accept' ? 'Accepting…' : `Accept ${usd(item.price ?? 0)}`}
          </button>
        </div>
      </div>
    );
  return (
    <p className={r.box} role="status">
      <strong>Sent to the photographer</strong>
      <span>
        {what}
        {item.offer ? `, your offer ${usd(item.offer)}` : ''}. They’ll approve, counter with a price or decline.
      </span>
    </p>
  );
}
