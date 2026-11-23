import { useEffect, useRef, type RefObject } from 'react';

/** Where the page scrolls so its tabs sit right under the site header. */
function tabsTop(tabs: HTMLElement) {
  const header = document.getElementById('site-header')?.offsetHeight ?? 0;
  return tabs.getBoundingClientRect().top + window.scrollY - header;
}

/**
 * The partner page's scrolling to its tabs. A link to one of them ("Visit Store" is #shop) opens on that tab, under the
 * hero, once it has something to show (`linked`: that tab is the one shown). `toTabs` scrolls back up to the tabs from
 * further down the page.
 */
export function useTabScroll(tabsRef: RefObject<HTMLElement | null>, linked: boolean) {
  const arrived = useRef(false);
  useEffect(() => {
    if (!linked || arrived.current || !tabsRef.current) return;
    arrived.current = true;
    window.scrollTo({ top: tabsTop(tabsRef.current), behavior: 'instant' });
  }, [linked, tabsRef]);

  return () => {
    arrived.current = true;
    if (!tabsRef.current) return;
    const top = tabsTop(tabsRef.current);
    if (window.scrollY > top) window.scrollTo({ top, behavior: 'smooth' });
  };
}
