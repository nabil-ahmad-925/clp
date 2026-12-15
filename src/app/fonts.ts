import { Archivo, Instrument_Sans, Lato, Montserrat, Open_Sans, Playfair_Display, Poppins } from 'next/font/google';
import localFont from 'next/font/local';

// Oswald, Roboto and Host Grotesk are self-hosted (./fonts, Google's latin variable files): Google Fonts now answers
// next/font's download with `/l/font?kit=…&skey=…` addresses that Turbopack can't resolve ("queries have exactly one
// entry"), which broke every page in dev and would break a build the same way.

export const openSans = Open_Sans({
  subsets: ['latin', 'latin-ext'],
  weight: ['300', '400', '600', '700', '800'],
  style: ['normal', 'italic'],
  variable: '--font-open-sans',
  display: 'swap',
});

// The original site loads Montserrat 700 and Playfair 400/700/900 only; matching that keeps weights identical.
// 800 is the new design's listing cards and partner names.
export const montserrat = Montserrat({
  subsets: ['latin'],
  weight: ['700', '800'],
  variable: '--font-montserrat',
  display: 'swap',
});

export const oswald = localFont({
  src: [{ path: './fonts/oswald-latin.woff2', weight: '300 700', style: 'normal' }],
  variable: '--font-oswald',
  display: 'swap',
});

export const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['400', '700', '900'],
  style: ['normal', 'italic'],
  variable: '--font-playfair',
  display: 'swap',
});

export const roboto = localFont({
  src: [
    { path: './fonts/roboto-latin.woff2', weight: '300 700', style: 'normal' },
    { path: './fonts/roboto-italic-latin.woff2', weight: '300 700', style: 'italic' },
  ],
  variable: '--font-roboto',
  display: 'swap',
});

// The photo lightbox (NextGEN Pro Lightbox) sets its captions and cart in Lato.
export const lato = Lato({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-lato',
  display: 'swap',
});

// The "Book a Session" form (BookingPress) is set in Poppins.
export const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-poppins',
  display: 'swap',
});

// The directory filters (pills, panels, sort menu) are set in Host Grotesk, as on tenpo.com.
export const hostGrotesk = localFont({
  src: [{ path: './fonts/host-grotesk-latin.woff2', weight: '400 600', style: 'normal' }],
  variable: '--font-host-grotesk',
  display: 'swap',
});

// The partner pages' type (the Partner page template): Archivo (its width axis for the expanded headings) and Instrument Sans.
export const archivo = Archivo({
  subsets: ['latin'],
  axes: ['wdth'],
  variable: '--font-archivo',
  display: 'swap',
});

export const instrumentSans = Instrument_Sans({
  subsets: ['latin'],
  variable: '--font-instrument',
  display: 'swap',
});

export const fontVariables = [openSans, montserrat, oswald, playfair, roboto, lato, poppins, hostGrotesk, archivo, instrumentSans].map((f) => f.variable).join(' ');
