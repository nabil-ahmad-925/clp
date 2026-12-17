'use client';

import type { MomentPage, MomentShow } from '@/content/moments';
import c from '../photos/PhotoCard.module.css';
import al from './album.module.css';

type Props = { data: MomentPage; show: MomentShow; person?: string; onShow: (show: MomentShow, person?: string) => void };

/**
 * The album's filters (the design's chips): All, Mine (the photos they added), With <name> for each of their people
 * they tagged in a photo here (only they see those), and Print-Ready when the host offers prints.
 */
export default function AlbumFilters({ data, show, person, onShow }: Props) {
  const chips: { key: string; label: string; show: MomentShow; person?: string }[] = [
    { key: 'all', label: 'All', show: 'all' },
    ...(data.mine.added > 0 ? [{ key: 'mine', label: 'Mine', show: 'mine' as const }] : []),
    ...data.people.filter((p) => p.tagged > 0 || (show === 'with' && person === p.person)).map((p) => ({ key: `with-${p.person}`, label: `With ${p.name}`, show: 'with' as const, person: p.person })),
    ...(data.item.prints ? [{ key: 'prints', label: 'Print-Ready', show: 'prints' as const }] : []),
  ];
  return (
    <div className={`${c.chips} ${al.toolbarChips}`} role="group" aria-label="Show">
      {chips.map((x) => (
        <button key={x.key} type="button" aria-pressed={show === x.show && (x.show !== 'with' || person === x.person)} onClick={() => onShow(x.show, x.person)}>
          {x.label}
        </button>
      ))}
    </div>
  );
}
