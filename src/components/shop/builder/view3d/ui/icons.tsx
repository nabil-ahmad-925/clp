/** The 3D view's icons (the design's V3I). */
const P = { viewBox: '0 0 20 20', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true };
export const Cube = () => (
  <svg {...P}>
    <path d="M10 2.5 17 6.3v7.4L10 17.5 3 13.7V6.3Z" />
    <path d="M3 6.3 10 10l7-3.7M10 10v7.5" />
  </svg>
);
export const Rot = () => (
  <svg {...P}>
    <path d="M16.5 10a6.5 6.5 0 1 1-2-4.7" />
    <path d="M15 2.8v3.4h-3.4" />
  </svg>
);
export const Home = () => (
  <svg {...P}>
    <path d="M3.5 9.5 10 4l6.5 5.5" />
    <path d="M5.5 8.5V16h9V8.5" />
  </svg>
);
export const Full = () => (
  <svg {...P}>
    <path d="M3.5 7.5v-4h4M16.5 7.5v-4h-4M3.5 12.5v4h4M16.5 12.5v4h-4" />
  </svg>
);
export const Exit = () => (
  <svg {...P}>
    <path d="M7.5 3.5v4h-4M12.5 3.5v4h4M7.5 16.5v-4h-4M12.5 16.5v-4h4" />
  </svg>
);
export const Save = () => (
  <svg {...P}>
    <path d="M10 3.5v9M6 8.5l4 4 4-4M4 15.5h12" />
  </svg>
);
