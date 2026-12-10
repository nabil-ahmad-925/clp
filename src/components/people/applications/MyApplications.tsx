'use client';

import Link from 'next/link';
import PeopleShell, { Skeleton } from '../PeopleShell';
import s from '../people.module.css';
import ApplicationItem from './ApplicationItem';
import { useMyApplications } from './useMyApplications';

/** My Applications (/my-recruiting/applications/): every partner role applied to with the account's e-mail. */
export default function MyApplications() {
  return (
    <PeopleShell
      title="My Applications"
      sub="Every partner you applied to with this account’s e-mail. Partners never see your applications to other partners."
      actions={
        <Link href="/jobs/" className={s.primary}>
          Find Jobs
        </Link>
      }
    >
      {() => <List />}
    </PeopleShell>
  );
}

function List() {
  const { data, error, reload } = useMyApplications();
  if (error)
    return (
      <div className={`${s.card} ${s.row}`}>
        <span className={`${s.error} ${s.spacer}`}>{error}</span>
        <button type="button" className={`${s.secondary} ${s.sm}`} onClick={reload}>
          Try Again
        </button>
      </div>
    );
  if (!data) return <Skeleton />;
  if (!data.items.length)
    return (
      <div className={s.card}>
        <strong className={s.cardTitle}>No Applications Yet</strong>
        <p className={s.muted}>Apply with CLP on any job and it shows here, with where it stands and its messages. Apply with this account’s e-mail so it’s listed.</p>
        <div className={s.row}>
          <Link href="/jobs/" className={s.primary}>
            Find Jobs
          </Link>
        </div>
      </div>
    );
  return (
    <div className={s.grid2}>
      {data.items.map((a) => (
        <ApplicationItem key={a.threadId} a={a} onChanged={reload} />
      ))}
    </div>
  );
}
