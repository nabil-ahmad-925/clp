/** Stars for a rating (halves round to the nearer star's fill): gold filled, outlined empty. */
export default function Stars({ value, size = 18, label }: { value: number; size?: number; label?: string }) {
  return (
    <span style={{ display: 'inline-flex', gap: 2, verticalAlign: 'middle' }} role="img" aria-label={label ?? `${value.toFixed(1)} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => {
        const fill = Math.max(0, Math.min(1, value - i + 1));
        return (
          <svg key={i} width={size} height={size} viewBox="0 0 24 24" aria-hidden>
            <defs>
              <linearGradient id={`st${i}-${Math.round(fill * 100)}`}>
                <stop offset={`${fill * 100}%`} stopColor="#A8822F" />
                <stop offset={`${fill * 100}%`} stopColor="#FFFFFF" />
              </linearGradient>
            </defs>
            <path d="M12 2.6l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17.2l-5.9 3.2 1.3-6.5-4.9-4.5 6.6-.8z" fill={`url(#st${i}-${Math.round(fill * 100)})`} stroke={fill > 0 ? '#A8822F' : '#8A8780'} strokeWidth="1.3" strokeLinejoin="round" />
          </svg>
        );
      })}
    </span>
  );
}
