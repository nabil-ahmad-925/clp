import { bookingMoney } from '@/content/bookingPrice';
import type { VenuePackage, VenueSpace } from '@/content/venue';
import b from '@/components/sections/BookingModal.module.css';
import { ACTIVITIES, RENTER_KINDS, type VenueForm } from './venueForm';
import { hoursOffered } from './venuePrice';
import v from './venue.module.css';

type Props<T> = { of: T; form: VenueForm; set: (patch: Partial<VenueForm>) => void };

/** A party: how many guests (extra ones priced), its add-ons and who it's for. */
export function PartyFields({ of: p, form, set }: Props<VenuePackage>) {
  const flip = (name: string) => set({ addons: form.addons.includes(name) ? form.addons.filter((x) => x !== name) : [...form.addons, name] });
  return (
    <>
      <div className={b.fields}>
        <label className={b.field}>
          Guests
          <input className={b.input} type="number" min={1} max={p.guestsMax} inputMode="numeric" value={form.guests} onChange={(e) => set({ guests: e.target.value })} />
          <span className={b.hint}>{p.extraGuest ? `Extra guests ${bookingMoney(p.extraGuest)} each over ${p.guestsMin}` : `Up to ${p.guestsMax}`}</span>
        </label>
        <label className={b.field}>
          Who it’s for (optional)
          <input className={b.input} maxLength={120} value={form.honoree} onChange={(e) => set({ honoree: e.target.value })} />
        </label>
      </div>
      {p.addons.length > 0 && (
        <div className={v.block}>
          <span className={b.label}>Add-Ons</span>
          <div className={v.chips}>
            {p.addons.map((a) => (
              <button key={a.name} type="button" className={v.chip} aria-pressed={form.addons.includes(a.name)} onClick={() => flip(a.name)}>
                {a.name} · {bookingMoney(a.price)}
                {a.per === 'guest' ? '/guest' : ''}
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

/** How long the space is needed: before the times, which depend on it. */
export const HoursField = ({ of: s, form, set }: Props<VenueSpace>) => (
  <label className={b.field}>
    How Long
    <select className={b.input} value={form.hours} onChange={(e) => set({ hours: Number(e.target.value), time: '' })}>
      {hoursOffered(s).map((h) => (
        <option key={h} value={h}>
          {h} {h === 1 ? 'hour' : 'hours'}
        </option>
      ))}
    </select>
  </label>
);

/** A space: what for, how many people, who's asking, and kids there without a parent. */
export function RentalFields({ form, set }: Omit<Props<VenueSpace>, 'of'>) {
  return (
    <div className={b.fields}>
      <label className={b.field}>
        What it’s for
        <select className={b.input} value={form.activity} onChange={(e) => set({ activity: e.target.value })}>
          {ACTIVITIES.map(([id, label]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label className={b.field}>
        How many people
        <input className={b.input} type="number" min={1} inputMode="numeric" value={form.headcount} onChange={(e) => set({ headcount: e.target.value })} />
      </label>
      <label className={b.field}>
        Booking as
        <select className={b.input} value={form.kind} onChange={(e) => set({ kind: e.target.value })}>
          {RENTER_KINDS.map(([id, label]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label className={b.field}>
        Organization (optional)
        <input className={b.input} maxLength={160} autoComplete="organization" value={form.organization} onChange={(e) => set({ organization: e.target.value })} />
      </label>
      <label className={`${b.check} ${b.fieldWide}`}>
        <input type="checkbox" checked={form.kids} onChange={(e) => set({ kids: e.target.checked })} />
        <span className={b.box} aria-hidden />
        <span>Kids will be there without a parent</span>
      </label>
      {form.kids && (
        <label className={`${b.field} ${b.fieldWide}`}>
          Supervising adult
          <input className={b.input} maxLength={200} value={form.supervisor} onChange={(e) => set({ supervisor: e.target.value })} />
        </label>
      )}
    </div>
  );
}
