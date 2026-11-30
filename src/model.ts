import type { Product, TastingNote } from "./types";

const BANDS = ["#f0c48a", "#e7b7a3", "#e4c98a", "#efc3b4", "#d7c4a4", "#e7d2a4"];

export function bandFor(id: string): string {
  let hash = 0;
  for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return BANDS[hash % BANDS.length];
}

export function compareNotes(a: TastingNote, b: TastingNote): number {
  if (a.date !== b.date) return a.date < b.date ? 1 : -1;
  if (a.createdAt !== b.createdAt) return a.createdAt < b.createdAt ? 1 : -1;
  return a.id < b.id ? 1 : -1;
}

export function notesForProduct(notes: TastingNote[], productId: string): TastingNote[] {
  return notes.filter((note) => note.productId === productId).sort(compareNotes);
}

export function latestByProduct(notes: TastingNote[]): Map<string, TastingNote> {
  const map = new Map<string, TastingNote>();
  for (const note of [...notes].sort(compareNotes)) {
    if (!map.has(note.productId)) map.set(note.productId, note);
  }
  return map;
}

export function averageRating(notes: TastingNote[], productId: string): number | null {
  const list = notes.filter((note) => note.productId === productId);
  if (list.length === 0) return null;
  const sum = list.reduce((total, note) => total + note.rating, 0);
  return sum / list.length;
}

export function sortProducts(products: Product[], notes: TastingNote[]): Product[] {
  const latest = latestByProduct(notes);
  return [...products].sort((a, b) => {
    const aDate = latest.get(a.id)?.date ?? "";
    const bDate = latest.get(b.id)?.date ?? "";
    if (aDate !== bDate) return aDate < bDate ? 1 : -1;
    if (a.updatedAt !== b.updatedAt) return a.updatedAt < b.updatedAt ? 1 : -1;
    return a.nameJa.localeCompare(b.nameJa, "ja");
  });
}

function norm(value: string): string {
  return value.trim().toLocaleLowerCase();
}

export function matchesProduct(product: Product, query: string): boolean {
  const needle = norm(query);
  if (!needle) return true;
  return [product.nameJa, product.brand, product.ingredients, product.packageSize, product.whereSeen].some(
    (value) => norm(value).includes(needle),
  );
}

export function matchesNote(note: TastingNote, product: Product | undefined, query: string): boolean {
  const needle = norm(query);
  if (!needle) return true;
  return [note.place, note.flavor, note.texture, note.date, product?.nameJa ?? "", product?.brand ?? ""].some(
    (value) => norm(value).includes(needle),
  );
}

export function hasNutrition(product: Product): boolean {
  const { fat, protein, carbs, calories } = product.nutrition;
  return fat !== undefined || protein !== undefined || carbs !== undefined || calories !== undefined;
}

export function formatNum(value: number): string {
  return new Intl.NumberFormat("en", { maximumFractionDigits: 2 }).format(value);
}

export function formatRating(value: number): string {
  return (Math.round(value * 10) / 10).toFixed(1);
}

export function formatDate(iso: string, lang: "zh-Hant" | "en"): string {
  const [year, month, day] = iso.split("-").map(Number);
  if (!year || !month || !day) return iso;
  return new Intl.DateTimeFormat(lang === "en" ? "en" : "zh-Hant", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(year, month - 1, day));
}

export function todayISO(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

export type NumberParse = number | undefined | "invalid";

export function parseOptionalNumber(raw: string, max: number): NumberParse {
  const text = raw.trim().replace(",", ".");
  if (!text) return undefined;
  if (!/^\d+(\.\d+)?$/.test(text)) return "invalid";
  const value = Number(text);
  if (!Number.isFinite(value) || value < 0 || value > max) return "invalid";
  return value;
}
