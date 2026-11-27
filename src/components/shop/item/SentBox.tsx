import Link from 'next/link';
import type { BulkKind, BulkRequest } from '@/content/bulk';
import { CLIENT_STEPS } from '@/content/requestStatus';
import { shopHref } from '@/content/storefront';
import { handlerOf, type WsItem } from '@/content/wholesale';
import SendFilesNow from '../SendFilesNow';
import w from '../wholesale.module.css';

/** Sent (the item page's): the order or quote request with its reference, what happens next and the steps. */
export default function SentBox({ done, total, item, partner, onShowRequests }: { done: { kind: BulkKind; ref: string; r: BulkRequest }; total: number; item: WsItem; partner: boolean; onShowRequests: () => void }) {
  return (
  <div className={w.done}>
    <span className={w.doneHead}>
      <span className={w.doneMark}>✓</span>
      <span>
        <strong>{done.kind === 'order' ? 'Order placed' : 'Quote requested'}</strong>
        <span>{[done.ref, `${total} pieces`, item.name].filter(Boolean).join(' · ')}</span>
      </span>
    </span>
    <span className={w.doneText}>
      {done.kind === 'order' ? 'Next, send your production files (vector logo and the rest) from Quote Requests. We send a final proof before production.' : `You’ll get a quote from ${handlerOf(item)} within 2 business days. Send your production files from Quote Requests to start sooner.`}
    </span>
    <SendFilesNow request={done.r} partner={partner} />
    <span className={w.doneSteps}>
      {CLIENT_STEPS.map((label, i) => (
        <span key={label} data-on={false} data-now={i === 0}>
          <i />
          {label}
        </span>
      ))}
    </span>
    <span className={w.doneBtns}>
      <button type="button" className={w.goldBtn} onClick={onShowRequests}>
        View Quote Requests
      </button>
      <Link href={shopHref({ view: 'bulk' })} className={w.ghostBtn}>
        Keep Browsing
      </Link>
    </span>
  </div>
  );
}
