import type { BulkRequest, FileKey, ProductionFile, RequestAction, RequestActionInput } from '@/content/bulk';
import st from './requestStage.module.css';

type Act = (action: RequestAction, input: RequestActionInput) => void;

const FREE_WHY = { reorder: 'Free on your reorder.', licensed: 'Free with licensed art.' } as const;

/**
 * "Have CLP Do It · fee" (the design's Quote Requests file block): no file for one CLP can make? CLP makes it for
 * Artwork Fees' price (the API's `clpFees`: free on a reorder or with licensed art), added to their order. Not while an
 * offer of ours waits on this file (they answer that one), and not when CLP switched that fee off.
 */
export default function HaveClpDoIt({ r, k, f, busy, act }: { r: BulkRequest; k: FileKey; f: ProductionFile; busy: string; act: Act }) {
  const offered = (r.services ?? []).some((s) => s.fileKey === k && s.status === 'offered');
  if (!f.clpMakes || offered || !(f.status === 'missing' || f.status === 'changes')) return null;
  const fee = r.clpFees?.[k];
  if (fee && !fee.on) return null;
  const price = !fee ? '' : fee.waived || !fee.amount ? ' · Free' : ` · $${fee.amount.toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
  const note = fee?.waived ? FREE_WHY[fee.waived] : 'No file? We make it, added to your order.';
  return (
    <span className={st.acts} style={{ alignItems: 'center' }}>
      <button type="button" className={st.light} disabled={Boolean(busy)} onClick={() => act('ask-clp-make', { fileKey: k })}>
        {busy === 'ask-clp-make' ? 'Asking…' : `Have CLP Do It${price}`}
      </button>
      <span style={{ color: '#666', fontSize: 13 }}>{note}</span>
    </span>
  );
}
