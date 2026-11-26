import Link from 'next/link';
import Modal from './Modal';
import r from './reviews.module.css';

/** "How reviews work" (the design's, for a guest): who writes reviews and the badge, and where to ask instead. */
export default function HowReviews({ onAsk, onClose }: { onAsk: () => void; onClose: () => void }) {
  return (
    <Modal
      title="How Reviews Work"
      onClose={onClose}
      foot={
        <>
          <button type="button" className={r.light} onClick={onAsk}>
            Ask a Question
          </button>
          <Link href="/sign-in/?tab=partner" className={r.dark}>
            Sign In as a Partner
          </Link>
        </>
      }
    >
      <p>
        Partners who ordered this item can write a review from their account. Reviews tied to a CLP order show a <b>Verified partner</b> badge, and we never hide low ratings.
      </p>
      <p>Have a question before you order? Ask it under Questions. Anyone can ask, and CLP answers within 1 business day.</p>
    </Modal>
  );
}
