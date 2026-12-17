'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { LuSearch } from 'react-icons/lu';
import taxonomy from '@/content/data/photoTaxonomy.json';
import { joinMoment } from '@/content/moments';
import ListingHero from '@/components/sections/ListingHero';
import c from '../photos/PhotoCard.module.css';
import h from '../photos/PhotosHome.module.css';
import MomentCard from './MomentCard';
import SignedOutCard from './SignedOutCard';
import m from './site.module.css';
import { useMyMoments } from './useMyMoments';

const CATEGORY = new Map(taxonomy.categories.map((c) => [c.slug, c.name]));

/**
 * The member's Moments home on the public site (the design's member view): the black heading, the bar on its edge
 * (search your albums, or open one with its invite code), the categories they have as chips, then their albums.
 * Signed out: what Moments is, and Sign In. `startCode`: a host's link or QR poster (/moments/?code=…) opens that
 * album at once when signed in; signed out, signing in comes back to it.
 */
export default function MomentsHome({ signedIn, startCode = '' }: { signedIn: boolean; startCode?: string }) {
  const router = useRouter();
  const list = useMyMoments(signedIn);
  const [code, setCode] = useState(startCode);
  const [joining, setJoining] = useState(false);
  const [codeError, setCodeError] = useState('');
  const back = (value: string) => (value.trim() ? `/moments/?code=${encodeURIComponent(value.trim())}` : '/moments/');
  const join = async (value: string) => {
    setJoining(true);
    setCodeError('');
    try {
      const album = await joinMoment(value);
      router.replace(`/moments/?album=${encodeURIComponent(album.id)}`);
    } catch (err) {
      setCodeError(err instanceof Error ? err.message : 'That didn’t work. Try again.');
      setJoining(false);
    }
  };
  const open = (e: FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    if (!signedIn) return router.push(`/sign-in/?next=${encodeURIComponent(back(code))}`);
    void join(code);
  };
  // The code in the link opens its album once, as soon as the member is known.
  const tried = useRef(false);
  useEffect(() => {
    if (!signedIn || !startCode.trim() || tried.current) return;
    tried.current = true;
    void join(startCode);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per page, with the link's code
  }, [signedIn, startCode]);
  const data = list.data;
  return (
    <>
      <ListingHero
        title={['Moments']}
        blurb="Photos from the people you play with. Only the albums you joined with a code from your club, team, tournament or challenge host. Add yours when the host opens it, and download the ones you added."
      />
      <div className={h.page} data-header-tone="dark">
        <form className={h.bar} onSubmit={open} role="search">
          <label className={h.field}>
            <LuSearch aria-hidden />
            <input type="search" placeholder="Search your albums" value={list.typed} onChange={(e) => list.setTyped(e.target.value)} aria-label="Search your albums" disabled={!signedIn} />
          </label>
          <label className={`${h.field} ${h.codeField}`}>
            <input type="text" placeholder="Invite code" value={code} onChange={(e) => setCode(e.target.value)} aria-label="Album code" autoCapitalize="characters" spellCheck={false} maxLength={40} />
          </label>
          <button type="submit" className={h.find} disabled={joining}>
            {joining ? 'Opening…' : 'Open Album'}
          </button>
        </form>
        {codeError ? (
          <p className={m.codeError} role="alert">
            {codeError}
          </p>
        ) : (
          <p className={h.note}>Moments albums are made by clubs, teams, organizations, tournament and challenge hosts, and CLP. You see an album when its host shares the code with you.</p>
        )}
        {!signedIn ? (
          <SignedOutCard next={back(startCode)} />
        ) : (
          <div className={h.results}>
            {data && data.categories.length > 1 && (
              <div className={c.chips} role="group" aria-label="Kind of album">
                {[['', 'All Moments'] as const, ...data.categories.map((c) => [c.slug, CATEGORY.get(c.slug) ?? c.slug] as const)].map(([slug, name]) => (
                  <button key={slug || 'all'} type="button" aria-pressed={list.category === slug} onClick={() => list.setCategory(slug)}>
                    {name}
                  </button>
                ))}
              </div>
            )}
            {list.error && !data ? (
              <p className={h.empty} role="alert">
                {list.error}{' '}
                <button type="button" className={m.retry} onClick={list.reload}>
                  Try Again
                </button>
              </p>
            ) : !data ? (
              <div className={h.grid} aria-hidden>
                {Array.from({ length: 3 }, (_, i) => (
                  <span key={i} className={h.skeleton} />
                ))}
              </div>
            ) : data.items.length ? (
              <div className={`${h.grid} ${m.homeGrid}`} aria-busy={list.busy}>
                {data.items.map((a, i) => (
                  <MomentCard key={a.id} a={a} eager={i < 3} />
                ))}
              </div>
            ) : (
              <p className={h.empty} role="status">
                {data.total ? 'No albums match. Try another word.' : 'No albums yet. Ask your club, team, tournament or challenge host for their album’s code, then open it above.'}
              </p>
            )}
          </div>
        )}
      </div>
    </>
  );
}
