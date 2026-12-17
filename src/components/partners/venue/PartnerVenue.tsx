'use client';

import { useState } from 'react';
import type { Venue, VenuePackage, VenueSpace } from '@/content/venue';
import s from '../partnerPage.module.css';
import VenueBooking from './VenueBooking';
import VenueCard, { type VenueCardData } from './VenueCard';
import v from './venue.module.css';

type Card = VenueCardData & { id: string };
const spaceCard = (x: VenueSpace): Card => ({ id: x.id, tag: '✓ CLP PARTNER', title: x.name, line: x.type ?? '', price: x.rate, unit: x.unit, type: x.type });
const partyCard = (x: VenuePackage): Card => ({ id: x.id, tag: x.kind.toUpperCase(), title: x.name, line: `${x.guestsMin}–${x.guestsMax} guests${x.ages ? ` · ages ${x.ages}` : ''}`, price: x.price, unit: 'party', party: true });

/** The partner page's Spaces and Parties tabs (design: ppSite): each a grid of cards, booked in a pop-up. */
export default function PartnerVenue({ venue, show, onStale }: { venue: Venue; show: 'spaces' | 'parties'; onStale: () => void }) {
  const [openId, setOpenId] = useState('');
  const parties = show === 'parties';
  const cards = parties ? venue.packages.map(partyCard) : venue.spaces.map(spaceCard);
  const space = parties ? undefined : venue.spaces.find((x) => x.id === openId);
  const pack = parties ? venue.packages.find((x) => x.id === openId) : undefined;
  return (
    <div className={s.stack} style={{ gap: 30 }}>
      <h2 className={s.cardTitle}>{parties ? 'Parties & Group Events' : 'Spaces & Rentals'}</h2>
      <div className={v.grid}>
        {cards.map((c) => (
          <VenueCard key={c.id} card={c}>
            <button type="button" className={`${s.btnBrand} ${v.go}`} aria-label={`${parties ? 'Book' : 'Reserve'} ${c.title}`} onClick={() => setOpenId(c.id)}>
              {parties ? 'Book a Party' : 'Reserve'}
            </button>
          </VenueCard>
        ))}
      </div>
      {(space || pack) && <VenueBooking key={openId} venue={venue} space={space} pack={pack} onStale={onStale} onClose={() => setOpenId('')} />}
    </div>
  );
}
