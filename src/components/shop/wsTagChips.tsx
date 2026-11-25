import { LuLayers, LuTrophy, LuUsers } from 'react-icons/lu';
import type { ReactNode } from 'react';
import { shownCollections, type WsTaxonomy } from '@/content/wsTaxonomy';
import type { ListChip } from './shopListing';

type MakeChip<K extends string> = (k: K, name: string, heading: string, icon: ReactNode, plural: string, options: [string, string][]) => ListChip;

/** The Sport, Who It's For and Collection filters, each only when the catalog has something in it. */
export function tagChips(c: WsTaxonomy | null, chip: MakeChip<'sport' | 'use' | 'coll'>): ListChip[] {
  const groups: ['sport' | 'use' | 'coll', string, string, ReactNode, string, [string, string][]][] = [
    ['sport', 'All Sports', 'Sport', <LuTrophy key="s" />, 'sports', (c?.sports ?? []).map((x) => [x.id, x.name])],
    ['use', 'Who It’s For', 'Who It’s For', <LuUsers key="u" />, 'use cases', (c?.uses ?? []).map((x) => [x.id, x.name])],
    ['coll', 'All Collections', 'Collection', <LuLayers key="c" />, 'collections', shownCollections(c).map((x) => [x.slug, x.name])],
  ];
  return groups.filter(([, , , , , options]) => options.length).map((g) => chip(...g));
}
