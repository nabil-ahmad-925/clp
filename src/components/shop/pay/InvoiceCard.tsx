import type { BulkRequest, Invoice } from '@/content/bulk';
import { dueWords, openInvoice } from '@/content/invoice';
import { money } from './PaySummary';
import p from './pay.module.css';

const STATE = { Due: ['Due', '#F2F1ED', '#444444'], Overdue: ['Overdue', '#FBEAE8', '#B03A2E'], Paid: ['Paid', '#E7F3EC', '#1E7A45'], Cancelled: ['Cancelled', '#F2F1ED', '#444444'] } as const;

/**
 * Their invoice from CLP (issued when they approved the quote, clp-api shared/invoices.mjs): its number, where it
 * stands, when it's due, and Print Invoice (a page of its own to print or save as PDF).
 */
export default function InvoiceCard({ r, inv }: { r: BulkRequest; inv: Invoice }) {
  const [word, bg, fg] = STATE[inv.status];
  const billTo = [r.contact?.organization, r.contact?.name].filter(Boolean).join(' · ') || 'You';
  return (
    <section className={p.card} aria-label="Your invoice">
      <span className={p.kicker}>YOUR INVOICE</span>
      <strong className={p.item}>
        {inv.number}{' '}
        <span style={{ marginLeft: 6, padding: '2px 8px', borderRadius: 999, fontSize: 12, fontWeight: 700, background: bg, color: fg, verticalAlign: 'middle' }}>
          {inv.status === 'Overdue' ? `${word} · ${inv.daysOverdue} day${inv.daysOverdue === 1 ? '' : 's'}` : word}
        </span>
      </strong>
      <span className={p.mut}>{inv.status === 'Paid' ? `Paid in full · ${money(inv.total)}` : inv.status === 'Cancelled' ? 'This order was cancelled. Nothing more is owed.' : `${money(inv.balance)} left of ${money(inv.total)} · ${dueWords(inv)}`}</span>
      <span className={p.acts}>
        <button type="button" className={p.light} onClick={() => openInvoice(inv, r, billTo, r.contact?.address) || window.alert('Allow pop-ups for this site to see your invoice.')}>
          Print Invoice
        </button>
      </span>
    </section>
  );
}
