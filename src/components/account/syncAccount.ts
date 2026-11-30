import { cartChanged, getCart, joinAccountCart, switchCartId } from '@/content/cart';
import { forgetAgreement, joinAgreement } from '@/content/expectationsAgreement';
import { forgetSubscriptions } from '@/components/partners/subscribe/subscriptionStore';
import { forgetFavorites, joinFavorites, loadFavorites } from '@/components/shop/favoritesSync';
import { joinStudioDrafts } from '@/content/wsStudio';
import { forgetStudioDrafts } from '@/content/wsStudioDrafts';
import { joinBuilderDrafts } from '@/content/wsBuilder';
import { forgetLicenseCodes } from '@/content/wsLicenses';
import { forgetBuilderDrafts } from '@/content/wsBuilderDrafts';
import { forgetBag, joinBag, loadBag } from '@/components/shop/bag/bagStore';

/**
 * What a guest keeps in this browser (their cart, their favorites, the partner pages they subscribed to, their "I agree"
 * on the Expectations & Commitment, their design studio and product builder drafts, their Wholesale quote requests not sent yet) and the account they sign in to. Signing in joins the guest's to the account's, and
 * from then on the account's are used (on every device). Signing out leaves them with the account and starts this
 * browser afresh, so the next person here doesn't see them.
 *
 * "clp-account-owner" remembers whose this browser's cart and favorites are (a user id, '' for a guest): a page load
 * after signing in or out (here, in another tab, or a sign-in that ran out) finishes the switch.
 */
const OWNER = 'clp-account-owner';

const readOwner = () => {
  try {
    return localStorage.getItem(OWNER) ?? '';
  } catch {
    return '';
  }
};
const writeOwner = (id: string) => {
  try {
    if (id) localStorage.setItem(OWNER, id);
    else localStorage.removeItem(OWNER);
  } catch {
    // Storage blocked: checked again on the next page.
  }
};

/** Tells the cart badges about the cart now in use. */
const showCart = () => getCart().then(cartChanged, () => {});

function signedOut() {
  switchCartId();
  forgetFavorites();
  forgetSubscriptions();
  forgetAgreement();
  forgetStudioDrafts();
  forgetBuilderDrafts();
  forgetLicenseCodes();
  forgetBag();
  writeOwner('');
  void showCart();
}

async function signedIn(userId: string) {
  await Promise.all([joinAccountCart(), joinFavorites(), joinAgreement(), joinStudioDrafts(), joinBuilderDrafts(), joinBag()]);
  writeOwner(userId);
  void showCart();
}

let running: Promise<void> | null = null;

/** Settles once this browser is in line with the account (a guest's drafts joined to it on sign-in). */
export const accountReady = () => running ?? Promise.resolve();

/** Brings this browser in line with who's signed in (`userId`, '' for nobody). Failures are tried again on the next page. */
export function syncAccount(userId: string) {
  const step = async () => {
    const owner = readOwner();
    if (owner && owner !== userId) signedOut();
    if (!userId) return;
    if (owner === userId) await Promise.all([loadFavorites(), loadBag()]);
    else await signedIn(userId);
  };
  running = (running ?? Promise.resolve()).then(step).catch(() => {});
  return running;
}
