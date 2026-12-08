'use client';

import { useState, type ReactNode } from 'react';
import { LuCalendar, LuMapPin, LuShapes, LuUsers } from 'react-icons/lu';
import ListingCard from '@/components/sections/ListingCard';
import grid from '@/components/sections/ListingCardGrid.module.css';
import t from '@/components/sections/TeamDirectory.module.css';
import { listingFacts } from '@/components/sections/TeamDirectory';
import type { ListChip } from '@/components/shop/shopListing';
import type { ResultsView } from '@/components/ui/ViewToggle';
import { categoryName, isBookable, toItem } from '@/content/listings';
import type { PartnerPageData } from '@/content/partnerPages';
import type { DirectoryItem } from '@/content/types';
import s from '../partnerPage.module.css';
import { AGES, cityOf, isExperience, priceOf, waitLabel, type Experience, type Wait } from '../page/experiences';
import PartnerListBar from '../page/PartnerListBar';

type Filters = { q: string; type: string; ages: string; loc: string; when: string };
type Key = Exclude<keyof Filters, 'q'>;
const NO_FILTERS: Filters = { q: '', type: '', ages: '', loc: '', when: '' };
const DAY = 86_400_000;

type Props = { page: PartnerPageData; items: Experience[]; onOpen: (l: Experience) => void; waitOf: (l: Experience) => Wait };

/** The Experiences tab: the partner's listings as the experiences pages' cards, filtered as those pages are. */
export default function PartnerExperiences({ page, items, onOpen, waitOf }: Props) {
  const [f, setF] = useState<Filters>(NO_FILTERS);
  // As the experiences pages: grid first, or the list.
  const [view, setView] = useState<ResultsView>('grid');
  const [now] = useState(() => Date.now());
  const exps = items.filter(isExperience);
  const other = items.filter((l) => !isExperience(l));
  const typeOf = (l: Experience) => categoryName(Number(l.widgetId)) ?? '';
  const today = new Date(now).toISOString().slice(0, 10);
  const plus = (days: number) => new Date(now + days * DAY).toISOString().slice(0, 10);
  const matching = (g: Filters) => {
    const words = g.q.toLowerCase().split(/\s+/).filter(Boolean);
    return exps.filter(
      (l) =>
        (!g.type || typeOf(l) === g.type) &&
        (!g.ages || l.tags.includes(g.ages)) &&
        (!g.loc || cityOf(l) === g.loc) &&
        (!g.when || (l.startDate && l.startDate <= plus(g.when === 'week' ? 7 : 31) && (l.endDate ?? l.startDate) >= today)) &&
        words.every((w) => [l.title, l.subtitle, l.excerpt, typeOf(l), cityOf(l)].join(' ').toLowerCase().includes(w)),
    );
  };
  const shown = matching(f);
  // A filter as the experiences pages': its options with how many each would show.
  const chip = (id: Key, name: string, heading: string, plural: string, icon: ReactNode, options: [string, string][]): ListChip => ({
    id,
    name,
    heading,
    plural,
    icon,
    options: options.map(([value, label]) => ({ value, label, count: matching({ ...f, [id]: value }).length })),
    value: f[id],
    onChange: (value) => setF((g) => ({ ...g, [id]: value })),
    count: (value) => matching({ ...f, [id]: value }).length,
  });
  const pairs = (values: string[]) => values.map((v): [string, string] => [v, v]);
  const chips = [
    chip('type', 'All Types', 'Type', 'types', <LuShapes />, pairs([...new Set(exps.map(typeOf).filter(Boolean))])),
    chip('ages', 'All Ages', 'Age Group', 'groups', <LuUsers />, [...new Set(exps.flatMap((l) => l.tags.filter((tag) => AGES[tag])))].map((a) => [a, AGES[a]])),
    chip('loc', 'All Locations', 'Location', 'locations', <LuMapPin />, pairs([...new Set(exps.map(cityOf).filter(Boolean))])),
    chip('when', 'Any Date', 'Date', 'dates', <LuCalendar />, [
      ['week', 'This Week'],
      ['month', 'This Month'],
    ]),
  ];
  // A listing as the experiences pages' card: this partner's name on it, its own rating.
  const cardOf = (l: Experience): DirectoryItem => ({ ...toItem(l), partner: { name: page.name, slug: page.slug } });

  return (
    <div className={s.stack}>
      <h2 className={s.cardTitle}>Upcoming with {page.short}</h2>

      {exps.length > 0 && (
        <PartnerListBar
          search={{ label: 'Search experiences', placeholder: `Search ${page.short} experiences`, value: f.q, onChange: (q) => setF((g) => ({ ...g, q })) }}
          chips={chips}
          view={view}
          onView={setView}
        />
      )}

      {exps.length > 0 && shown.length === 0 && (
        <div className={s.emptyCard}>
          No experiences match these filters.{' '}
          <button type="button" className={s.textLink} onClick={() => setF(NO_FILTERS)}>
            Clear Filters
          </button>
        </div>
      )}

      {shown.length > 0 && (
        <div key={view} className={view === 'list' ? t.listingList : `${t.listingGrid} ${grid.twoUp}`}>
          {shown.map((l, i) => {
            const card = cardOf(l);
            return (
              <div key={l.id} className={t.listingItem}>
                <ListingCard
                  card={card}
                  view={view}
                  eager={i < 4}
                  savable
                  facts={listingFacts(card)}
                  onOpen={() => onOpen(l)}
                  onBook={() => onOpen(l)}
                  soldOut={waitOf(l).soldOut}
                  place={waitOf(l).place}
                  onWaitlist={() => onOpen(l)}
                />
              </div>
            );
          })}
        </div>
      )}

      {other.length > 0 && (
        <div className={s.stack} style={{ gap: 14, marginTop: 12 }}>
          <span className={s.label}>RESOURCES &amp; SERVICES</span>
          <div className={s.grid3}>
            {other.map((l) => (
              <div key={l.id} className={s.resCard}>
                <span className={s.tag}>{categoryName(Number(l.widgetId)) ?? 'Resource'}</span>
                <strong>{l.title}</strong>
                <span className={s.mutedText}>{l.excerpt || l.subtitle}</span>
                <div className={s.resFoot}>
                  <strong>{priceOf(l) || 'Free'}</strong>
                  <button type="button" className={s.btnOutline} onClick={() => onOpen(l)}>
                    {waitLabel(l, waitOf(l)) ?? (isBookable(toItem(l)) ? 'Book a Session' : 'Details')}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
