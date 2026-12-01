'use client';

import { useEffect, useId, useRef, useState } from 'react';
import type { Provider } from '@/content/types';
import ProviderShield, { PROVIDER_TAGS } from './ProviderShield';
import styles from './ListingCardTags.module.css';

/**
 * The provider's tag on a card's photo (none on built-in cards): its shield in a white circle, its name and a few
 * words in a tooltip on hover or focus. A tap opens the tooltip without opening the card, and a tap elsewhere or
 * Escape closes it (phones have no hover). `inLink`: on a card that is itself a link (a partner's card), a label with the
 * tooltip on hover, since a button can't sit in a link (a tap opens the card). `className` places it on such a card.
 */
export function ProviderBadge({ provider, inLink, className = '' }: { provider?: Provider; inLink?: boolean; className?: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLButtonElement>(null);
  const tipId = useId();
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const escape = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', away);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', away);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);
  const tag = provider && PROVIDER_TAGS[provider];
  if (!provider || !tag) return null;
  const tip = (
    <span className={styles.tip} role="tooltip" id={tipId}>
      <strong>{tag.name}</strong>
      <span>{tag.note}</span>
    </span>
  );
  if (inLink) {
    return (
      <>
        <span className={`${styles.tag} ${className}`} role="img" aria-label={tag.name}>
          <ProviderShield provider={provider} />
        </span>
        {tip}
      </>
    );
  }
  return (
    <>
      <button
        ref={ref}
        type="button"
        className={`${styles.tag} ${className}`}
        aria-label={tag.name}
        aria-describedby={tipId}
        aria-expanded={open}
        onClick={(e) => {
          e.stopPropagation();
          setOpen((o) => !o);
        }}
      >
        <ProviderShield provider={provider} />
      </button>
      {tip}
    </>
  );
}
