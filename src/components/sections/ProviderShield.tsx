import type { Provider } from '@/content/types';

/** Each provider's tag: its name, a few words on what it means, its two shades and the mark inside its shield. */
export const PROVIDER_TAGS: Record<Provider, { name: string; note: string; light: string; dark: string; mark?: 'star' | 'check' }> = {
  clp: { name: 'Compete Like Pros', note: 'Run by CLP', light: '#f0cd7f', dark: '#c99a3b', mark: 'star' },
  partner: { name: 'CLP Partner', note: 'Approved by CLP', light: '#4f97de', dark: '#1e62ad', mark: 'check' },
  sponsored: { name: 'Sponsored', note: 'Paid placement', light: '#f47fab', dark: '#d63c77' },
  community: { name: 'Community', note: 'Added by the community', light: '#3fc7aa', dark: '#168f78' },
};

/**
 * A provider's shield: the light half on the left, the dark on the right, CLP's star or a partner's check inside.
 * --shield-dark, --shield-light and --shield-mark recolour it (a partner's profile, in its own colour).
 */
export default function ProviderShield({ provider, size = 20 }: { provider: Provider; size?: number }) {
  const tag = PROVIDER_TAGS[provider];
  return (
    <svg viewBox="2 2 20 22.4" width={size} height={size * 1.12} aria-hidden style={{ display: 'block', flex: 'none' }}>
      <path d="M2 2h20v14.2L12 24.4 2 16.2z" fill={`var(--shield-dark, ${tag.dark})`} />
      <path d="M2 2h10v22.4L2 16.2z" fill={`var(--shield-light, ${tag.light})`} />
      {tag.mark === 'star' && <path d="M12 6.2l1.75 3.55 3.92.57-2.84 2.77.67 3.9L12 15.15l-3.5 1.84.67-3.9-2.84-2.77 3.92-.57z" fill="var(--shield-mark, #fff)" />}
      {tag.mark === 'check' && <path d="M8.2 11.6l2.6 2.6 5-5.2" fill="none" stroke="var(--shield-mark, #fff)" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  );
}
