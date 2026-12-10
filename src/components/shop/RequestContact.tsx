'use client';

import { useState } from 'react';
import { createPortal } from 'react-dom';
import type { BulkRequest } from '@/content/bulk';
import w from './wholesale.module.css';

const CLP_EMAIL = 'hello@competelikepros.com';

const TOPICS: [string, string, string, string, [string, string, string][]][] = [
  ['order', '📦', 'About this order', 'Status, proof, sizes or anything on this request', []],
  ['add', '➕', 'Add more items or quantities', 'More pieces, matching items or another size run', [
    ['what', 'What do you want to add?', 'e.g. 24 more hoodies or matching caps'],
    ['qty', 'How many?', 'e.g. 24'],
  ]],
  ['art', '🎨', 'Change the artwork or design', 'Placement, colors, names or a new file', [['chg', 'What should change?', 'e.g. bigger logo on the back, add names']]],
  ['ship', '🚚', 'Shipping or a deadline', 'Delivery date, address or an event date', [
    ['by', 'Need it by', ''],
    ['to', 'Ship to (city or ZIP)', 'e.g. Worcester, MA'],
  ]],
  ['pay', '💳', 'Billing, invoice or payment', 'PO, invoice, tax exempt or receipts', [['po', 'PO or invoice number (if you have one)', 'e.g. PO-2026-0418']]],
  ['other', '💬', 'Something else', 'Anything we can help with', []],
];

/** Contact Us (the board's): pick a topic, add the details and a message, and it opens as an e-mail to the CLP team. */
export default function ContactModal({ r, itemName, onClose }: { r: BulkRequest | null; itemName: string; onClose: () => void }) {
  const [topic, setTopic] = useState('');
  const [fields, setFields] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState('');
  const [reach, setReach] = useState('Email');
  const [sent, setSent] = useState(false);
  const t = TOPICS.find((x) => x[0] === topic);
  const ref = r ? `${r.ref ?? ''} · ${itemName}` : 'General question';
  const send = () => {
    const lines = [...(t?.[4] ?? []).filter(([k]) => fields[k]).map(([k, label]) => `${label} ${fields[k]}`), msg.trim(), `Best way to reach me: ${reach}`].filter(Boolean);
    const subject = `${r?.ref ? `${r.ref} · ` : ''}${t?.[2] ?? 'Question'}`;
    window.location.assign(`mailto:${CLP_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n\n'))}`);
    setSent(true);
  };
  return createPortal(
    <div className={w.scrim} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={w.contactBox} role="dialog" aria-modal="true" aria-label="Contact Us">
        <div className={w.saveHead}>
          <span>
            <strong>Contact Us</strong>
            <span>{ref}</span>
          </span>
          <button type="button" className={w.panelClose} aria-label="Close" onClick={onClose}>
            ×
          </button>
        </div>
        {sent ? (
          <div className={w.contactSent}>
            <span className={w.doneMark}>✓</span>
            <strong>Your e-mail is ready</strong>
            <span>Your e-mail app opened with your message to the CLP team ({CLP_EMAIL}). Send it from there, and we reply within 1 business day.</span>
            <button type="button" className={w.doneDark} onClick={onClose}>
              Done
            </button>
          </div>
        ) : !t ? (
          <div className={w.topics}>
            <strong>What can we help with?</strong>
            {TOPICS.filter(([id]) => r || id !== 'order').map(([id, icon, label, sub]) => (
              <button key={id} type="button" onClick={() => setTopic(id)}>
                <span>{icon}</span>
                <span>
                  <strong>{label}</strong>
                  <span>{sub}</span>
                </span>
              </button>
            ))}
          </div>
        ) : (
          <div className={w.contactForm}>
            <span className={w.contactTopic}>
              <strong>
                {t[1]} {t[2]}
              </strong>
              <button type="button" className={w.textBtn} onClick={() => setTopic('')}>
                Change Topic
              </button>
            </span>
            {t[4].map(([k, label, ph]) => (
              <label key={k} className={w.field}>
                {label}
                <input type={k === 'by' ? 'date' : 'text'} value={fields[k] ?? ''} placeholder={ph} onChange={(e) => setFields({ ...fields, [k]: e.target.value })} />
              </label>
            ))}
            <label className={w.field}>
              Message
              <textarea className={w.textarea} rows={4} value={msg} placeholder={t[0] === 'order' && r ? `What would you like to know about ${r.ref ?? 'your order'}?` : 'Tell us a little more…'} onChange={(e) => setMsg(e.target.value)} />
            </label>
            <span className={w.field}>
              Best way to reach you
              <span className={w.pills}>
                {['Email', 'Text', 'Call'].map((x) => (
                  <button key={x} type="button" className={w.pill} aria-pressed={reach === x} onClick={() => setReach(x)}>
                    {x}
                  </button>
                ))}
              </span>
            </span>
            <button type="button" className={w.doneDark} onClick={send}>
              Send to the CLP Team
            </button>
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
