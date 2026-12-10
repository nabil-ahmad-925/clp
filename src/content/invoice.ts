import type { Address } from './address';
import type { Invoice } from './bulk';

/**
 * An order's invoice as a page to print or save as PDF, in a window of its own (the admin draws the same one:
 * Compete-Like-Pros-Admin lib/wholesale/invoiceHtml.ts). Every figure is the API's (clp-api shared/invoices.mjs). Pure.
 */
const METHOD: Record<string, string> = { bank: 'Bank transfer', zelle: 'Zelle', check: 'Check', card: 'Card', other: 'Other' };
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const usd = (n: number) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const invoiceDay = (iso: string) => new Date(iso.length === 10 ? `${iso}T12:00:00` : iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

/** When it's due, in words. */
export const dueWords = (inv: Invoice) => (inv.dueOn ? `Due ${invoiceDay(inv.dueOn)}` : 'Due by your order’s terms: deposit to start, balance before it ships');

export function invoiceHtml(inv: Invoice, order: { ref?: string; id: string }, billTo: string, address?: Address | null) {
  const row = (k: string, v: string, bold = false) => `<tr${bold ? ' class="b"' : ''}><td>${esc(k)}</td><td class="r">${esc(v)}</td></tr>`;
  const paid = inv.payments.map((p) => row(`Paid ${invoiceDay(p.at)} · ${METHOD[p.method] ?? p.method}${p.reference ? ` · ${p.reference}` : ''}`, `−${usd(p.amount)}`)).join('');
  const refunds = inv.refunds.map((r) => row(`Refunded ${invoiceDay(r.at)}`, usd(r.amount))).join('');
  const state = inv.status === 'Overdue' ? `OVERDUE · ${inv.daysOverdue} day${inv.daysOverdue === 1 ? '' : 's'}` : inv.status.toUpperCase();
  const where = address ? [address.line1, address.line2, `${address.city}, ${address.state} ${address.postalCode}`].filter(Boolean).join(', ') : '';
  return `<!doctype html><html><head><meta charset="utf-8"><title>${esc(inv.number)}</title><style>
body{font:14px/1.5 Inter,Arial,sans-serif;color:#121212;margin:40px;max-width:760px}h1{font:900 22px Montserrat,Arial;margin:0}
.top{display:flex;justify-content:space-between;gap:24px;margin-bottom:28px}.mut{color:#68645c}table{width:100%;border-collapse:collapse;margin-top:18px}
td{padding:9px 0;border-bottom:1px solid #f0ece4;vertical-align:top}.r{text-align:right;white-space:nowrap;padding-left:16px}.b td{font-weight:700}
.tag{display:inline-block;margin-top:6px;padding:2px 8px;border-radius:999px;font:700 11px Inter,Arial;background:#f3efe6;color:#5d574c}
@media print{body{margin:16mm}}</style></head><body>
<div class="top"><div><h1>COMPETE LIKE PROS</h1><div class="mut">competelikepros.com</div></div><div class="r"><b>INVOICE</b><div>${esc(inv.number)}</div><div class="mut">Issued ${esc(invoiceDay(inv.issuedAt))}</div><div class="mut">${esc(dueWords(inv))}</div><span class="tag">${esc(state)}</span></div></div>
<div><b>Bill to</b><div>${esc(billTo)}</div>${where ? `<div class="mut">${esc(where)}</div>` : ''}<div class="mut">Order ${esc(order.ref ?? order.id)}${inv.po ? ` · PO ${esc(inv.po)}` : ''}</div></div>
<table>${inv.lines.map((l) => row(l.label, usd(l.amount))).join('')}${row('Total', usd(inv.total), true)}${paid}${refunds}${row(inv.status === 'Cancelled' ? 'Cancelled: nothing more is owed' : 'Balance due', usd(inv.balance), true)}</table>
${inv.pending > 0 ? `<p class="mut">${esc(usd(inv.pending))} sent and being confirmed.</p>` : ''}
<p class="mut">Sold by Compete Like Pros.</p></body></html>`;
}

/** Opens it to print. False when the browser blocked the window. */
export function openInvoice(...args: Parameters<typeof invoiceHtml>) {
  const w = window.open('', '_blank');
  if (!w) return false;
  w.document.write(invoiceHtml(...args));
  w.document.close();
  w.focus();
  return true;
}
