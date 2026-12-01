import { ListToolbar, type ListChip } from '@/components/shop/shopListing';
import type { ResultsView } from '@/components/ui/ViewToggle';
import s from '../partnerPage.module.css';
import SearchPill from './SearchPill';

type Props<S extends string> = {
  search?: { label: string; placeholder: string; value: string; onChange: (v: string) => void };
  chips: ListChip[];
  sort?: { value: S; options: readonly { value: S; label: string }[]; onChange: (value: S) => void };
  view?: ResultsView;
  onView?: (view: ResultsView) => void;
};

/**
 * A partner tab's filter bar, as the shop's and the listings' (ListToolbar): the search, the filter pills, the sort and
 * the grid / list switch on one row. Phones: the search, then the Filters button (its icon, opening a sheet with the
 * filters and the sort) and the switch, all on one row.
 */
export default function PartnerListBar<S extends string>({ search, chips, sort, view, onView }: Props<S>) {
  return (
    <div className={s.listBar}>
      {search && <SearchPill {...search} />}
      <ListToolbar chips={chips} sort={sort} view={view} onView={onView} keepOrder compactFilters className={s.listBarTools} />
    </div>
  );
}
