'use client';

import { useEffect, useRef, useState } from 'react';
import type { Sel } from '../../types';
import type { Ctx3D } from '../types';
import type { Viewer3D, ViewName } from '../viewer';

/**
 * The viewer's life (the design's v3Sync): the 3D code loads when first shown, the viewer lives in its host while the
 * component is mounted, and each change of choices is shown (rebuilt a moment later). `none`: no WebGL here (or it was
 * lost), so the 2D preview shows instead.
 */
type Phase = 'load' | 'ready' | 'none';
const sigOf = (type: string, s: Sel, ctx: Ctx3D) => {
  try {
    return `${type}|${JSON.stringify(s, (_k, v) => (typeof v === 'string' && v.length > 200 ? `${v.length}:${v.slice(-40)}` : v))}|${ctx.ups.map((u) => `${u.id}:${u.src.length}`).join(',')}|${ctx.logo ?? ''}`;
  } catch {
    return String(Date.now());
  }
};

export function useViewer3D(type: string, s: Sel, ctx: Ctx3D) {
  const host = useRef<HTMLDivElement>(null);
  const v = useRef<Viewer3D | null>(null);
  const models = useRef<Record<string, import('../types').Model3D>>({});
  const [phase, setPhase] = useState<Phase>('load');
  const [busy, setBusy] = useState(false);
  const [view, setView] = useState<ViewName | null>(null);
  const [auto, setAutoS] = useState(false);
  useEffect(() => {
    let live = true;
    import('../load')
      .then((m) => {
        if (!live || !host.current) return;
        if (!m.webglOk()) return setPhase('none');
        try {
          v.current = new m.Viewer3D(host.current, { busy: (b) => live && setBusy(b), lost: () => live && setPhase('none') });
          models.current = m.MODELS3D;
          setPhase('ready');
        } catch {
          setPhase('none');
        }
      })
      .catch(() => live && setPhase('none'));
    return () => {
      live = false;
      v.current?.destroy();
      v.current = null;
    };
  }, []);
  // Runs on every new choice object; the viewer skips a build when the signature is the same.
  const sig = sigOf(type, s, ctx);
  useEffect(() => {
    const M = models.current[type];
    if (phase === 'ready' && v.current && M) v.current.show(M, s, ctx, sig);
  }, [phase, type, sig, s, ctx]);
  return {
    host,
    phase,
    busy,
    view,
    auto,
    go: (x: ViewName) => (v.current?.go(x), setView(x), setAutoS(false)),
    reset: () => (v.current?.home(), setView(null), setAutoS(false)),
    setAuto: (on: boolean) => (v.current?.setAuto(on), setAutoS(on)),
    snap: () => v.current?.snap() ?? '',
    size: () => v.current?.size(),
  };
}
