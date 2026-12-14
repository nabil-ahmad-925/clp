import { mfg } from './manufacturingApi';
import { partnerCall } from './partnerSession';

/**
 * A family's own athlete profiles (clp-api shared/athlete-member.mjs, GET/POST /me/athletes): an adult (18+) runs
 * their own, a parent or guardian adds an under-18. Open to Trials, contact windows, who viewed the profile (names and
 * when only), contact requests and trial invites to answer, and sharing the player file. Never watch lists, ratings or
 * notes.
 */
export type Window = { who: string; open: boolean; rule: string; note: string; date?: string | null; warn?: boolean; guardian?: boolean };
export type SportPick = { sport: string; pos: string; sec: string[]; sportLabel?: string; posLabel?: string };
export type AthleteProfile = {
  id: string;
  version: number;
  name: string;
  born: string;
  age: number;
  grad: number | null;
  sports: SportPick[];
  level: string;
  club: string;
  school: string;
  town: string;
  state: string;
  ncaa: boolean;
  registered: { body: string; club: string } | null;
  /** The athlete's own best result (Find Athletes shows it, unverified, until CLP measures them). */
  best: { label: string; value: string } | null;
  guardian: boolean;
  open: boolean;
  openBy: { name: string; at: string; guardian: boolean } | null;
  shareFile: boolean;
  /** On CLP's public Athletes page (adults only, their own choice, off by default). */
  publicProfile: boolean;
  /** Image rules: an adult's own photo (none for under-18s), and whether partners see it. */
  photo?: { shown: boolean } | null;
  windows: Window[];
  viewedBy: { program: string; last: string }[];
};
export type ContactRequest = {
  id: string;
  version: number;
  athleteId: string;
  athlete: string;
  minor: boolean;
  from: string;
  fromType: string;
  message: string;
  kind: string;
  status: 'waiting' | 'approved' | 'declined' | 'withdrawn';
  to: string;
  cc: string;
  at: string;
  answer: { status: string; note: string; by: string; at: string } | null;
  /** The conversation the family's yes opened (its private link), '' before. */
  link: string;
};
export type TrialInvite = {
  id: string;
  version: number;
  athleteId: string;
  athlete: string;
  minor: boolean;
  status: string;
  guardian: string;
  at: string;
  from: string;
  fromType: string;
  cc: string;
  session: { title: string; kind: string; sport: string; date: string; time: string; place: string; abroad?: boolean; country?: string; adults?: string[]; notes?: string };
  /** A trial abroad's note (FIFA Art. 19 for soccer, the guardian's travel approval otherwise); '' at home. */
  note: string;
  attendance: 'attended' | 'no-show' | null;
};
export type SportRules = Record<string, { label: string; pos: Record<string, string> }>;
export type MyAthletes = {
  profiles: AthleteProfile[];
  requests: ContactRequest[];
  invites: TrialInvite[];
  rules: { minAge: number; sports: SportRules; bodies: { id: string; body: string; sport: string; state: string }[] };
};
export type ProfileInput = {
  name: string;
  born: string;
  grad: string;
  sports: { sport: string; pos: string; sec: string[] }[];
  level: string;
  club: string;
  school: string;
  town: string;
  state: string;
  ncaa: boolean;
  registered: { body: string; club: string } | null;
  best: { label: string; value: string };
};

const base = '/me/athletes';
const post = <T,>(path: string, body: object) => partnerCall<T>(mfg(`${base}${path}`), { method: 'POST', body: JSON.stringify(body) });

export const fetchMyAthletes = () => partnerCall<MyAthletes>(mfg(base));
export const addProfile = (profile: ProfileInput, guardian: boolean) => post<{ profile: AthleteProfile }>('/new', { profile, ...(guardian ? { guardian: true } : { self: true }) });
export const editProfile = (p: AthleteProfile, profile: ProfileInput) => post<{ profile: AthleteProfile }>(`/${p.id}/edit`, { profile, version: p.version });
export const setOpen = (p: AthleteProfile, on: boolean) => post<{ profile: AthleteProfile }>(`/${p.id}/open`, { on, version: p.version });
export const setShare = (p: AthleteProfile, on: boolean) => post<{ profile: AthleteProfile }>(`/${p.id}/share`, { on, version: p.version });
export const setPublic = (p: AthleteProfile, on: boolean) => post<{ profile: AthleteProfile }>(`/${p.id}/public`, { on, version: p.version });
export const removeProfile = (p: AthleteProfile) => post<{ profile: AthleteProfile }>(`/${p.id}/remove`, { version: p.version });
export const answerRequest = (r: ContactRequest, action: 'approve' | 'decline', note: string) => post<{ request: ContactRequest }>(`/requests/${r.id}/${action}`, { note, version: r.version });
export const answerInvite = (i: TrialInvite, action: 'accept' | 'decline') => post<{ invite: TrialInvite }>(`/invites/${i.id}/${action}`, { version: i.version });

/** "Ty P." — how partners see an under-18's name. */
export const shownName = (p: Pick<AthleteProfile, 'name' | 'age'>) => {
  if (p.age >= 18) return p.name;
  const [first, ...rest] = p.name.trim().split(/\s+/);
  return rest.length ? `${first} ${rest.at(-1)![0].toUpperCase()}.` : first;
};

/** The day an under-18 turns 18 (when the profile moves to their own account). */
export const eighteenOn = (born: string) => `${Number(born.slice(0, 4)) + 18}${born.slice(4)}`;

export const blankProfile = (): ProfileInput => ({ name: '', born: '', grad: '', sports: [{ sport: '', pos: '', sec: [] }], level: '', club: '', school: '', town: '', state: '', ncaa: false, registered: null, best: { label: '', value: '' } });
export const inputOf = (p: AthleteProfile): ProfileInput => ({
  name: p.name,
  born: p.born,
  grad: p.grad ? String(p.grad) : '',
  sports: p.sports.map(({ sport, pos, sec }) => ({ sport, pos, sec })),
  level: p.level,
  club: p.club,
  school: p.school,
  town: p.town,
  state: p.state,
  ncaa: p.ncaa,
  registered: p.registered,
  best: p.best ?? { label: '', value: '' },
});

/** Image rules: an adult's photo goes straight to CLP's private bucket, then the profile names it. */
export async function uploadPhoto(p: AthleteProfile, file: File) {
  const { upload } = await post<{ upload: { url: string; headers: Record<string, string>; key: string } }>(`/${p.id}/photo-upload`, { type: file.type, size: file.size });
  const put = await fetch(upload.url, { method: 'PUT', headers: upload.headers, body: file });
  if (!put.ok) throw new Error('The photo didn’t upload. Try again.');
  return post<{ profile: AthleteProfile; photo: { url: string; shown: boolean } | null }>(`/${p.id}/photo`, { key: upload.key, version: p.version });
}
export const setPhotoShown = (p: AthleteProfile, on: boolean) => post<{ profile: AthleteProfile; photo: { url: string; shown: boolean } | null }>(`/${p.id}/photo-show`, { on, version: p.version });
export const removePhoto = (p: AthleteProfile) => post<{ profile: AthleteProfile; photo: null }>(`/${p.id}/photo-remove`, { version: p.version });
export const fetchPhoto = (p: AthleteProfile) => partnerCall<{ photo: { url: string; shown: boolean } | null }>(mfg(`${base}?view=photo&id=${encodeURIComponent(p.id)}`));
