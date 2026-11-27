'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

/** The studio's toast (a few seconds) and the Undo bar after a delete (8 seconds, as the design's d3UndoBar). */
export function useToasts() {
  const [msg, setMsg] = useState('');
  const [bar, setBar] = useState('');
  const t1 = useRef<ReturnType<typeof setTimeout> | null>(null);
  const t2 = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toast = useCallback((m: string) => {
    setMsg(m);
    if (t1.current) clearTimeout(t1.current);
    t1.current = setTimeout(() => setMsg(''), 2600);
  }, []);
  const undoBar = useCallback((m: string) => {
    setBar(m);
    if (t2.current) clearTimeout(t2.current);
    t2.current = setTimeout(() => setBar(''), 8000);
  }, []);
  useEffect(
    () => () => {
      if (t1.current) clearTimeout(t1.current);
      if (t2.current) clearTimeout(t2.current);
    },
    [],
  );
  return { msg, toast, bar, undoBar, closeBar: () => setBar('') };
}
