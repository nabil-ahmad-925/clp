/* eslint-disable @next/next/no-img-element -- a buyer's photo, as they uploaded it. */
import Modal from './Modal';
import r from './reviews.module.css';

/** A review's photo, big. */
export default function PhotoView({ src, onClose }: { src: string; onClose: () => void }) {
  return (
    <Modal title="Photo From a Review" onClose={onClose} wide>
      <div className={r.big}>
        <img src={src} alt="A photo from a review" />
      </div>
    </Modal>
  );
}
