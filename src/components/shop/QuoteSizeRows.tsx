import { addsTotal, addsWords, type SizeAdd } from '@/content/sizeAdds';

const usd = (n: number) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** A quote's bigger sizes as two more cells of its rows ("Bigger sizes · 2 × 2XL +$2.00 · $4.00"), none without them. */
export default function QuoteSizeRows({ adds }: { adds?: SizeAdd[] }) {
  if (!adds?.length) return null;
  return (
    <>
      <span>Bigger sizes · {addsWords(adds)}</span>
      <strong>{usd(addsTotal(adds))}</strong>
    </>
  );
}
