/**
 * The Manufacturing API (clp-api scripts/deploy-manufacturing-api.sh): the second API next to the listings API, which
 * is at AWS's route limit. Same sign-in and Lambdas. Its routes are called with their full address (content/partnerPages
 * `call` and partnerSession `partnerCall` take one).
 */
const MFG_URL = (process.env.NEXT_PUBLIC_MANUFACTURING_API_URL || 'https://n8uu98qirk.execute-api.us-east-1.amazonaws.com').replace(/\/$/, '');
export const mfg = (path: string) => `${MFG_URL}${path}`;
