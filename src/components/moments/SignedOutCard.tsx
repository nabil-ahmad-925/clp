import Link from 'next/link';
import m from './site.module.css';

/** Moments for someone signed out: what it is, and Sign In (back here after). */
export default function SignedOutCard({ next = '/moments/' }: { next?: string }) {
  return (
    <div className={m.signedOut}>
      <strong>Sign in to see your Moments</strong>
      <span>Albums from your club, team, tournament or challenge host open for the people they share the code with, signed in to CLP.</span>
      <Link href={`/sign-in/?next=${encodeURIComponent(next)}`} className={m.signIn}>
        Sign In
      </Link>
    </div>
  );
}
