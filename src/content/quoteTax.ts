/**
 * A Wholesale quote's sales tax as the quote kept it (clp-api shared/wholesale-tax.mjs): taxed on the goods in states
 * where CLP collects, none with a tax-exempt certificate or for clothing a state doesn't tax. Older quotes have none.
 */
export type QuoteTax = { st: string; rate: number | null; amount: number; why: string; cert?: { id: string; type: string; who: string } };

const usd = (n: number) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** After the quote's total: " + $37.53 sales tax (MA)", " · tax exempt", or ''. */
export function taxNote(t: QuoteTax | undefined) {
  if (!t) return '';
  if (t.amount > 0) return ` + ${usd(t.amount)} sales tax (${t.st})`;
  return t.why === 'exempt' ? ' · tax exempt' : '';
}

/** The order summary's row: [label, value], or null when there's nothing to say. */
export function taxRow(t: QuoteTax | undefined): [string, string] | null {
  if (!t) return null;
  if (t.amount > 0) return [`Sales tax (${t.st} ${t.rate}%)`, usd(t.amount)];
  if (t.why === 'exempt') return ['Sales tax', 'Exempt (certificate on file)'];
  if (t.why === 'clothing') return ['Sales tax', `None on clothing in ${t.st}`];
  return null;
}
