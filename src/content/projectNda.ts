import { mfg } from './manufacturingApi';
import { call } from './partnerPages';

/**
 * CLP's NDA for custom projects (clp-api shared/project.mjs, GET /custom-project-nda): the text the client reads and
 * e-signs, and its version (the signature names it). Empty text: CLP sends its NDA itself before anything goes to makers.
 */
export type ProjectNda = { text: string; version: number };
export const fetchNda = () => call<{ nda: ProjectNda }>(mfg('/custom-project-nda')).then((r) => r.nda);

/** A custom project as the API takes it (shared/project.mjs validateProject). */
export type ProjectFileIn = { kind: 'sketch' | 'photo' | 'techpack' | 'sample'; name: string; data?: string; link?: string };
export type ProjectInput = {
  purpose: string;
  reorders: string;
  materials: string;
  colors: string;
  sizes: string;
  dims: string;
  branding: { kind: 'kit' | 'upload' | 'none'; logo?: string };
  path: 'sample' | 'production';
  approver: { name: string; email: string; role: string };
  refs: string[];
  files: ProjectFileIn[];
  nda: { wanted: boolean; name?: string; agreed?: boolean; version?: number };
};
