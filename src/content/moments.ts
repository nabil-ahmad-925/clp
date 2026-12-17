import reports from './data/momentReports.json';
import { daysUntil } from './days';
import { mfg } from './manufacturingApi';
import { partnerCall } from './partnerSession';
import { sendPhotos, type PhotoFileSize, type PhotoUploadTarget, type UploadProgress, type UploadedPhoto } from './photoUpload';

/**
 * Moments (the Photos, Video & Moments design; the API's moments Lambda): albums a club, team, organization or event
 * host shares with its members by a code. A signed-in member joins with the code, sees the album as its own people do,
 * and adds their photos while the host has adding open (they wait for the host's review when it's on).
 */
export type MomentAlbum = {
  id: string;
  name: string;
  sportName: string;
  categoryName: string;
  eventDate: string;
  eventEndDate?: string;
  city: string;
  venue: string;
  /** The host (or the photographer the host named). */
  by: string;
  ownerName: string;
  count: number;
  cover: string;
  preview: string;
  closed: boolean;
  canAdd: boolean;
  /** Who adds photos: the host's staff, players' families (who confirm it once) or anyone with the code. */
  adding: 'staff' | 'families' | 'code';
  /** They confirmed they're a player's family (asked when only families add). */
  family: boolean;
  /** The host offers Print-Ready photos and prints (on unless turned off). */
  prints: boolean;
  review: boolean;
  addingUntil?: string;
  joinedAt: string;
  /** They accepted the community-sharing terms (asked before their first photos). */
  agreed: boolean;
  /** The host's page name and logo, when the host shows their brand (their Moments Settings). */
  host?: { name: string; logo?: string };
  /** The design's auto-delete: when the album and its photos are deleted, `keepDays` after the event. */
  deletesAt?: string;
  keepDays?: number;
  /** How many joined, and the member's own name (on the previews of others' photos). */
  members: number;
  me: string;
  /** Others' photos since they last opened it (the list only). */
  newCount?: number;
};
export type MomentList = { items: MomentAlbum[]; categories: { slug: string; count: number }[]; total: number };
/** The design's reactions, one per member on a photo. */
export const REACTIONS = { heart: '❤️', clap: '👏', ball: '⚽', fire: '🔥' } as const;
export type Reaction = keyof typeof REACTIONS;
export type MomentPhoto = {
  id: string;
  width: number;
  height: number;
  thumb: string;
  web: string;
  print: boolean;
  takenAt?: string;
  description?: string;
  /** Who added it: a member's name, else the host's. */
  by: string;
  /** They added it. */
  addedByMe: boolean;
  /** The people they tagged in it ("me" or a household kid's id): only they see these. */
  tags: string[];
  /** Theirs to download: they added it, or tagged themselves or their kid in it (content/momentDownloads). */
  downloadable: boolean;
  /** The host's ask to feature it on their page or social (only on a photo they added), and the host's name. */
  feature?: 'asked' | 'allowed' | 'declined' | 'withdrawn';
  featureBy?: string;
  reactions: Record<Reaction, number>;
  /** The member's own reaction. */
  mine?: Reaction;
  comments: number;
  /** They hid it from the album's other members (Hide My Child); they still see it. */
  hiddenByMe: boolean;
};
export type MomentComment = { id: string; name: string; text: string; at: string; mine: boolean };
/** The album's filters: every photo, Print-Ready, the ones they added, and those they tagged one of their people in. */
export type MomentShow = 'all' | 'prints' | 'mine' | 'with';
/** Who a member may tag: themselves ("me", "You") and their household's kids; how many photos they tagged each in. */
export type MomentPerson = { person: string; name: string; tagged: number };
export type MomentPage = {
  item: MomentAlbum;
  photos: MomentPhoto[];
  page: number;
  limit: number;
  total: number;
  pages: number;
  /** Their own photos: how many they added, and those still waiting for the host. */
  mine: { added: number; waitingTotal: number; waiting: { id: string; thumb: string }[] };
  people: MomentPerson[];
};

const base = '/me/moments';
const post = <T,>(path: string, body: object = {}) => partnerCall<T>(mfg(`${base}${path}`), { method: 'POST', body: JSON.stringify(body) });

/** The member's albums, searched and filtered by the API; their categories (the chips) and how many in all. */
export const fetchMyMoments = (q: { q?: string; category?: string } = {}) =>
  partnerCall<MomentList>(mfg(`${base}?${new URLSearchParams(Object.entries(q).filter(([, v]) => v) as [string, string][])}`));
export const joinMoment = (code: string) => post<{ item: MomentAlbum }>('/join', { code }).then((r) => r.item);
export const fetchMoment = (id: string, q: { page: number; limit: number; show: MomentShow; person?: string }) =>
  partnerCall<MomentPage>(mfg(`${base}/${encodeURIComponent(id)}?${new URLSearchParams({ page: String(q.page), limit: String(q.limit), show: q.show, ...(q.show === 'with' && q.person ? { person: q.person } : {}) })}`));
export const leaveMoment = (id: string) => post<{ left: true }>(`/${encodeURIComponent(id)}/leave`);

/** A photo's own actions (POST /me/moments/<id>/<action> { photoId, … }); each answers the photo as it is now. */
const onPhoto = (id: string, action: string, photoId: string, body: object = {}) => post<{ photo: MomentPhoto }>(`/${encodeURIComponent(id)}/${action}`, { photoId, ...body }).then((r) => r.photo);
/** `reaction` null takes theirs back. */
export const reactToPhoto = (id: string, photoId: string, reaction: Reaction | null) => onPhoto(id, 'react', photoId, { reaction });
export const hidePhoto = (id: string, photoId: string, hide: boolean) => onPhoto(id, hide ? 'hide' : 'unhide', photoId);
/** Their answer to the host's ask to feature a photo they added: allow, decline, or take a yes back. */
export const answerFeature = (id: string, photoId: string, answer: 'allow' | 'decline' | 'withdraw') => onPhoto(id, 'feature', photoId, { answer });
/** Tags (or untags) themselves or a kid in their household in a photo; answers the photo and their people's counts. */
export const tagPhoto = (id: string, photoId: string, person: string, on: boolean) =>
  post<{ photo: MomentPhoto; people: MomentPerson[] }>(`/${encodeURIComponent(id)}/tag`, { photoId, person, on });
/** Reports a photo to the host and CLP: it is hidden from members while they look. */
export const reportPhoto = (id: string, photoId: string, reason: string) => post<{ reported: true }>(`/${encodeURIComponent(id)}/report`, { photoId, reason });
export const fetchComments = (id: string, photoId: string) =>
  partnerCall<{ comments: MomentComment[] }>(mfg(`${base}/${encodeURIComponent(id)}?${new URLSearchParams({ comments: photoId })}`)).then((r) => r.comments);
export const addComment = (id: string, photoId: string, text: string) => post<{ comment: MomentComment; photo: MomentPhoto }>(`/${encodeURIComponent(id)}/comment`, { photoId, text });
export const deleteComment = (id: string, photoId: string, commentId: string) => post<{ photo: MomentPhoto }>(`/${encodeURIComponent(id)}/uncomment`, { photoId, commentId }).then((r) => r.photo);

/** Why someone reports a photo (the design's safety reasons; one list for the site, the admin and the API). */
export const REPORT_REASONS = reports.reasons;
export type ReportReason = string;

/**
 * Adds photos to an album (prepared in the browser, as the admin's: content/photoUpload). `agree`: the member accepted
 * the community-sharing terms (needed once, before their first photos); `family`: they confirmed they're a player's
 * family (an album only families add to). Returns how many wait for the host.
 */
export async function addMomentPhotos(id: string, files: File[], consent: { agree: boolean; family: boolean }, onProgress: (p: UploadProgress) => void) {
  let waiting = 0;
  const path = `/${encodeURIComponent(id)}`;
  const progress = await sendPhotos(
    files,
    {
      presign: (sizes: PhotoFileSize[]) => post<{ uploads: PhotoUploadTarget[] }>(`${path}/uploads`, { files: sizes, ...(consent.agree ? { agree: true } : {}), ...(consent.family ? { family: true } : {}) }).then((r) => r.uploads),
      register: async (photos: UploadedPhoto[]) => {
        waiting += (await post<{ added: number; waiting: number }>(`${path}/photos`, { photos })).waiting;
      },
    },
    onProgress,
  );
  return { progress, waiting };
}

/** "Oct 24, 2026" or "Oct 24–25, 2026". */
export function momentDates(a: Pick<MomentAlbum, 'eventDate' | 'eventEndDate'>) {
  const fmt = (d: string, o: Intl.DateTimeFormatOptions) => new Date(`${d}T00:00:00Z`).toLocaleDateString('en-US', { timeZone: 'UTC', ...o });
  if (!a.eventEndDate) return fmt(a.eventDate, { month: 'short', day: 'numeric', year: 'numeric' });
  return `${fmt(a.eventDate, { month: 'short', day: 'numeric' })} – ${fmt(a.eventEndDate, { month: 'short', day: 'numeric', year: 'numeric' })}`;
}

/** The page's photos by the day they were taken (CLP's time), as the design groups them: "Saturday, Oct 24". */
export function byDay(photos: MomentPhoto[]): { label: string; items: { photo: MomentPhoto; index: number }[] }[] {
  const groups = new Map<string, { photo: MomentPhoto; index: number }[]>();
  photos.forEach((photo, index) => {
    const label = photo.takenAt ? new Date(photo.takenAt).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', timeZone: 'America/New_York' }) : 'More Photos';
    groups.set(label, [...(groups.get(label) ?? []), { photo, index }]);
  });
  return [...groups].map(([label, items]) => ({ label, items }));
}

/** Calendar days (CLP's time, US Eastern) until the album is deleted (0: today), or undefined with no auto-delete. */
export const daysLeft = (a: Pick<MomentAlbum, 'deletesAt'>) => daysUntil(a.deletesAt);
export const inDays = (n: number) => (n === 0 ? 'today' : `in ${n} day${n === 1 ? '' : 's'}`);

/** What a member may do, in words: add (until a day, reviewed or not), or view only. */
export function addingLine(a: Pick<MomentAlbum, 'closed' | 'canAdd' | 'review' | 'addingUntil' | 'by' | 'adding'>) {
  if (a.closed) return 'This album has closed.';
  if (!a.canAdd) return `Only ${a.by} adds photos. You can view them.`;
  const until = a.addingUntil ? ` until ${new Date(`${a.addingUntil}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })}` : '';
  const who = a.adding === 'families' ? 'Players’ families can add their photos' : 'You can add your photos';
  return `${who}${until}. ${a.review ? `${a.by} reviews them before others see them.` : 'They show right away.'}`;
}
