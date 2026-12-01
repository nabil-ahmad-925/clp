'use client';

import { useEffect, useRef } from 'react';
import s from './member.module.css';
import p from './page.module.css';

/** An are-you-sure pop-up (a native dialog: focus stays inside, Esc closes it). */
export default function ConfirmDialog({ title, text, confirm, busy, error, onConfirm, onClose }: { title: string; text: string; confirm: string; busy?: boolean; error?: string; onConfirm: () => void; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);
  return (
    <dialog ref={ref} className={p.dialog} onClose={onClose} aria-labelledby="confirm-title">
      <h2 id="confirm-title">{title}</h2>
      <p>{text}</p>
      {error && (
        <p className={p.dialogError} role="alert">
          {error}
        </p>
      )}
      <div className={p.dialogFoot}>
        <button type="button" className={s.secondary} onClick={() => ref.current?.close()} disabled={busy}>
          Keep It
        </button>
        <button type="button" className={s.primary} onClick={onConfirm} disabled={busy} aria-busy={busy || undefined}>
          {confirm}
        </button>
      </div>
    </dialog>
  );
}
