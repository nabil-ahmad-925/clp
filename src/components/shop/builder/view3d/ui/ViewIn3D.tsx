'use client';

import { Cube } from './icons';
import s from './view3d.module.css';

/** View in 3D on the review (the design's v3rv): opens the 3D view full screen. */
export default function ViewIn3D({ open }: { open: () => void }) {
  return (
    <button type="button" className={s.rv} onClick={open}>
      <Cube />
      <span>
        <b>View in 3D</b>
        <small>Rotate it, zoom in on the details and save an image to share</small>
      </span>
    </button>
  );
}
