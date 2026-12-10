'use client';

import { useState } from 'react';
import type { BulkRequest } from '@/content/bulk';
import { requestBlocks, withFreshOrder } from '@/content/bulkOrder';
import { needsYou } from '@/content/requestStatus';
import type { WsItem } from '@/content/wholesale';
import type { Wholesale } from './wholesaleStore';
import w from './wholesale.module.css';
import ContactModal from './RequestContact';
import RequestsLoading from './RequestsLoading';
import OrderCard from './OrderCard';
import RequestCard from './RequestCard';
import { useScrollToRequest } from './useScrollToRequest';

// Where a request stands and whether it waits on them: content/requestStatus.ts (the partner admin uses it too).
export { needsYou };

/**
 * Quote Requests (the Wholesale board's page): every quote request and order with its status, where it is, the CLP
 * team's note (the quote, an artwork change, the approval), tracking once it ships, and what to do next: approve the
 * quote, ask for changes, decline, send new artwork, or contact us.
 */
/** A request's catalog item: by its item id, or (requests sent before the catalog API) the item its design names. */
const itemOf = (r: BulkRequest, catalog: WsItem[]) => catalog.find((i) => i.id === r.itemId) ?? catalog.find((i) => i.id === (r.design as { wholesaleItem?: string } | null)?.wholesaleItem);

export default function WholesaleRequests({
  items,
  catalog,
  partner,
  ws,
  onChange,
  onSaved,
  loading = false,
  failed = false,
  onRetry,
}: {
  items: BulkRequest[];
  /** Still loading them: placeholders, never "No quote requests yet". */
  loading?: boolean;
  /** The last load failed (shown with Try Again, never as an empty list). */
  failed?: boolean;
  onRetry?: () => void;
  /** The live catalog (empty while it loads: the requests show with their own names). */
  catalog: WsItem[];
  partner: boolean;
  ws: Wholesale;
  onChange: (r: BulkRequest) => void;
  onSaved?: () => void;
}) {
  const [contact, setContact] = useState<BulkRequest | 'general' | null>(null);
  const list = items.filter((r) => r.kind !== 'saved');
  const saved = items.length - list.length;
  const waiting = list.filter(needsYou).length;
  useScrollToRequest(!loading && list.length > 0);
  return (
    <section className={w.reqPage}>
      <div className={w.reqPageHead}>
        <span>
          <h2>Quote Requests</h2>
          <span>Production files, quotes and orders in one place.</span>
        </span>
        <span className={w.reqPageRight}>
          <span>{loading ? 'Loading your requests…' : waiting ? `${waiting} ${waiting === 1 ? 'needs' : 'need'} your attention` : 'Nothing needs you right now'}</span>
          {partner && saved > 0 && onSaved && (
            <button type="button" className={w.pillBtn} onClick={onSaved}>
              Saved designs ({saved})
            </button>
          )}
          <button type="button" className={w.pillBtn} onClick={() => setContact('general')}>
            Contact Us
          </button>
        </span>
      </div>
      {loading && <RequestsLoading />}
      {!loading && failed && (
        <div className={w.empty} role="alert">
          <strong>We couldn’t load your quote requests</strong>
          <span>Check your connection and try again. Your requests are safe.</span>
          {onRetry && (
            <button type="button" className={w.darkSm} onClick={onRetry}>
              Try Again
            </button>
          )}
        </div>
      )}
      {!loading && !failed && list.length === 0 && (
        <div className={w.empty}>
          <strong>No quote requests yet</strong>
          <span>Open any item, add your logo and quantities, and request a quote. It shows here with every update.</span>
        </div>
      )}
      {/* Several items checked out together: one order around its items (content/bulkOrder.ts). */}
      {requestBlocks(list).map((b) =>
        b.kind === 'one' ? (
          <RequestCard key={b.r.id} r={b.r} item={itemOf(b.r, catalog)} partner={partner} ws={ws} onChange={onChange} onContact={() => setContact(b.r)} />
        ) : (
          <OrderCard key={b.info.ref} info={b.info} lines={b.lines} partner={partner} onItems={(items) => withFreshOrder(b.lines, items).forEach(onChange)}>
            {b.lines.map((r) => (
              <RequestCard key={r.id} r={r} item={itemOf(r, catalog)} partner={partner} ws={ws} onChange={(next) => withFreshOrder(b.lines, [next]).forEach(onChange)} onContact={() => setContact(r)} />
            ))}
          </OrderCard>
        ),
      )}
      {contact && <ContactModal r={contact === 'general' ? null : contact} itemName={contact === 'general' ? '' : (itemOf(contact, catalog)?.name ?? contact.itemName)} onClose={() => setContact(null)} />}
    </section>
  );
}
