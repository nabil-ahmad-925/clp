'use client';

import { useState } from 'react';
import type { BulkRequest, RequestAction, RequestActionInput } from '@/content/bulk';
import m from './requestMessages.module.css';

const MAX = 2000;
const when = (iso: string) => new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

/**
 * Messages with CLP on one request (clp-api shared/client-messages.mjs): what they write lands on the order in CLP's
 * queue and CLP answers here. With none yet it's one button that opens the box. Nothing is e-mailed either way.
 */
export default function RequestMessages({ r, busy, act }: { r: BulkRequest; busy: string; act: (action: RequestAction, input: RequestActionInput) => Promise<boolean> }) {
  const list = r.clientMessages ?? [];
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const send = async () => {
    if (text.trim() && (await act('send-message', { text: text.trim() }))) setText('');
  };
  if (!list.length && !open) {
    return (
      <button type="button" className={m.start} onClick={() => setOpen(true)}>
        Message Us About This Order
      </button>
    );
  }
  return (
    <section className={m.box} aria-label="Messages with our team">
      <strong className={m.title}>Messages With Our Team{list.length ? ` (${list.length})` : ''}</strong>
      {list.length > 0 && (
        <div className={m.list}>
          {list.map((x) => (
            <div key={x.id} className={m.msg} data-mine={x.from === 'client'}>
              <span className={m.meta}>
                {x.from === 'client' ? 'You' : x.name} · {when(x.at)}
              </span>
              <span className={m.text}>{x.text}</span>
            </div>
          ))}
        </div>
      )}
      <textarea className={m.input} rows={3} maxLength={MAX} value={text} aria-label="Your message" placeholder={`Ask about ${r.ref ?? 'this order'}…`} onChange={(e) => setText(e.target.value)} />
      <span className={m.foot}>
        <span>We answer here, usually within 1 business day.</span>
        <button type="button" className={m.send} disabled={Boolean(busy) || !text.trim()} onClick={() => void send()}>
          {busy === 'send-message' ? 'Sending…' : 'Send Message'}
        </button>
      </span>
    </section>
  );
}
