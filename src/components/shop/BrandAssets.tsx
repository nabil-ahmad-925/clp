'use client';

import { useState, type ChangeEvent } from 'react';
import { ASSET_STATUS, type WsAsset } from '@/content/wholesale';
import type { StudioBrand } from './useStudio';
import { uploadAsset, type Wholesale } from './wholesaleStore';
import { AssetMark } from './WsMock';
import w from './wholesale.module.css';

export const ACCEPT = 'image/png,image/jpeg,image/webp,image/svg+xml';

export function AssetStatus({ status }: { status: WsAsset['status'] }) {
  const [label, fg, bg] = ASSET_STATUS[status];
  return (
    <span className={w.status} style={{ color: fg, background: bg }}>
      {label}
    </span>
  );
}

/** An asset to pick (the board's 52 px chip): its mark (`size`: the product page's is 40 px), name and status. */
export function AssetChip({ a, on, onPick, size }: { a: WsAsset; on: boolean; onPick: () => void; size?: number }) {
  return (
    <button type="button" className={w.assetChip} aria-pressed={on} onClick={onPick}>
      <AssetMark a={a} size={size} />
      <span className={w.assetText}>
        <span>{a.name}</span>
        <AssetStatus status={a.status} />
      </span>
    </button>
  );
}

/**
 * Uploads a file as new art (waiting for approval) and uses it: a partner's goes to CLP's media, a guest's is kept in
 * this browser. `onAdded` gets the new asset (the item page puts it on the spot being designed).
 */
export function useUpload(studio: StudioBrand, ws: Wholesale, onAdded?: (a: WsAsset) => void) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const upload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file) await uploadFile(file);
  };
  /** A file picked or dropped (the item page's Upload a New Logo box). */
  const uploadFile = async (file: File) => {
    setBusy(true);
    setError('');
    try {
      const a = await uploadAsset(file, await studio.upload(file));
      ws.addUpload(a);
      onAdded?.(a);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add that file. Try a PNG, JPG or SVG.');
    } finally {
      setBusy(false);
    }
  };
  return { upload, uploadFile, busy, error };
}
