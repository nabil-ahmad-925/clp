'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { WsItem } from '@/content/wholesale';
import type { StudioData } from '../studio/engine/types';
import type { StudioBrand } from '../useStudio';
import type { BCtx } from './ctx';
import { fontCssOf } from './jacket/fonts';
import { defaultsFor, fitFor, priceFor, unitOf } from './engine/model';
import s from './builder.module.css';
import { bx } from './ui/cx';
import Center from './ui/Center';
import Nav from './ui/Nav';
import Panel from './ui/Panel';
import Top from './ui/Top';
import type { BuilderDef } from './types';
import type { BuilderSave } from './useBuilderSave';
import { useBuilderState, type BuilderDoc } from './useBuilderState';

/**
 * The builder once its data is in (the design's #bd18): top bar, steps, preview and options. Each real change is kept
 * a moment later (useBuilderSave); finishing (Request a Quote) hands the design to the item page.
 */
export type BuilderFinish = { doc: BuilderDoc; T: BuilderDef };
type Props = { T: BuilderDef; item: WsItem; data: StudioData; brand: StudioBrand; save: BuilderSave; onFinish: (f: BuilderFinish) => void; onClose: () => void };

function useToast() {
  const [msg, setMsg] = useState('');
  const t = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toast = useCallback((m: string) => {
    setMsg(m);
    if (t.current) clearTimeout(t.current);
    t.current = setTimeout(() => setMsg(''), 2800);
  }, []);
  useEffect(() => () => void (t.current && clearTimeout(t.current)), []);
  return { msg, toast };
}

export default function BuilderBody({ T, item, data, brand, save, onFinish, onClose }: Props) {
  const { msg, toast } = useToast();
  const start = useMemo<BuilderDoc>(() => {
    const d = save.doc && save.doc.tid === T.id ? save.doc : null;
    const sel = d ? fitFor(T, d.sel) : defaultsFor(T);
    // No longer made to measure: back to a count per size.
    if (sel.rmode === 'mtm' && !data.measure) sel.rmode = 'sizes';
    return { tid: T.id, sel, ups: d?.ups ?? [], step: d?.step || T.steps[0].id, visited: d?.visited ?? [] };
  }, [T, save.doc, data.measure]);
  const st = useBuilderState(T, start, toast);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const upload = useCallback(
    async (file: File) => {
      setUploadError('');
      if (!/^image\//.test(file.type)) return setUploadError('Use a PNG, JPG, WebP or SVG image.'), null;
      if (file.size > 15_000_000) return setUploadError('That image is over 15 MB. Use a smaller one.'), null;
      setUploading(true);
      try {
        const src = await brand.upload(file);
        const u = { id: `u${Date.now().toString(36)}`, file: file.name.replace(/\.[^.]+$/, '').slice(0, 40) || 'Upload', src };
        st.addUpload(u);
        return u;
      } catch (e) {
        setUploadError(e instanceof Error ? e.message : 'Could not add that image. Try again.');
        return null;
      } finally {
        setUploading(false);
      }
    },
    [brand, st],
  );
  // Keep each real change (never the first draw).
  const opened = useRef('');
  const { keep } = save;
  const docJson = JSON.stringify(st.doc);
  useEffect(() => {
    if (!opened.current) opened.current = docJson;
    if (docJson !== opened.current) keep(JSON.parse(docJson));
  }, [docJson, keep]);
  const c: BCtx = {
    T,
    item,
    data,
    st,
    draw: { fontCss: fontCssOf(data.library.fonts), graphics: data.library.graphics, ups: st.ups, uid: 'bd', fonts: data.library.fonts },
    price: priceFor(T, st.sel, item, st.ups),
    partner: brand.partner,
    logos: brand.partner ? brand.kit.logos.filter((l) => /^https:/.test(l.src)) : [],
    brand: brand.partner ? { name: brand.name, logo: brand.kit.logos.find((l) => /^https:/.test(l.src))?.src ?? (/^https:/.test(brand.logo) ? brand.logo : '') } : { name: '', logo: '' },
    upload,
    uploading,
    uploadError,
    toast,
    unit: unitOf(T),
    finish: () => onFinish({ doc: st.doc, T }),
  };
  return (
    <div className={s.root} role="dialog" aria-modal="true" aria-label={`Product builder · ${item.name}`}>
      <Top name={item.name} saved={save.saved} error={save.error} quote={c.finish} close={onClose} />
      <Nav c={c} />
      <Center c={c} />
      <Panel c={c} />
      {msg && (
        <div className={bx('toast')} role="status" aria-live="polite">
          {msg}
        </div>
      )}
    </div>
  );
}
