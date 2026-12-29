import type { Place } from "@/lib/account";

// Plus codes ("6PGG+XX") are what the geocoder returns where a road has no name; they mean nothing to a shopper.
const PLUS_CODE = /^[23456789CFGHJMPQRVWX]{4,8}\+[23456789CFGHJMPQRVWX]{0,3}/i;

const clean = (value: string | null | undefined) => {
  const text = value?.trim();
  return text && !PLUS_CODE.test(text) && !/^unnamed road$/i.test(text) ? text : undefined;
};

export type Address = { street?: string; district?: string; city?: string; province?: string };
type Parts = { street?: string | null; streetNumber?: string | null; district?: string | null; subregion?: string | null; city?: string | null; region?: string | null };

/** Turns what the phone's geocoder returns into the fields we keep. Undefined when it names nothing. */
export function toAddress(parts: Parts): Address | undefined {
  const road = clean(parts.street);
  const number = clean(parts.streetNumber);
  const address = {
    street: road && number ? `${road}, ${number}` : road,
    district: clean(parts.district),
    city: clean(parts.city) ?? clean(parts.subregion),
    province: clean(parts.region),
  };
  return Object.values(address).some(Boolean) ? address : undefined;
}

/** The street (or the best name we have) and the rest of the address under it. */
export function addressLines(place: Place): { title: string; detail: string } | undefined {
  const { street, district, city, province } = place.address ?? {};
  const [title, ...rest] = [...new Set([street, district, city, province].filter((part): part is string => Boolean(part)))];
  return title ? { title, detail: rest.join(", ") } : undefined;
}
