/** A price on a partner's page: "$18", "$12.50". */
export const dollars = (n: number) => `$${n.toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
