'use client';

import { createContext, useContext, type ReactNode } from 'react';

/** A directory with a Saved view: its hearts' note offers View Saved, which opens it. */
const Scope = createContext<(() => void) | undefined>(undefined);

export const useSavedView = () => useContext(Scope);

export default function SavedScope({ onView, children }: { onView?: () => void; children: ReactNode }) {
  return <Scope.Provider value={onView}>{children}</Scope.Provider>;
}
