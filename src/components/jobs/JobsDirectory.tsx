'use client';
/* eslint-disable @next/next/no-img-element -- the partners' logos and CLP's mark, shown as they are. */

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { LuArrowUpDown, LuBriefcase, LuBuilding2, LuHeart, LuMapPin, LuSearch, LuShapes, LuVolleyball } from 'react-icons/lu';
import BecomePartner from '@/components/partners/BecomePartner';
import { NO_SEARCH, useSharedSearch } from '@/components/sections/DirectorySearch';
import grid from '@/components/sections/ListingCardGrid.module.css';
import t from '@/components/sections/TeamDirectory.module.css';
import FilterChip from '@/components/ui/FilterChip';
import { AppliedPill } from '@/components/ui/FilterPopover';
import MobileFilters from '@/components/ui/MobileFilters';
import Pager from '@/components/ui/Pager';
import PillSelect from '@/components/ui/PillSelect';
import ViewToggle, { type ResultsView } from '@/components/ui/ViewToggle';
import {
  JOB_CATEGORIES,
  JOB_TYPES,
  JOB_WORKPLACES,
  daysUntil,
  fetchJob,
  jobCategoryLabel,
  jobTypeLabel,
  lines,
  payShort,
  shortDate,
  startText,
  workplaceLabel,
  type Job,
  unpaidText,
} from '@/content/jobs';
import { ADMIN_URL, PARTNER_SPORTS, partnerHref } from '@/content/partnerPages';
import { site } from '@/content/site';
import c from './jobs.module.css';
import ApplyWithClp from './ApplyWithClp';
import JobLearnMore from './JobLearnMore';
import JobListingCard from './JobListingCard';
import PartnerRating from './PartnerRating';
import { countCells } from './jobCounts';
import { useJobsPage } from './useJobsPage';
import { MAX_SAVED, useSaved } from '@/components/saved/savedStore';

const PAGE_SIZES = [12, 24, 48];
const sportLabel = (id: string) => PARTNER_SPORTS.find((s) => s.id === id)?.label ?? id;

type Filters = { sports: string[]; types: string[]; roles: string[]; workplaces: string[] };
const NO_FILTERS: Filters = { sports: [], types: [], roles: [], workplaces: [] };
const PARAMS: Record<keyof Filters, string> = { sports: 'sport', types: 'type', roles: 'role', workplaces: 'workplace' };
const VALID: Record<keyof Filters, string[]> = {
  sports: PARTNER_SPORTS.map((s) => s.id),
  types: JOB_TYPES.map((x) => x.id),
  roles: JOB_CATEGORIES.map((x) => x.id),
  workplaces: JOB_WORKPLACES.map((x) => x.id),
};

const SORTS = [
  { value: 'newest', label: 'Newest' },
  { value: 'pay', label: 'Highest Pay' },
  { value: 'closing', label: 'Closing Soon' },
] as const;
type JobSort = (typeof SORTS)[number]['value'];


/** Its deadline in a week or less: shown in red. */
const closingSoon = (j: Job) => Boolean(j.deadline) && daysUntil(j.deadline) <= 7;
/** Its photo: its own cover, else its partner's page photo; '' for none (its colour and CLP's mark). */
const photoOf = (j: Job) => j.image || j.partner?.hero || '';

/** Job ids kept on this device (applied to; saved ones are in components/saved): read once, written on each change. */
function useStoredIds(key: string) {
  const [ids, setIds] = useState<string[]>(() => {
    try {
      const v = JSON.parse(window.localStorage.getItem(key) ?? '[]');
      return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : [];
    } catch {
      return [];
    }
  });
  // From the latest list (an Undo in the toast runs after other saves).
  const write = (change: (prev: string[]) => string[]) =>
    setIds((prev) => {
      const next = change(prev);
      try {
        window.localStorage.setItem(key, JSON.stringify(next));
      } catch {
        // Private mode or storage full: kept for this visit only.
      }
      return next;
    });
  return {
    ids,
    has: (id: string) => ids.includes(id),
    toggle: (id: string) => write((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id])),
    add: (id: string) => write((prev) => (prev.includes(id) ? prev : [...prev, id])),
    drop: (gone: string[]) => write((prev) => prev.filter((x) => !gone.includes(x))),
  };
}

/**
 * Jobs & Internships (/jobs/, the Resources' jobs category; the Jobs Board design): the search on the heading's edge
 * (role, organization; city, or "Remote"), Sport, Job Type, Role and Workplace filters (?sport=<id> picks the sport, as
 * each sport's Resources page links here), the sort and the grid / list switch, the roles as photo cards (saved with
 * the heart, on this device), the pager, and a role opening in its panel (?job=<id>, to share). The last page ends with
 * "Hiring?" (posting as a CLP partner). Saved (the heart's count, beside the sort) shows the saved roles alone
 * (?saved=1), as a food app's favourites: the same cards, each opening its role.
 */
export default function JobsDirectory() {
  return (
    <Suspense fallback={<Skeleton />}>
      <Directory />
    </Suspense>
  );
}

function Skeleton() {
  return (
    <div className={`${t.directory} ${t.listing}`} data-listing="">
      <div className={t.bar} />
      <div className={`${t.listingGrid} ${grid.twoUp}`} aria-hidden>
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className={`${t.skeleton} ${c.skeleton}`} />
        ))}
      </div>
    </div>
  );
}

function Directory() {
  const params = useSearchParams();
  const shared = useSharedSearch();
  const search = shared?.search ?? NO_SEARCH;
  const [filters, setFilters] = useState<Filters>(() => {
    const f = { ...NO_FILTERS };
    (Object.keys(PARAMS) as (keyof Filters)[]).forEach((k) => (f[k] = params.getAll(PARAMS[k]).filter((v) => VALID[k].includes(v))));
    return f;
  });
  const [open, setOpen] = useState<string | null>(null);
  const [size, setSize] = useState(PAGE_SIZES[0]);
  const [sort, setSort] = useState<JobSort>(() => (SORTS.some((o) => o.value === params.get('sort')) ? (params.get('sort') as JobSort) : 'newest'));
  const [view, setView] = useState<ResultsView>(() => (params.get('cards') === 'list' ? 'list' : 'grid'));
  const [page, setPage] = useState({ key: '', index: 0 });
  const [jobId, setJobId] = useState(() => params.get('job') ?? '');
  // The role whose Learn More is open (a click on its card).
  const [about, setAbout] = useState<Job | null>(null);
  // The hearts: the site's one saved store (components/saved), the jobs' list as before (clp-saved-jobs).
  const saved = useSaved('jobs');
  const applied = useStoredIds('clp-applied-jobs');
  // Only the saved roles (Saved, ?saved=1).
  const [savedOnly, setSavedOnly] = useState(() => params.get('saved') === '1');
  const [toast, setToast] = useState<{ text: string; n: number; action?: { label: string; run: () => void } }>({ text: '', n: 0 });
  const top = useRef<HTMLDivElement>(null);

  // One page from the API: it searches, filters, sorts and pages (Saved: this device's roles, by id).
  const key = JSON.stringify([filters, search, size, sort, savedOnly]);
  const index = page.key === key ? page.index : 0;
  const { data, error: failed, loading, shown } = useJobsPage({ q: search.q, loc: search.loc, ...filters, sort, page: index + 1, size, ...(savedOnly ? { ids: saved.ids } : {}) });
  // The location field suggests the roles' cities, and Remote (the API counts them).
  const setPlaces = shared?.setPlaces;
  const places = data?.places;
  useEffect(() => {
    if (places) setPlaces?.(places.map((x) => ({ value: x.value, label: x.value, count: x.count })));
  }, [places, setPlaces]);

  const register = shared?.register;
  const setSearch = shared?.setSearch;
  useEffect(
    () =>
      register?.((next) => {
        setSearch?.(next);
        // A search is across all the roles: back from Saved.
        setSavedOnly(false);
        const url = new URL(window.location.href);
        url.searchParams.delete('saved');
        window.history.replaceState(null, '', url);
      }),
    [register, setSearch],
  );

  // A saved / removed note, gone after a moment (a little longer with its button).
  useEffect(() => {
    if (!toast.text) return;
    const timer = window.setTimeout(() => setToast((x) => (x.n === toast.n ? { text: '', n: x.n } : x)), toast.action ? 4000 : 2400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  /** The address keeps the filters, sort, view, open role and Saved, to share or come back to. */
  const remember = (f: Filters, s: JobSort, v: ResultsView, job: string, only = savedOnly) => {
    const url = new URL(window.location.href);
    (Object.keys(PARAMS) as (keyof Filters)[]).forEach((k) => {
      url.searchParams.delete(PARAMS[k]);
      f[k].forEach((x) => url.searchParams.append(PARAMS[k], x));
    });
    if (s === 'newest') url.searchParams.delete('sort');
    else url.searchParams.set('sort', s);
    if (v === 'list') url.searchParams.set('cards', 'list');
    else url.searchParams.delete('cards');
    if (job) url.searchParams.set('job', job);
    else url.searchParams.delete('job');
    if (only) url.searchParams.set('saved', '1');
    else url.searchParams.delete('saved');
    window.history.replaceState(null, '', url);
  };
  const apply = (next: Filters) => {
    setFilters(next);
    setOpen(null);
    remember(next, sort, view, jobId);
  };
  const chooseSort = (next: JobSort) => {
    setSort(next);
    remember(filters, next, view, jobId);
  };
  const chooseView = (next: ResultsView) => {
    setView(next);
    remember(filters, sort, next, jobId);
  };
  const openJob = (id: string) => {
    setJobId(id);
    remember(filters, sort, view, id);
  };
  /** Saved on (the saved roles alone, from the top) or off (the board); an open role closes. */
  const showSaved = (on: boolean) => {
    setSavedOnly(on);
    setOpen(null);
    setJobId('');
    setToast((x) => ({ text: '', n: x.n }));
    remember(filters, sort, view, '', on);
    top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const toggleSaved = (j: Job) => {
    const was = saved.has(j.id);
    if (was) saved.remove(j.id);
    else if (!saved.add(j.id)) {
      setToast((x) => ({ text: `You can save up to ${MAX_SAVED}. Remove some to save more.`, n: x.n + 1 }));
      return;
    }
    setToast((x) => ({
      text: was ? 'Removed from saved jobs' : 'Job saved',
      n: x.n + 1,
      // A removal can be undone. A save, on the board, links to Saved.
      action: was ? { label: 'Undo', run: () => saved.add(j.id) } : savedOnly ? undefined : { label: 'View Saved', run: () => showSaved(true) },
    }));
  };

  if (!data) return failed ? <div className={t.listingEmpty} role="alert">{failed}</div> : <Skeleton />;
  // Saved roles no longer on the board (filled, or past their deadline).
  // Saved opening or closing: the page on screen is the other list's until its own comes (placeholders meanwhile).
  const switching = loading && Boolean(shown?.ids) !== savedOnly;
  const closed = savedOnly && !switching ? data.gone : [];
  const shownTotal = data.total;
  const count = (f: Filters) => countCells(data.cells, f);
  const pageCount = Math.max(1, Math.ceil(shownTotal / size));
  const pageItems = data.items;
  const goTo = (n: number) => {
    setPage({ key, index: n });
    top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const anyChosen = Object.values(filters).some((v) => v.length > 0) || Boolean(search.q || search.loc);
  const clearAll = () => {
    apply(NO_FILTERS);
    if (search.q || search.loc) setSearch?.(NO_SEARCH);
  };
  const lastPage = data.page >= pageCount;

  // Each filter's options A to Z.
  const options = (k: keyof Filters, list: { id: string; label: string }[]) =>
    list
      .map((o) => ({ value: o.id, label: o.label, count: count({ ...filters, [k]: [o.id] }) }))
      .sort((a, b) => a.label.localeCompare(b.label, 'en', { sensitivity: 'base' }));
  type Chip = { k: keyof Filters; name: string; heading: string; plural: string; icon: React.ReactNode; options: ReturnType<typeof options> };
  const chips = (
    [
      { k: 'sports', name: 'Sport', heading: 'Sport', plural: 'sports', icon: <LuVolleyball />, options: options('sports', PARTNER_SPORTS) },
      { k: 'types', name: 'Job Type', heading: 'Job type', plural: 'types', icon: <LuBriefcase />, options: options('types', JOB_TYPES) },
      { k: 'roles', name: 'Role', heading: 'Kind of role', plural: 'roles', icon: <LuShapes />, options: options('roles', JOB_CATEGORIES) },
      { k: 'workplaces', name: 'Workplace', heading: 'Workplace', plural: 'workplaces', icon: <LuBuilding2 />, options: options('workplaces', JOB_WORKPLACES) },
    ] satisfies Chip[]
  )
    // The filters A to Z by name (as the experiences').
    .sort((a, b) => a.name.localeCompare(b.name));
  const selected = jobId ? pageItems.find((j) => j.id === jobId) : undefined;

  return (
    <div ref={top} className={`${t.directory} ${t.listing}`} data-listing="">
      <div className={t.bar}>
        <div className={t.barRow}>
          {savedOnly ? (
            <div className={c.savedHead}>
              <button type="button" className={c.savedBack} onClick={() => showSaved(false)}>
                <span className="glyph" aria-hidden>
                  ←
                </span>{' '}
                All Jobs
              </button>
              <span className={c.savedTitle}>
                <h2>Saved Jobs</h2>
                <span>Kept on This Device</span>
              </span>
            </div>
          ) : (
            <>
              <div className={t.filters}>
                {chips.map((ch) => (
                  <FilterChip
                    key={ch.k}
                    name={ch.name}
                    heading={ch.heading}
                    icon={ch.icon}
                    plural={ch.plural}
                    options={ch.options}
                    value={filters[ch.k]}
                    open={open === ch.k}
                    onOpenChange={(o) => setOpen(o ? ch.k : null)}
                    resultsFor={(draft) => count({ ...filters, [ch.k]: draft })}
                    onApply={(v) => apply({ ...filters, [ch.k]: v })}
                  />
                ))}
                {search.q && <AppliedPill icon={<LuSearch />} label={`“${search.q}”`} onClear={() => setSearch?.({ ...search, q: '' })} />}
                {search.loc && <AppliedPill icon={<LuMapPin />} label={search.loc} onClear={() => setSearch?.({ ...search, loc: '' })} />}
                {anyChosen && (
                  <button type="button" className={t.clearAll} onClick={clearAll}>
                    Clear All
                  </button>
                )}
              </div>
              <div className={t.mobileFilters}>
                <MobileFilters
                  sections={chips.map((ch) => ({ id: ch.k, heading: ch.heading, options: ch.options, value: filters[ch.k] }))}
                  applied={Object.values(filters).filter((v) => v.length > 0).length}
                  sort={{ value: sort, options: SORTS }}
                  countFor={(draft) =>
                    count({ sports: draft.sports ?? [], types: draft.types ?? [], roles: draft.roles ?? [], workplaces: draft.workplaces ?? [] })
                  }
                  onApply={(draft, nextSort) => {
                    apply({ sports: draft.sports ?? [], types: draft.types ?? [], roles: draft.roles ?? [], workplaces: draft.workplaces ?? [] });
                    if (nextSort && nextSort !== sort) chooseSort(nextSort as JobSort);
                  }}
                />
              </div>
            </>
          )}
          <div className={t.sortSlot}>
            {!savedOnly && (
              <button
                type="button"
                className={`${c.savedBtn} ${saved.ids.length ? c.savedBtnOn : ''}`}
                aria-label={`Saved jobs, ${saved.ids.length}`}
                onClick={() => showSaved(true)}
              >
                <LuHeart aria-hidden />
                <span className={c.savedLabel}>Saved</span>
                {saved.ids.length > 0 && (
                  // Keyed by the count: it pops on each save.
                  <span key={saved.ids.length} className={c.savedCount}>
                    {saved.ids.length}
                  </span>
                )}
              </button>
            )}
            <span className={t.sortDesktop}>
              <PillSelect value={sort} options={SORTS} onChange={chooseSort} label="Sort" icon={<LuArrowUpDown />} />
            </span>
            <ViewToggle value={view} onChange={chooseView} />
          </div>
        </div>
      </div>

      <div className={c.results}>
        {savedOnly && closed.length > 0 && (
          <div className={c.savedClosed} role="status">
            {closed.length === 1 ? 'A job you saved is no longer open.' : `${closed.length} jobs you saved are no longer open.`}
            <button type="button" className={t.listingClear} onClick={() => saved.drop(closed)}>
              Remove {closed.length === 1 ? 'It' : 'Them'}
            </button>
          </div>
        )}
        {switching ? (
          <div className={view === 'list' ? t.listingList : `${t.listingGrid} ${grid.twoUp}`} aria-busy>
            {Array.from({ length: view === 'list' ? 3 : 8 }, (_, i) => (
              <div key={i} className={`${t.skeleton} ${view === 'list' ? t.listingSkeletonRow : c.skeleton}`} aria-hidden />
            ))}
          </div>
        ) : failed ? (
          <div className={t.listingEmpty} role="alert">
            {failed}
          </div>
        ) : savedOnly && shownTotal === 0 ? (
          <div className={c.savedEmpty} role="status">
            <span className={c.savedEmptyHeart} aria-hidden>
              <LuHeart />
            </span>
            <strong>No Saved Jobs Yet</strong>
            <span>Tap the heart on any job to keep it here, then come back to apply.</span>
            <button type="button" className={c.panelApply} onClick={() => showSaved(false)}>
              Browse Jobs
            </button>
          </div>
        ) : shownTotal === 0 && countCells(data.cells, NO_FILTERS) > 0 ? (
          <div className={t.listingEmpty} role="status">
            No jobs match these filters.{' '}
            <button type="button" className={t.listingClear} onClick={clearAll}>
              Clear All
            </button>
          </div>
        ) : (
          <div key={view} className={view === 'list' ? t.listingList : `${t.listingGrid} ${grid.twoUp}`}>
            {pageItems.map((j, i) => (
              <JobListingCard
                key={j.id}
                job={j}
                view={view}
                eager={i < 4}
                saved={saved.has(j.id)}
                onSave={() => toggleSaved(j)}
                onView={() => openJob(j.id)}
                // The card: the role's Learn More (as the experiences'); View Job: the role itself.
                onOpen={() => setAbout(j)}
              />
            ))}
            {lastPage && !savedOnly && <Hiring empty={countCells(data.cells, NO_FILTERS) === 0} />}
          </div>
        )}

        {!switching && shownTotal > PAGE_SIZES[0] && (
          <Pager
            className={t.pager}
            page={data.page - 1}
            pageCount={pageCount}
            total={shownTotal}
            shown={pageItems.length}
            pageSize={size}
            sizes={PAGE_SIZES}
            onPage={goTo}
            onPageSize={(n) => {
              setSize(n);
              top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
          />
        )}
      </div>

      {jobId && (
        <JobPanel
          id={jobId}
          job={selected}
          saved={saved.has(jobId)}
          applied={applied.has(jobId)}
          onSave={(j) => toggleSaved(j)}
          onApplied={(j) => applied.add(j.id)}
          onClose={() => openJob('')}
        />
      )}
      {about && (
        <JobLearnMore job={about} onClose={() => setAbout(null)} />
      )}
      {toast.text && (
        <div className={c.toast} role="status">
          {toast.text}
          {toast.action && (
            <button
              type="button"
              className={c.toastAction}
              onClick={() => {
                toast.action?.run();
                setToast((x) => ({ text: '', n: x.n }));
              }}
            >
              {toast.action.label}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * The small box on a role's photo (as the partners' cards): its own small card image, else its partner's logo, else its
 * photo; without any, the partner's initials on their colour, CLP's mark, or the organization's initials.
 */
function OrgMark({ job, size }: { job: Job; size: number }) {
  const p = job.partner;
  const initials =
    job.organization
      .split(/\s+/)
      .filter((w) => /^[A-Za-z]/.test(w))
      .slice(0, 3)
      .map((w) => w[0].toUpperCase())
      .join('') || '··';
  return (
    <span className={c.mark} style={{ width: size, height: size, flexBasis: size, background: p?.color ?? (job.clp ? '#0a0a0a' : '#5b5a56') }}>
      {job.logo || p?.logo || photoOf(job) ? <img src={job.logo || p?.logo || photoOf(job)} alt="" /> : (p?.mono ?? (job.clp ? 'CLP' : initials))}
    </span>
  );
}

/** "✓ CLP Partner" (a partner with a live page), "✓ CLP" (CLP's own); nothing for others. */
const badgeOf = (j: Job) => (j.partner ? 'CLP Partner' : j.clp ? 'CLP' : '');

/** "Hiring?": how roles get here (a CLP partner posts them from their dashboard). */
function Hiring({ empty }: { empty: boolean }) {
  return (
    <div className={c.join}>
      <span className={c.joinKicker}>{empty ? 'No open roles right now' : 'Hiring?'}</span>
      <span className={c.joinTitle}>
        Post Your
        <br />
        Jobs on CLP
      </span>
      <span className={c.joinLine}>CLP partners post coaching, event, media and internship roles from their dashboard. CLP reviews each one.</span>
      <BecomePartner className={c.joinCta}>
        Become a Partner{' '}
        <span className="glyph" aria-hidden>
          →
        </span>
      </BecomePartner>
      <a className={c.joinLink} href={`${ADMIN_URL}/jobs/new/`} target="_blank" rel="noopener">
        Already a partner? Post a job ↗
      </a>
    </div>
  );
}

/**
 * A role in full, in its panel (its own address, ?job=<id>): its photo, who posted it, the kind of role and title, its
 * facts (pay, type, workplace, location, start, deadline), the youth note, about it, what you'll do and what you need,
 * then Save and Apply: a partner's with "Apply with CLP" (the application form), CLP's own by its link or e-mail.
 */
function JobPanel({
  id,
  job: listed,
  saved,
  applied,
  onSave,
  onApplied,
  onClose,
}: {
  id: string;
  job?: Job;
  saved: boolean;
  applied: boolean;
  onSave: (job: Job) => void;
  onApplied: (job: Job) => void;
  onClose: () => void;
}) {
  const [applying, setApplying] = useState(false);
  const [fetched, setFetched] = useState<{ id: string; job: Job | null; error: string } | null>(null);
  const job = listed ?? (fetched?.id === id ? fetched.job : null);
  const error = !listed && fetched?.id === id ? fetched.error : '';
  const dialog = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  });

  // A shared link to a role not in the list (closed since, or past its deadline): asked for on its own.
  useEffect(() => {
    if (listed) return;
    let active = true;
    fetchJob(id).then(
      (j) => active && setFetched({ id, job: j, error: '' }),
      () => active && setFetched({ id, job: null, error: 'This job isn’t open anymore.' }),
    );
    return () => {
      active = false;
    };
  }, [id, listed]);

  useEffect(() => {
    document.body.classList.add('menu-open');
    dialog.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeRef.current();
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.classList.remove('menu-open');
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  const closeButton = (
    <button type="button" className={c.close} aria-label="Close" onClick={onClose}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
        <path d="M6 6l12 12M18 6 6 18" />
      </svg>
    </button>
  );
  const facts = job
    ? [
        { k: 'Pay', v: payShort(job) || unpaidText(job) || 'Not listed', tone: payShort(job) ? c.factPay : '' },
        { k: 'Type', v: jobTypeLabel(job.type), tone: '' },
        { k: 'Workplace', v: workplaceLabel(job.workplace), tone: '' },
        { k: 'Location', v: job.location || workplaceLabel(job.workplace), tone: '' },
        { k: 'Starts', v: startText(job), tone: '' },
        { k: 'Apply By', v: job.deadline ? shortDate(job.deadline) : 'Rolling', tone: closingSoon(job) ? c.factSoon : '' },
      ]
    : [];
  const dos = job ? lines(job.duties) : [];
  const needs = job ? lines(job.requirements) : [];
  const mailto = job?.applyEmail ? `mailto:${job.applyEmail}?subject=${encodeURIComponent(`Application: ${job.title}`)}` : '';
  const photo = job ? photoOf(job) : '';
  return createPortal(
    <div className={c.overlay} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={dialog} className={c.panel} role="dialog" aria-modal="true" aria-label={job?.title ?? 'Job'} tabIndex={-1}>
        {!job ? (
          <div className={c.panelBody}>
            {closeButton}
            <p className={c.dialogNote}>{error || 'Loading…'}</p>
          </div>
        ) : applying && !job.clp ? (
          <>
            {closeButton}
            <ApplyWithClp job={job} onBack={() => setApplying(false)} onClose={onClose} onSent={() => onApplied(job)} />
          </>
        ) : (
          <>
            <div className={c.panelPhoto} style={photo ? { backgroundImage: `url("${photo}")` } : { background: job.partner?.color ?? (job.clp ? '#0a0a0a' : '#333') }}>
              {!photo && <img className={c.photoMark} src={site.logo.light} alt="" />}
              {closeButton}
            </div>
            <div className={c.panelBody}>
              <div className={c.panelHead}>
                <OrgMark job={job} size={84} />
                <span className={c.org}>
                  {job.partner ? (
                    <Link className={c.panelOrg} href={partnerHref(job.partner.slug)}>
                      {job.organization}
                    </Link>
                  ) : (
                    <strong className={c.panelOrg}>{job.organization}</strong>
                  )}
                  {badgeOf(job) && <span className={c.badge}>✓ {badgeOf(job)}</span>}
                  {job.partner && <PartnerRating slug={job.partner.slug} />}
                </span>
              </div>
              <span className={c.panelTitleGroup}>
                <span className={c.kind}>{jobCategoryLabel(job.category)}</span>
                <h2 className={c.panelTitle}>{job.title}</h2>
              </span>
              <div className={c.factGrid}>
                {facts.map((f) => (
                  <span key={f.k} className={c.factCell}>
                    <span className={c.factKey}>{f.k}</span>
                    <strong className={f.tone}>{f.v}</strong>
                  </span>
                ))}
              </div>
              {job.sports.length > 0 && (
                <span className={c.tags}>
                  {job.sports.map((s) => (
                    <span key={s} className={c.tag}>
                      {sportLabel(s)}
                    </span>
                  ))}
                </span>
              )}
              {job.backgroundCheck && (
                <div className={c.youthNote}>
                  <strong>Works with players under 18.</strong> After your interview you’ll be asked to consent to a background check (CORI/SORI, the national registry) and to complete SafeSport. Nothing about criminal history is asked on the application.
                </div>
              )}
              <p className={c.about}>{job.description}</p>
              {(dos.length > 0 || needs.length > 0) && (
                <div className={c.lists}>
                  {dos.length > 0 && (
                    <div className={c.listCol}>
                      <strong>What You’ll Do</strong>
                      <ul>
                        {dos.map((d, i) => (
                          <li key={i}>{d}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {needs.length > 0 && (
                    <div className={c.listCol}>
                      <strong>What You Need</strong>
                      <ul>
                        {needs.map((d, i) => (
                          <li key={i}>{d}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
              <p className={c.eeo}>Equal Opportunity Employer. Accommodations available on request.</p>
              <div className={c.panelActions}>
                <button type="button" className={c.panelSave} aria-pressed={saved} onClick={() => onSave(job)}>
                  {saved ? '♥ Saved' : '♡ Save Job'}
                </button>
                {!job.clp ? (
                  applied ? (
                    <span className={c.appliedTag}>✓ Applied</span>
                  ) : (
                    <button type="button" className={c.panelApply} onClick={() => setApplying(true)}>
                      Apply with CLP
                    </button>
                  )
                ) : job.applyUrl ? (
                  <a className={c.panelApply} href={job.applyUrl} target="_blank" rel="noopener">
                    Apply Now ↗
                  </a>
                ) : (
                  mailto && (
                    <a className={c.panelApply} href={mailto}>
                      Apply by Email
                    </a>
                  )
                )}
              </div>
              <span className={c.panelNote}>
                {!job.clp ? (
                  `Applies through CLP. ${job.organization} sees your name, contact and answers, and replies in your CLP Messages.`
                ) : job.applyUrl && mailto ? (
                  <>
                    Or email your application to <a href={mailto}>{job.applyEmail}</a>.
                  </>
                ) : job.applyUrl ? (
                  'Opens the application in a new tab.'
                ) : (
                  `Opens an email to ${job.applyEmail}.`
                )}
              </span>
            </div>
          </>
        )}
      </div>
    </div>,
    document.body,
  );
}
