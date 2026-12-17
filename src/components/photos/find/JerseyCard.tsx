'use client';

import { useState, type FormEvent } from 'react';
import f from './find.module.css';

/** A jersey number as photographers tag it: up to 3 digits ("07" is its own shirt), as the API checks it. */
const JERSEY = /^\d{1,3}$/;

/**
 * Jersey Number (the design's card on an album page): the number, then Search. The photos the photographer tagged
 * with it come back from the API (GET /albums/<id>?number=); the page shows them in its grid.
 */
export default function JerseyCard({ number, onSearch }: { number: string; onSearch: (number: string) => void }) {
  const [value, setValue] = useState(number);
  const [error, setError] = useState('');
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const n = value.trim().replace(/^#/, '');
    if (!JERSEY.test(n)) return setError('Enter a jersey number, up to 3 digits.');
    setError('');
    onSearch(n);
  };
  return (
    <form className={`${f.card} ${f.jersey}`} onSubmit={submit} noValidate>
      <div className={f.text}>
        <h2 className={f.title}>Jersey Number</h2>
        <div className={f.row}>
          <input
            className={f.number}
            inputMode="numeric"
            autoComplete="off"
            maxLength={4}
            placeholder="#14"
            aria-label="Jersey number"
            aria-invalid={Boolean(error)}
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
          <button type="submit" className={f.primary}>
            Search
          </button>
        </div>
        <p className={f.note}>The photographer tags the numbers on each photo. Covered or blurry numbers are checked by hand, so a few photos may join later.</p>
      </div>
      {error && (
        <p className={f.status} data-tone="error" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
