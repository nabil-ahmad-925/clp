import type { LiveVideo } from '@/content/albums';

const KIND = { clip: 'Clip', full: 'Full game video', reel: 'Highlight reel' } as const;

/** "0:42", "12:10". */
export const length = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.round(seconds % 60)).padStart(2, '0')}`;

/** What a video is and costs under its tile: "Clip · $6", "Full game video · $29". */
export const priceOf = (video: LiveVideo) => `${KIND[video.kind]}${video.price !== undefined ? ` · $${video.price}` : ''}`;
