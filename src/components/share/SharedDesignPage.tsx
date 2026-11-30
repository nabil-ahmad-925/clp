'use client';
/* eslint-disable @next/next/no-img-element -- the design's mockups, as uploaded. */

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { shopHref } from '@/content/storefront';
import { ROLE_WORDS, type SharedDesign } from '@/content/wsShare';
import { carry } from '../shop/studio/carry';
import { studioData } from '../shop/item/studioPayload';
import Comments from './Comments';
import { useSharedDesign } from './useSharedDesign';
import s from './share.module.css';

/**
 * A shared studio design (/design/?s=<token>, from Share this design): its views as mockups, who shared it, and what
 * the viewer may do: the owner opens it in the studio; an editor makes their own copy to edit; comments when on. No
 * prices: they show only to partners on their own designs.
 */
const day = (iso: string) => (iso ? new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '');

function Actions({ d }: { d: SharedDesign }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [why, setWhy] = useState('');
  const copy = async () => {
    setBusy(true);
    setWhy('');
    try {
      const data = await studioData(d.itemId);
      if (!carry(d.itemId, data.areas.views, d.studio.doc)) throw new Error('Your browser blocked it. Allow site storage and try again.');
      router.push(shopHref({ view: 'bulk', item: d.itemId, studio: '1' }));
    } catch (e) {
      setWhy(e instanceof Error ? e.message : 'Could not open the studio. Try again.');
      setBusy(false);
    }
  };
  return (
    <div className={s.acts}>
      {d.role === 'owner' ? (
        <Link className={s.dark} href={shopHref({ view: 'bulk', item: d.itemId, studio: d.designId || '1' })}>
          Open in Studio
        </Link>
      ) : d.role === 'edit' ? (
        <button type="button" className={s.dark} disabled={busy} onClick={() => void copy()}>
          {busy ? 'Opening…' : 'Make My Own Copy to Edit'}
        </button>
      ) : null}
      <Link className={s.light} href={shopHref({ view: 'bulk', item: d.itemId })}>
        View the Product
      </Link>
      {why && <p className={s.err}>{why}</p>}
    </div>
  );
}

export default function SharedDesignPage() {
  const token = useSearchParams().get('s') ?? '';
  const { state, signedIn, retry, comment } = useSharedDesign(token);
  if (state.k === 'loading') {
    return (
      <main data-header-tone="dark" className={s.page} aria-busy="true">
        <div className={s.sk} style={{ width: 160, height: 14 }} />
        <div className={s.sk} style={{ width: '50%', height: 40, marginTop: 14 }} />
        <div className={s.grid}>
          {[0, 1].map((i) => (
            <div key={i} className={s.sk} style={{ aspectRatio: '1 / 1' }} />
          ))}
        </div>
      </main>
    );
  }
  if (state.k !== 'ready') {
    const [title, line] =
      state.k === 'signin' ? ['Sign In to Open This Design', 'It was shared with a CLP account. Sign in with the email it was sent to, then open this link again.'] : state.k === 'none' ? ['You Can’t Open This Design', state.why] : ['The Design Didn’t Load', state.why];
    return (
      <main data-header-tone="dark" className={s.page}>
        <div className={s.box}>
          <h1>{title}</h1>
          <p>{line}</p>
          {state.k === 'signin' && !signedIn && (
            <Link className={s.dark} href="/sign-in/">
              Sign In
            </Link>
          )}
          {state.k === 'error' && (
            <button type="button" className={s.dark} onClick={() => void retry()}>
              Try Again
            </button>
          )}
        </div>
      </main>
    );
  }
  const d = state.d;
  return (
    <main data-header-tone="dark" className={s.page}>
      <span className={s.eyebrow}>SHARED DESIGN</span>
      <h1 className={s.title}>{d.name}</h1>
      <p className={s.sub}>
        {d.itemName ? `${d.itemName} · ` : ''}Shared by {d.owner}
        {d.picturesAt || d.updatedAt ? ` · as of ${day(d.picturesAt || d.updatedAt)}` : ''} · {d.role === 'owner' ? 'You own it' : ROLE_WORDS[d.role]}
      </p>
      <Actions d={d} />
      {d.mockups.length ? (
        <div className={s.grid}>
          {d.mockups.map((m) => (
            <figure key={m.url} className={s.view}>
              <img src={m.url} alt={`${d.name}, ${m.view}`} />
              <figcaption>{m.view}</figcaption>
            </figure>
          ))}
        </div>
      ) : (
        <p className={s.sub}>Pictures of this design show once its owner opens Share in the studio again.</p>
      )}
      {(d.canComment || d.comments.length > 0) && <Comments d={d} comment={comment} />}
    </main>
  );
}
