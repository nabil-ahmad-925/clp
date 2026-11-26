'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import r from './reviews.module.css';

/** The reviews' dialogs (the design's .rvm): a title, the body, the buttons; Escape or the backdrop closes it. */
export default function Modal({ title, children, foot, onClose, wide = false }: { title: string; children: ReactNode; foot?: ReactNode; onClose: () => void; wide?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    box.current?.focus();
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [onClose]);
  return createPortal(
    <div className={r.scrim} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={box} tabIndex={-1} className={r.modal} data-wide={wide} role="dialog" aria-modal="true" aria-label={title}>
        <div className={r.modalHead}>
          <h2>{title}</h2>
          <button type="button" aria-label="Close" onClick={onClose}>
            ×
          </button>
        </div>
        <div className={r.modalBody}>{children}</div>
        {foot && <div className={r.modalFoot}>{foot}</div>}
      </div>
    </div>,
    document.body,
  );
}
