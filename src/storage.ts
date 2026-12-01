import { createSampleStore } from "./sampleData";
import type { BuyAgain, NoteInput, Nutrition, Product, ProductInput, StoreData, TastingNote } from "./types";

export const STORAGE_KEY = "jpmilk.v1";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function optionalNumber(value: unknown): number | undefined {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) return undefined;
  return value;
}

function nutritionOf(value: unknown): Nutrition {
  if (!isRecord(value)) return {};
  return {
    fat: optionalNumber(value.fat),
    protein: optionalNumber(value.protein),
    carbs: optionalNumber(value.carbs),
    calories: optionalNumber(value.calories),
  };
}

function isBuyAgain(value: unknown): value is BuyAgain {
  return value === "yes" || value === "maybe" || value === "no";
}

function productOf(value: unknown): Product | null {
  if (!isRecord(value)) return null;
  if (typeof value.id !== "string" || typeof value.nameJa !== "string") return null;
  if (typeof value.brand !== "string") return null;
  return {
    id: value.id,
    nameJa: value.nameJa,
    brand: value.brand,
    ingredients: typeof value.ingredients === "string" ? value.ingredients : "",
    packageSize: typeof value.packageSize === "string" ? value.packageSize : "",
    whereSeen: typeof value.whereSeen === "string" ? value.whereSeen : "",
    nutrition: nutritionOf(value.nutrition),
    cartonPhotoPath: null,
    sample: value.sample === true,
    createdAt: typeof value.createdAt === "string" ? value.createdAt : new Date().toISOString(),
    updatedAt: typeof value.updatedAt === "string" ? value.updatedAt : new Date().toISOString(),
  };
}

function noteOf(value: unknown): TastingNote | null {
  if (!isRecord(value)) return null;
  if (typeof value.id !== "string" || typeof value.productId !== "string") return null;
  if (typeof value.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value.date)) return null;
  if (typeof value.rating !== "number" || value.rating < 1 || value.rating > 5) return null;
  if (!isBuyAgain(value.buyAgain)) return null;
  return {
    id: value.id,
    productId: value.productId,
    date: value.date,
    place: typeof value.place === "string" ? value.place : "",
    rating: value.rating,
    flavor: typeof value.flavor === "string" ? value.flavor : "",
    texture: typeof value.texture === "string" ? value.texture : "",
    buyAgain: value.buyAgain,
    sample: value.sample === true,
    createdAt: typeof value.createdAt === "string" ? value.createdAt : new Date().toISOString(),
    updatedAt: typeof value.updatedAt === "string" ? value.updatedAt : new Date().toISOString(),
  };
}

export function parseStore(raw: string): StoreData | null {
  try {
    const data: unknown = JSON.parse(raw);
    if (!isRecord(data) || data.version !== 1) return null;
    if (!Array.isArray(data.products) || !Array.isArray(data.notes)) return null;
    return {
      version: 1,
      samplesDismissed: data.samplesDismissed === true,
      products: data.products.map(productOf).filter((item): item is Product => item !== null),
      notes: data.notes.map(noteOf).filter((item): item is TastingNote => item !== null),
    };
  } catch {
    return null;
  }
}

export function loadStore(): StoreData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = parseStore(raw);
      if (parsed) return parsed;
    }
  } catch {
    /* Private mode or a blocked storage API: keep the notebook in memory. */
  }
  return createSampleStore();
}

export function persistStore(store: StoreData): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    return true;
  } catch {
    return false;
  }
}

export function cleanNutrition(nutrition: Nutrition): Nutrition {
  const next: Nutrition = {};
  if (nutrition.fat !== undefined) next.fat = nutrition.fat;
  if (nutrition.protein !== undefined) next.protein = nutrition.protein;
  if (nutrition.carbs !== undefined) next.carbs = nutrition.carbs;
  if (nutrition.calories !== undefined) next.calories = nutrition.calories;
  return next;
}

function nutritionEqual(a: Nutrition, b: Nutrition): boolean {
  return a.fat === b.fat && a.protein === b.protein && a.carbs === b.carbs && a.calories === b.calories;
}

export function productFromInput(id: string, input: ProductInput, prev?: Product): Product {
  const now = new Date().toISOString();
  const nutrition = cleanNutrition(input.nutrition);
  const unchanged =
    !!prev &&
    prev.nameJa === input.nameJa.trim() &&
    prev.brand === input.brand.trim() &&
    prev.ingredients === input.ingredients.trim() &&
    prev.packageSize === input.packageSize.trim() &&
    prev.whereSeen === input.whereSeen.trim() &&
    nutritionEqual(prev.nutrition, nutrition);
  return {
    id,
    nameJa: input.nameJa.trim(),
    brand: input.brand.trim(),
    ingredients: input.ingredients.trim(),
    packageSize: input.packageSize.trim(),
    whereSeen: input.whereSeen.trim(),
    nutrition,
    cartonPhotoPath: input.cartonPhotoPath ?? prev?.cartonPhotoPath ?? null,
    sample: prev?.sample === true && unchanged,
    createdAt: prev?.createdAt ?? now,
    updatedAt: now,
  };
}

export function noteFromInput(id: string, input: NoteInput, prev?: TastingNote): TastingNote {
  const now = new Date().toISOString();
  const unchanged =
    !!prev &&
    prev.productId === input.productId &&
    prev.date === input.date &&
    prev.place === input.place.trim() &&
    prev.rating === input.rating &&
    prev.flavor === input.flavor.trim() &&
    prev.texture === input.texture.trim() &&
    prev.buyAgain === input.buyAgain;
  return {
    id,
    productId: input.productId,
    date: input.date,
    place: input.place.trim(),
    rating: input.rating,
    flavor: input.flavor.trim(),
    texture: input.texture.trim(),
    buyAgain: input.buyAgain,
    sample: prev?.sample === true && unchanged,
    createdAt: prev?.createdAt ?? now,
    updatedAt: now,
  };
}

export function newId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}
