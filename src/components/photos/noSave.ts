import type { SyntheticEvent } from 'react';

/**
 * The design's "no right-click save" on a photographer's previews: right-click and drag do nothing on a photo (the
 * rest of the page works as usual). A photo that's free has its own Download button.
 */
export function noSave(e: SyntheticEvent) {
  if ((e.target as HTMLElement).tagName === 'IMG') e.preventDefault();
}
