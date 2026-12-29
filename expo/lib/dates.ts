// Dates in the words people say them in (pt). Pure, and independent of the phone's Intl data.

const WEEKDAYS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
const MONTHS = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

/** "hoje", "ontem", "sábado" within the last week, otherwise "17 de dezembro". */
export function dayLabel(time: number, now: number = Date.now()): string {
  const date = new Date(time);
  const days = Math.round((startOfDay(new Date(now)) - startOfDay(date)) / 86400000);
  if (days === 0) return "hoje";
  if (days === 1) return "ontem";
  if (days === -1) return "amanhã";
  if (days > 1 && days < 7) return WEEKDAYS[date.getDay()];
  return `${date.getDate()} de ${MONTHS[date.getMonth()]}`;
}

export type DeliverySlot = { id: string; day: "Hoje" | "Amanhã"; hours: string; at: number };

const WINDOWS = [
  { from: 9, to: 11 },
  { from: 16, to: 18 },
  { from: 18, to: 20 },
];

/** The next three delivery windows that still leave two hours to prepare the order. */
export function deliverySlots(now: number = Date.now()): DeliverySlot[] {
  const today = new Date(now);
  const slots: DeliverySlot[] = [];
  for (const offset of [0, 1] as const) {
    for (const w of WINDOWS) {
      const at = new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset, w.from).getTime();
      if (at - now < 2 * 3600000) continue;
      slots.push({ id: `${offset}-${w.from}`, day: offset === 0 ? "Hoje" : "Amanhã", hours: `${w.from}h–${w.to}h`, at });
    }
  }
  return slots.slice(0, 3);
}
