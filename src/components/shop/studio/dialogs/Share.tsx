'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ROLE_WORDS, type ShareMode, type ShareRole } from '@/content/wsShare';
import { cx } from '../cx';
import Icon from '../Icon';
import Dialog from './Dialog';
import { useShare } from './useShare';

/**
 * Share this design (the design's v18a shDlg): the link and who can open it, invite people with a role, the people
 * with access (role, remove), Allow comments. A partner's saved design only: a guest is asked to sign in.
 */
const SVG = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, viewBox: '0 0 24 24', 'aria-hidden': true };
const IC: Record<ShareMode | 'info', React.ReactNode> = {
  invited: (
    <svg {...SVG}>
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </svg>
  ),
  org: (
    <svg {...SVG}>
      <circle cx="9" cy="8" r="3" />
      <path d="M3 20a6 6 0 0 1 12 0M16 11a3 3 0 1 0 0-6M21 20a6 6 0 0 0-4-5.6" />
    </svg>
  ),
  view: (
    <svg {...SVG}>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
    </svg>
  ),
  info: (
    <svg {...SVG}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v6M12 7.5v.5" />
    </svg>
  ),
};
const modes = (org: string): [ShareMode, string, string][] => [
  ['invited', 'Only people you invite', 'Only people on the list below can open it.'],
  ['org', `Anyone at ${org} with the link`, 'Teammates on your partner account can view it with the link.'],
  ['view', 'Anyone with the link can view', 'Anyone with the link can view it. They can’t make changes.'],
];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type Props = { designId: string; /** The views' pictures, uploaded (for the shared page). */ pictures: () => Promise<{ view: string; url: string }[]>; /** Something to save (it's on its way): else there's nothing to share yet. */ saving: boolean; partner: boolean; org: string; you: string; toast: (m: string) => void; close: () => void };

export default function Share({ designId, pictures, saving, partner, org, you, toast, close }: Props) {
  const done = (
    <button type="button" className={cx('d3btn')} onClick={close}>
      Done
    </button>
  );
  if (!partner) {
    return (
      <Dialog title="Share This Design" close={close} foot={done}>
        <p className={cx('d3sm')} style={{ marginTop: 0 }}>
          Sharing is for CLP partner accounts: your design saves to your account, and your team opens it from a private link. Your draft stays in this browser until then.
        </p>
        <Link className={cx('d3btn')} href="/sign-in/?tab=partner" style={{ display: 'inline-flex', alignItems: 'center', marginTop: 12, textDecoration: 'none' }}>
          Sign In as a Partner
        </Link>
      </Dialog>
    );
  }
  if (!designId && !saving) {
    return (
      <Dialog title="Share This Design" close={close} foot={done}>
        <p className={cx('d3sm')} style={{ marginTop: 0 }}>
          Add something to your design first. It saves to My Designs, and then you can share its link.
        </p>
      </Dialog>
    );
  }
  return <Owner designId={designId} pictures={pictures} org={org} you={you} toast={toast} close={close} done={done} />;
}

function Owner({ designId, pictures, org, you, toast, close, done }: Omit<Props, 'partner' | 'saving'> & { done: React.ReactNode }) {
  const sh = useShare(designId, toast, pictures);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<ShareRole>('comment');
  const s = sh.share;
  const M = modes(org);
  const cur = M.find((m) => m[0] === s?.mode) ?? M[1];
  const copy = () => {
    if (!s) return;
    navigator.clipboard?.writeText(s.link).then(() => toast('Link copied'), () => toast('Select the link and copy it'));
  };
  const invite = async () => {
    const e = email.trim().toLowerCase();
    if (!EMAIL.test(e)) return toast('Enter a valid email address');
    if (await sh.act({ action: 'invite', email: e, role })) setEmail('');
  };
  if (!designId || (!s && !sh.error)) {
    return (
      <Dialog title="Share This Design" close={close} foot={done}>
        <div aria-busy="true">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className={cx('sh-sk')} style={{ width: i % 2 ? '70%' : '100%' }} />
          ))}
        </div>
      </Dialog>
    );
  }
  if (!s) {
    return (
      <Dialog title="Share This Design" close={close} foot={done}>
        <div className={cx('d3warn')} role="alert">
          <b>Sharing didn’t load</b>
          {sh.error}
          <div className={cx('d3wb')}>
            <button type="button" className={cx('d3btn')} onClick={sh.retry}>
              Try Again
            </button>
          </div>
        </div>
      </Dialog>
    );
  }
  return (
    <Dialog title="Share This Design" close={close} foot={done}>
      <div className={cx('sh-sec')}>
        <h4>Link</h4>
        <div className={cx('sh-acc')}>
          <span className={cx('ic')}>{IC[cur[0]]}</span>
          <select aria-label="Who can open the link" value={s.mode} disabled={sh.busy} onChange={(e) => void sh.act({ action: 'mode', mode: e.target.value as ShareMode }, `Link access: ${M.find((m) => m[0] === e.target.value)?.[1].toLowerCase()}`)}>
            {M.map(([k, n]) => (
              <option key={k} value={k}>
                {n}
              </option>
            ))}
          </select>
        </div>
        <p className={cx('sh-help')}>{cur[2]}</p>
        <div className={cx('d3row2')} style={{ marginTop: 10 }}>
          <input value={s.link} readOnly aria-label="Link to this design" onFocus={(e) => e.currentTarget.select()} />
          <button type="button" className={cx('d3btn')} onClick={copy}>
            Copy Link
          </button>
        </div>
      </div>
      <div className={cx('sh-sec')}>
        <h4>Invite People</h4>
        <div className={cx('d3row2')}>
          <input type="email" placeholder="name@club.org" aria-label="Email address" value={email} onChange={(e) => setEmail(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && void invite()} />
          <select aria-label="Role" value={role} onChange={(e) => setRole(e.target.value as ShareRole)} style={{ flex: '0 0 140px' }}>
            {Object.entries(ROLE_WORDS).map(([k, n]) => (
              <option key={k} value={k}>
                {n}
              </option>
            ))}
          </select>
          <button type="button" className={cx('d3btn')} disabled={sh.busy} onClick={() => void invite()}>
            Send Invite
          </button>
        </div>
        <ul className={cx('d3ppl')}>
          <li>
            <span className={cx('av')}>{(org || you).slice(0, 2).toUpperCase()}</span>
            <span className={cx('n')}>
              You<small>{org || you}</small>
            </span>
            <span className={cx('rl')}>Owner</span>
          </li>
          {s.people.map((p) => (
            <li key={p.e}>
              <span className={cx('av')}>{p.e.slice(0, 2).toUpperCase()}</span>
              <span className={cx('n')}>
                {p.e}
                <small>{p.st === 'joined' ? 'Joined' : 'Invite sent'}</small>
              </span>
              <select aria-label={`Role for ${p.e}`} value={p.role} disabled={sh.busy} onChange={(e) => void sh.act({ action: 'role', email: p.e, role: e.target.value as ShareRole }, `${p.e} ${ROLE_WORDS[e.target.value as ShareRole].toLowerCase().replace('can ', 'can now ')}`)}>
                {Object.entries(ROLE_WORDS).map(([k, n]) => (
                  <option key={k} value={k}>
                    {n}
                  </option>
                ))}
              </select>
              <button type="button" className={cx('d3ic')} aria-label={`Remove ${p.e}`} title="Remove" disabled={sh.busy} onClick={() => void sh.act({ action: 'remove', email: p.e }, `Removed ${p.e}`)}>
                <Icon k="x" />
              </button>
            </li>
          ))}
        </ul>
        <label className={cx('d3cb')} style={{ marginTop: 12 }}>
          <input type="checkbox" checked={s.comments} disabled={sh.busy} onChange={(e) => void sh.act({ action: 'comments', on: e.target.checked }, e.target.checked ? 'Comments on' : 'Comments off')} />
          Allow comments
        </label>
        <div className={cx('sh-note')}>
          {IC.info}
          <span>Teammates can comment on placement and colors. Only you can place the order. Prices show only to partner accounts.</span>
        </div>
      </div>
    </Dialog>
  );
}
