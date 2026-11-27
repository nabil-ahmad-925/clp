'use client';

import { useState } from 'react';
import type { BulkRequest, RequestAction, RequestActionInput } from '@/content/bulk';
import type { ProjectAsk } from '@/content/sourcing';
import b from '../bulk.module.css';
import f from './findIt.module.css';

/**
 * A custom project in Quote Requests (clp-api shared/project.mjs clientProject): sample first or production, who
 * approves, the NDA's state, and CLP's questions: each answered here (text, and a link to a file if they have one).
 */
const day = (iso: string) => (iso ? new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '');
type Act = (action: RequestAction, input?: RequestActionInput) => void;

function Ask({ a, busy, act }: { a: ProjectAsk; busy: boolean; act: Act }) {
  const [text, setText] = useState('');
  const [link, setLink] = useState('');
  return (
    <div className={f.ask}>
      <p>
        <b>CLP asked · {day(a.at)}</b> “{a.note}”
      </p>
      {a.reply ? (
        <p>
          <b>You answered · {day(a.reply.at)}</b> {a.reply.text}
          {a.reply.link && (
            <>
              {' '}
              <a href={a.reply.link} target="_blank" rel="noopener noreferrer">
                Your file
              </a>
            </>
          )}
        </p>
      ) : (
        <div className={f.answer}>
          <textarea rows={2} maxLength={1000} value={text} placeholder="Your answer" aria-label={`Your answer to: ${a.note}`} onChange={(e) => setText(e.target.value)} />
          <input value={link} placeholder="Link to a file (optional, https://…)" aria-label="Link to a file" onChange={(e) => setLink(e.target.value)} />
          <button type="button" className={b.btnDark} disabled={busy || (!text.trim() && !link.trim())} onClick={() => act('project-reply', { askId: a.id, text: text.trim(), link: link.trim() })}>
            Send Answer
          </button>
        </div>
      )}
    </div>
  );
}

export default function RequestProject({ r, busy, act }: { r: BulkRequest; busy: boolean; act: Act }) {
  const p = r.sourcing?.project;
  if (!p) return null;
  const nda = p.nda.wanted ? (p.nda.signed ? `NDA signed${p.nda.signedName ? ` by ${p.nda.signedName}` : ''}${p.nda.signedAt ? ` · ${day(p.nda.signedAt)}` : ''}` : 'NDA: we send you ours to sign before anything goes to makers') : '';
  return (
    <div className={f.finding}>
      <strong>CUSTOM PROJECT</strong>
      <p className={f.note}>
        {p.path === 'sample' ? 'A sample first' : 'Straight to production'} · approved by {p.approver.name}
        {p.approver.role ? ` (${p.approver.role})` : ''}
        {nda ? ` · ${nda}` : ''}
      </p>
      {p.asks.map((a) => (
        <Ask key={a.id} a={a} busy={busy} act={act} />
      ))}
    </div>
  );
}
