'use client';

import { useState, type ChangeEvent, type FormEvent } from 'react';
import type { Job } from '@/content/jobs';
import { type SelfId, linkParts, saveSelfId, setOpenToOffers } from '@/content/jobApplication';
import { MAX_RESUME_BYTES, RESUME_TYPES, applyToJob, saveConversation, sitePath, uploadResume } from '@/content/messages';
import { partnerUser } from '@/content/partnerSession';

/** "When can you start?" (the API's choices). */
export const JOB_STARTS = [
  { id: 'now', label: 'Right away' },
  { id: '2weeks', label: 'In 2 weeks' },
  { id: 'month', label: 'Next month' },
] as const;

/** What the resume field takes (the file picker's filter): PDF or Word. */
export const RESUME_ACCEPT = '.pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document';

/** A file's size as people read it: "820 KB", "2.4 MB". */
export const fileSize = (bytes: number) => (bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`);

/**
 * "Apply with CLP" on a partner's job (their page's Jobs, the Jobs & Internships board): the form's state and its
 * sending. A resume (PDF or Word, 10 MB at most) is checked when chosen and uploaded when the application is sent, then
 * sent with it. The application is a conversation with the partner on CLP Messages: its page (/messages/?thread=…) is
 * kept on this device, and `sent` opens it.
 */
export function useJobApplication(job: Job, partnerName: string) {
  // Signed in on the site: their name and e-mail start filled in (still theirs to change). The form opens on a click, so
  // this runs in the browser only.
  const [form, setForm] = useState(() => {
    const me = partnerUser();
    return { name: me?.name ?? '', email: me?.email ?? '', phone: '', link: '', note: '', start: 'now', coverLetter: '', accommodation: '', website: '', guardianName: '', guardianEmail: '' };
  });
  const [minor, setMinor] = useState(false);
  // The poster's quick questions, answered by id.
  const [answers, setAnswers] = useState<Record<string, string>>({});
  // Open to Offers (the CLP Network): other partners may invite them; off unless they tick it.
  const [openToOffers, setOpenToOffersOn] = useState(false);
  // Voluntary self-ID (adults): sent after the application, apart from it.
  const [selfId, setSelfId] = useState<SelfId>({ gender: '', race: '' });
  const questions = job.questions ?? [];
  const cover = job.coverLetter ?? 'optional';
  const [resume, setResume] = useState<File | null>(null);
  // What's being sent: the resume first (when there is one), then the application.
  const [busy, setBusy] = useState<'' | 'uploading' | 'sending'>('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState<{ path: string; already: boolean } | null>(null);
  const set = (key: keyof typeof form) => (e: { target: { value: string } }) => setForm({ ...form, [key]: e.target.value });
  const chooseResume = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    // The same file can be chosen again after it's removed.
    e.target.value = '';
    if (!file) return;
    const word = /\.(pdf|docx?)$/i.test(file.name);
    if (!RESUME_TYPES.includes(file.type) && !word) return setError('Choose your resume as a PDF or Word file.');
    if (file.size > MAX_RESUME_BYTES) return setError('Your resume must be 10 MB or smaller.');
    setError('');
    setResume(file);
  };
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (!form.name.trim() || !form.email.trim() || !form.note.trim()) return setError('Add your name, your e-mail and a few lines about you, please.');
    if (questions.some((q) => !answers[q.id]?.trim())) return setError('Answer each of the quick questions, please.');
    if (cover === 'required' && !form.coverLetter.trim()) return setError('This role asks for a cover letter.');
    if (minor && (!form.guardianName.trim() || !form.guardianEmail.trim())) return setError('Add your guardian’s name and e-mail, please.');
    setError('');
    try {
      let uploaded;
      if (resume) {
        setBusy('uploading');
        // A Word file some browsers don't type: typed from its name.
        const typed = resume.type || (/\.pdf$/i.test(resume.name) ? RESUME_TYPES[0] : /\.docx$/i.test(resume.name) ? RESUME_TYPES[2] : RESUME_TYPES[1]);
        uploaded = await uploadResume(job.id, resume.type ? resume : new File([resume], resume.name, { type: typed }));
      }
      setBusy('sending');
      const { guardianName, guardianEmail, ...fields } = form;
      const r = await applyToJob({
        jobId: job.id,
        ...fields,
        ...(minor ? { minor: true, guardian: { name: guardianName.trim(), email: guardianEmail.trim() } } : {}),
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        link: form.link.trim(),
        note: form.note.trim(),
        coverLetter: cover === 'off' ? '' : form.coverLetter.trim(),
        accommodation: form.accommodation.trim(),
        answers: questions.map((q) => ({ id: q.id, text: (answers[q.id] ?? '').trim() })),
        resume: uploaded,
      });
      const path = sitePath(r.link);
      if (!minor && (selfId.gender || selfId.race)) {
        const { id, t } = linkParts(r.link);
        // Optional and apart from the application: a failure here never undoes it.
        await saveSelfId(id, t, selfId).catch(() => {});
      }
      if (openToOffers && !r.already) {
        const { id, t } = linkParts(r.link);
        // The application is sent either way; Open to Offers can be turned on later from the conversation.
        await setOpenToOffers(id, t, true).catch(() => {});
      }
      saveConversation({ path, name: partnerName, subject: `Application · ${job.title}`, at: new Date().toISOString() });
      setSent({ path, already: Boolean(r.already) });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send. Try again.');
    } finally {
      setBusy('');
    }
  };
  const answer = (id: string) => (e: { target: { value: string } }) => setAnswers((a) => ({ ...a, [id]: e.target.value }));
  return { form, set, minor, setMinor, openToOffers, setOpenToOffers: setOpenToOffersOn, selfId, setSelfId, questions, answers, answer, cover, resume, chooseResume, removeResume: () => setResume(null), busy, error, sent, submit };
}
