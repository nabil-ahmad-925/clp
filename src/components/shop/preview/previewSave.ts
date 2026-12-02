import type { StudioSave } from '../studio/useStudioSave';

/** The preview keeps nothing: no draft in this browser, no saved design. The studio's save, doing nothing. */
export const PREVIEW_SAVE: StudioSave = {
  doc: null,
  keep: () => {},
  flush: async () => {},
  saved: 0,
  loading: false,
  error: '',
  list: [],
  listLoading: false,
  refresh: () => {},
  remove: async () => {},
  current: '',
};
