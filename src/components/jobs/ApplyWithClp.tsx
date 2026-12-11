'use client';

import { useEffect, useRef } from 'react';
import type { Job } from '@/content/jobs';
import ApplyMinor from './ApplyMinor';
import SelfIdFields from './SelfIdFields';
import ResumeField from './ResumeField';
import c from './jobs.module.css';
import { JOB_STARTS, useJobApplication } from './useJobApplication';

/** "Apply with CLP" on a partner's role: the application (a conversation with them on CLP Messages), then "sent". */
export default function ApplyWithClp({ job, onBack, onClose, onSent }: { job: Job; onBack: () => void; onClose: () => void; onSent: () => void }) {
  const app = useJobApplication(job, job.organization);
  const { form, set } = app;
  // Sent (or sent before): this device shows the role as applied to.
  const sent = Boolean(app.sent);
  const sentRef = useRef(onSent);
  useEffect(() => {
    sentRef.current = onSent;
  });
  useEffect(() => {
    if (sent) sentRef.current();
  }, [sent]);
  if (app.sent)
    return (
      <div className={`${c.dialogBody} ${c.applyDone}`}>
        <span className={c.applyMark}>✓</span>
        <h2 className={c.dialogTitle}>{app.sent.already ? 'You already applied' : 'Application sent'}</h2>
        <p className={c.dialogNote}>
          {app.sent.already
            ? `Your application for ${job.title} is with ${job.organization}. Their reply comes to your conversation in CLP Messages.`
            : `${job.organization} usually replies within a few days. The conversation lives in your CLP Messages.`}
        </p>
        <button type="button" className={c.apply} onClick={onClose}>
          Back to Jobs
        </button>
      </div>
    );
  return (
    <form className={c.applyForm} onSubmit={app.submit} noValidate>
      <div className={c.dialogBody}>
        <span className={c.kind}>Apply with CLP</span>
        <h2 className={c.dialogTitle}>{job.title}</h2>
        <div className={c.applyContact}>
          <label className={c.applyField}>
            Your name
            <input type="text" autoComplete="name" maxLength={80} value={form.name} onChange={set('name')} />
          </label>
          <label className={c.applyField}>
            Your e-mail
            <input type="email" autoComplete="email" maxLength={200} value={form.email} onChange={set('email')} />
          </label>
          <label className={c.applyField}>
            <span>
              Your phone <span className={c.optional}>(optional)</span>
            </span>
            <input type="tel" autoComplete="tel" maxLength={40} value={form.phone} onChange={set('phone')} />
          </label>
        </div>
        <ApplyMinor minor={app.minor} guardianName={form.guardianName} guardianEmail={form.guardianEmail} onMinor={app.setMinor} set={set} />
        <ResumeField file={app.resume} onChoose={app.chooseResume} onRemove={app.removeResume} disabled={Boolean(app.busy)} />
        <label className={c.applyField}>
          <span>
            Portfolio or LinkedIn link <span className={c.optional}>(optional)</span>
          </span>
          <input type="url" inputMode="url" placeholder="https://" maxLength={500} value={form.link} onChange={set('link')} />
        </label>
        <label className={c.applyField}>
          Why {job.organization}?
          <textarea rows={4} maxLength={1900} placeholder="A few lines about you and why this role" value={form.note} onChange={set('note')} />
        </label>
        {app.questions.map((q) => (
          <label key={q.id} className={c.applyField}>
            {q.text}
            <input type="text" maxLength={500} value={app.answers[q.id] ?? ''} onChange={app.answer(q.id)} />
          </label>
        ))}
        {app.cover !== 'off' && (
          <label className={c.applyField}>
            <span>
              Cover letter {app.cover === 'optional' && <span className={c.optional}>(optional)</span>}
            </span>
            <textarea rows={5} maxLength={4000} value={form.coverLetter} onChange={set('coverLetter')} />
          </label>
        )}
        <label className={c.applyField}>
          <span>
            Do you need an accommodation? <span className={c.optional}>(optional)</span>
          </span>
          <input type="text" maxLength={300} placeholder="e.g. an interview by video" value={form.accommodation} onChange={set('accommodation')} />
        </label>
        {!app.minor && <SelfIdFields value={app.selfId} onChange={app.setSelfId} />}
        <label className={c.applyField}>
          When can you start?
          <select value={form.start} onChange={set('start')}>
            {JOB_STARTS.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
        <label className={c.applyCheck}>
          <input type="checkbox" checked={app.openToOffers} onChange={(e) => app.setOpenToOffers(e.target.checked)} />
          <span>Open to Offers: let other CLP partners invite me to apply. They see my first name, last initial and this role, never my contact.</span>
        </label>
        {/* A field people don't see: filled in, the request is a bot's. */}
        <input type="text" tabIndex={-1} autoComplete="off" aria-hidden className={c.trap} value={form.website} onChange={set('website')} />
        <span className={c.applyNote}>
          {job.organization} sees your name, contact and answers. They’ll reply in your CLP Messages. No photo, age, criminal-history or salary-history questions.
        </span>
        {app.error && <span className={c.applyError}>{app.error}</span>}
      </div>
      <div className={c.dialogFoot}>
        <button type="button" className={c.applySecondary} onClick={onBack}>
          Back
        </button>
        <button type="submit" className={c.apply} disabled={Boolean(app.busy)}>
          {app.busy === 'uploading' ? 'Uploading Resume…' : app.busy ? 'Sending…' : 'Send Application'}
        </button>
      </div>
    </form>
  );
}
