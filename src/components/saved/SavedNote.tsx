'use client';

import { useEffect } from 'react';
import { addSaved } from './savedStore';
import { hideNote, useNote } from './noteStore';
import s from './saved.module.css';

/** The hearts' note, at the foot of the screen for a moment (a little longer with its button). Mounted once, in the root layout. */
export default function SavedNote() {
  const note = useNote();
  const action = note.undo ? 'Undo' : note.view ? 'View Saved' : '';
  useEffect(() => {
    if (!note.text) return;
    const timer = window.setTimeout(() => hideNote(note.n), action ? 4000 : 2400);
    return () => window.clearTimeout(timer);
  }, [note, action]);
  if (!note.text) return null;
  return (
    <div className={s.toast} role="status">
      {note.text}
      {action && (
        <button
          type="button"
          className={s.toastAction}
          onClick={() => {
            if (note.undo) addSaved(note.undo.kind, note.undo.id);
            else note.view?.();
            hideNote(note.n);
          }}
        >
          {action}
        </button>
      )}
    </div>
  );
}
