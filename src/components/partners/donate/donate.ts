import type { PartnerDonations } from '@/content/partnerPages';

/** Where a donation is paid, as supporters read it. A link from before CLP's provider list isn't named. */
const PROVIDER_NAMES: Record<PartnerDonations['provider'], string> = { stripe: 'Stripe', paypal: 'PayPal', givebutter: 'Givebutter', zeffy: 'Zeffy', donorbox: 'Donorbox', gofundme: 'GoFundMe', link: '' };

const MAX = 100_000;

/** "$25", "$12.50": whole dollars without cents. */
export const dollars = (n: number) => `$${n.toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;

/** A typed amount ("25", "$25.50", "1,000") in dollars with at most cents, from $1 to $100,000, or null. */
export function parseAmount(text: string): number | null {
  const s = text.trim().replace(/^\$/, '').replace(/,/g, '');
  if (!/^\d+(\.\d{1,2})?$/.test(s)) return null;
  const n = Number(s);
  return n >= 1 && n <= MAX ? n : null;
}

/** A plausible e-mail address (the payment page checks it again). */
export const isEmail = (text: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text.trim());

/** The donation payment page of a partner, on the amount picked (none: the one it starts on). */
export const donatePageHref = (slug: string, amount: number | null) => `/donate/?p=${encodeURIComponent(slug)}${amount === null ? '' : `&amount=${amount}`}`;

/** Whether the payment page takes the e-mail in its link: only Stripe's does. */
export const takesEmail = (d: PartnerDonations) => d.provider === 'stripe';

/** A PayPal.Me page (paypal.me/name), the only PayPal link that takes an amount. */
const isPayPalMe = (d: PartnerDonations, u: URL) => d.provider === 'paypal' && u.hostname.toLowerCase() === 'paypal.me' && u.pathname.split('/').filter(Boolean).length === 1;

/**
 * Where Pay goes: the partner's own payment link (the API only keeps https links on the provider's own site), carrying
 * what the donation page asked for, as far as the provider takes it.
 *  - Stripe Payment Links: the amount in cents (it only counts on a "customers choose what to pay" link), the e-mail, and
 *    a reference so the partner sees which payments came from CLP (docs.stripe.com/payment-links/customize).
 *  - PayPal.Me: the amount (paypal.me/name/25USD).
 *  - Others take nothing: the supporter enters the amount there.
 */
export function paymentUrl(d: PartnerDonations, { slug, amount, email }: { slug: string; amount: number; email: string }): string {
  const u = new URL(d.link);
  if (d.provider === 'stripe') {
    u.searchParams.set('prefilled_amount', String(Math.round(amount * 100)));
    if (isEmail(email)) u.searchParams.set('prefilled_email', email.trim());
    u.searchParams.set('client_reference_id', `clp-${slug}`);
  } else if (isPayPalMe(d, u)) {
    u.pathname = `${u.pathname.replace(/\/$/, '')}/${amount}USD`;
  }
  return u.toString();
}

/** What happens after Pay, under the button. */
export function payNote(d: PartnerDonations, amount: number | null): string {
  const provider = PROVIDER_NAMES[d.provider];
  const what = amount === null ? 'your amount' : dollars(amount);
  return `You’re leaving Compete Like Pros. ${provider ? `You confirm ${what} and pay on ${provider}’s secure page.` : `You confirm ${what} and pay on the next page.`}`;
}
