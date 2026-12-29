// The currency every price is shown in.
export const CURRENCY = "Kz";

/** 14300 → "14.300": whole amounts, thousands grouped with a dot. */
export function formatAmount(value: number): string {
  const whole = Math.round(value);
  const digits = Math.abs(whole).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return whole < 0 ? `-${digits}` : digits;
}

/** 14300 → "14.300 Kz". */
export function formatMoney(value: number): string {
  return `${formatAmount(value)} ${CURRENCY}`;
}
