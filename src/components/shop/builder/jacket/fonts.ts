import { fontOf } from '../../studio/engine/text';
import type { Font } from '../../studio/engine/types';

/** The drawing's font lookup from the studio library's fonts (the font's CSS family, falling back as the studio does). */
export const fontCssOf = (fonts: Font[]) => (id: string) => fontOf(fonts, id)?.css ?? 'Graduate, Rockwell, serif';
