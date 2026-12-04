import { getData, storeData } from "../storage";
import { DataKeys, JournalDataKeys } from "../constants";
import { formatDateKey } from "../utils/time";

const MIGRATION_FLAG = "migration-date-keys-v1";
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

type Order = ("y" | "m" | "d")[];

// Works out the field order of the device's toLocaleDateString() by formatting
// a date whose parts are all distinguishable. Returns undefined if the locale
// doesn't produce plain ASCII digits (we then leave old keys alone).
const detectLocaleOrder = (): Order | undefined => {
  const nums = new Date(2001, 10, 23).toLocaleDateString().match(/\d+/g);
  if (!nums || nums.length !== 3) return undefined;

  const order: Order = [];
  for (const n of nums) {
    const v = Number(n);
    if (v === 2001 || (v === 1 && n.length === 2)) order.push("y");
    else if (v === 11) order.push("m");
    else if (v === 23) order.push("d");
    else return undefined;
  }
  return new Set(order).size === 3 ? order : undefined;
};

const toIsoKey = (datePart: string, order: Order): string | undefined => {
  const nums = datePart.match(/\d+/g);
  if (!nums || nums.length !== 3) return undefined;

  const parts: Record<string, number> = {};
  order.forEach((field, i) => { parts[field] = Number(nums[i]); });
  if (parts.y < 100) parts.y += 2000; // 2-digit year locales

  const date = new Date(parts.y, parts.m - 1, parts.d);
  const valid = date.getFullYear() === parts.y
    && date.getMonth() === parts.m - 1
    && date.getDate() === parts.d;
  return valid ? formatDateKey(date) : undefined;
};

// Rewrites `<prefix>-<locale date>` keys inside one stored object to
// `<prefix>-YYYY-MM-DD`. Unparseable keys are kept as they are.
const migrateObjectKeys = async (
  storageKey: string,
  prefix: string,
  order: Order,
  merge: (existing: any, legacy: any) => any,
) => {
  const data = await getData(storageKey);
  if (!data || typeof data !== "object") return;

  const next: Record<string, any> = {};
  let changed = false;

  for (const [key, value] of Object.entries<any>(data)) {
    const datePart = key.startsWith(`${prefix}-`) ? key.slice(prefix.length + 1) : undefined;
    const isoDate = datePart && !ISO_DATE.test(datePart) ? toIsoKey(datePart, order) : undefined;
    const newKey = isoDate ? `${prefix}-${isoDate}` : key;

    next[newKey] = newKey in next ? merge(next[newKey], value) : value;
    if (isoDate) changed = true;
  }

  if (changed) await storeData(storageKey, next);
};

// One-time, best-effort migration of locale-formatted date keys to YYYY-MM-DD.
// Interprets old keys using the device's *current* locale order, so data saved
// under a different region than today's can't be reliably recovered.
export const migrateDateKeys = async () => {
  try {
    if (await getData(MIGRATION_FLAG)) return;

    const order = detectLocaleOrder();
    if (!order) return; // retry next launch rather than flag as done

    await migrateObjectKeys(
      DataKeys.FocusData,
      JournalDataKeys.FocusEntries,
      order,
      (existing, legacy) => [...(existing ?? []), ...(legacy ?? [])],
    );
    await migrateObjectKeys(
      DataKeys.JournalData,
      JournalDataKeys.DailyQuote,
      order,
      (existing) => existing,
    );

    await storeData(MIGRATION_FLAG, true);
  } catch (error) {
    console.warn("Date key migration failed: ", error);
  }
};
