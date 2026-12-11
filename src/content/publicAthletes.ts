import { mfg } from './manufacturingApi';

/**
 * The public Athletes page (clp-api shared/athlete-public.mjs, GET /guest/athletes): adults who chose a public profile
 * and are Open to Trials. Public words only (name, sport and position, level, town). Filters and pages in the API.
 */
export type PublicAthlete = { id: string; name: string; sports: { sport: string; sportLabel: string; posLabel: string }[]; level: string; town: string; state: string };
export type PublicAthletesPage = { rows: PublicAthlete[]; total: number; page: number; pages: number; size: number; sports: { id: string; label: string }[] };

export async function fetchPublicAthletes(sport: string, page: number): Promise<PublicAthletesPage> {
  const q = new URLSearchParams({ page: String(page), size: '20', ...(sport ? { sport } : {}) });
  let res: Response;
  try {
    res = await fetch(mfg(`/guest/athletes?${q}`));
  } catch {
    throw new Error('We couldn’t reach CLP. Check your connection and try again.');
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || 'Athletes couldn’t load. Try again.');
  return body as PublicAthletesPage;
}
