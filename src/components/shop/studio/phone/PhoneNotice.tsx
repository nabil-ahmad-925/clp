'use client';

import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import p from './phone.module.css';

/** On a phone the studio doesn't open: this says it works on a tablet or computer. Escape or the backdrop closes it. */
export default function PhoneNotice({ onClose }: { onClose: () => void }) {
  const ok = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    ok.current?.focus();
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [onClose]);
  return createPortal(
    <div className={p.scrim} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={p.box} role="dialog" aria-modal="true" aria-labelledby="phone-studio-title">
        <span className={p.icon} aria-hidden>
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="4" width="20" height="13" rx="2" />
            <path d="M8 21h8M12 17v4" />
          </svg>
        </span>
        <h2 id="phone-studio-title">Design on a Tablet or Computer</h2>
        <p>The design studio needs a bigger screen. Open this page on a tablet or computer to design your item.</p>
        <p>On your phone you can still request a quote, and our designers will send you a free proof.</p>
        <button ref={ok} type="button" onClick={onClose}>
          Got It
        </button>
      </div>
    </div>,
    document.body,
  );
}
