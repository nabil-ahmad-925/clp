import type { WsItem } from '@/content/wholesale';
import type { StudioData } from '../studio/engine/types';
import type { BPrice } from './engine/price';
import type { DrawCtx } from './engine/model';
import type { BuilderDef } from './types';
import type { BuilderState } from './useBuilderState';

/** What every part of the builder reads: the builder, the item, the studio library (fonts, graphics), the state. */
export type BCtx = {
  T: BuilderDef;
  item: WsItem;
  data: StudioData;
  st: BuilderState;
  draw: DrawCtx;
  price: BPrice;
  /** A partner sees prices; a guest is quoted (the design). */
  partner: boolean;
  /** The partner's approved logos (their brand kit) for a crest. */
  logos: { label: string; src: string }[];
  /** Who it's for: the partner's name and logo (the tent prints them), empty for a guest. */
  brand: { name: string; logo: string };
  /** Uploads a picked file (partner: to CLP's media, guest: kept in this browser until the request). */
  upload: (file: File) => Promise<{ id: string; file: string; src: string } | null>;
  uploading: boolean;
  uploadError: string;
  toast: (m: string) => void;
  unit: string;
  finish: () => void;
};
