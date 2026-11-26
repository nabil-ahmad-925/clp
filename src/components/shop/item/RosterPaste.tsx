'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ROSTER_MAX, readRoster, type RosterRead } from '@/content/wsRoster';
import r from './roster.module.css';

/**
 * "Paste or upload your roster" (the design's): one player per line, Name, Number, Size, straight from a spreadsheet or a
 * CSV file. Using it fills the size grid and keeps the names and numbers for the studio.
 */
export default function RosterPaste({ sizes, onUse, onClose }: { sizes: string[]; onUse: (read: RosterRead) => void; onClose: () => void }) {
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const area = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    area.current?.focus();
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [onClose]);
  const file = (f: File | undefined) => {
    if (!f) return;
    if (f.size > 1_000_000) return setError(`“${f.name}” is too big for a roster. Save it as a CSV and try again.`);
    const rd = new FileReader();
    rd.onload = () => (setText(String(rd.result).split(/\r?\n/).slice(0, ROSTER_MAX).join('\n')), setError(''));
    rd.onerror = () => setError(`We couldn’t read “${f.name}”. Save it as a CSV and try again.`);
    rd.readAsText(f);
  };
  const use = () => {
    const read = readRoster(text, sizes);
    if (!read.read) return setError('Nothing to read yet. Paste one player a line: Name, Number, Size.');
    onUse(read);
  };
  return createPortal(
    <div className={r.scrim} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={r.box} role="dialog" aria-modal="true" aria-labelledby="ws-roster">
        <div className={r.head}>
          <h2 id="ws-roster">Paste or Upload Your Roster</h2>
          <button type="button" aria-label="Close" onClick={onClose}>
            ×
          </button>
        </div>
        <p className={r.note}>
          One player per line: <b>Name, Number, Size</b>. Copy straight from a spreadsheet. We count sizes for you and keep the names and numbers for the design studio.
        </p>
        <textarea ref={area} className={r.area} rows={9} value={text} onChange={(e) => setText(e.target.value)} placeholder={'Ana Silva, 7, YM\nBen Okafor, 10, M\nChris Lee, 4, L'} aria-label="Roster" />
        <div className={r.row}>
          <label className={r.upload}>
            Upload a CSV
            <input type="file" accept=".csv,.txt,text/csv,text/plain" hidden onChange={(e) => (file(e.target.files?.[0]), (e.target.value = ''))} />
          </label>
          <span>Sizes we read: {sizes.join(', ')}</span>
        </div>
        {error && (
          <span className={r.error} role="alert">
            {error}
          </span>
        )}
        <div className={r.foot}>
          <button type="button" className={r.light} onClick={onClose}>
            Cancel
          </button>
          <button type="button" className={r.dark} onClick={use}>
            Use Roster
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
