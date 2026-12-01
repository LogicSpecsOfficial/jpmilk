import type { BuyAgain, Nutrition, Product, ProductInput, TastingNote, NoteInput } from "./types";

export type ProductRow = {
  id: string;
  user_id: string;
  name_ja: string;
  brand: string;
  ingredients: string;
  package_size: string;
  where_seen: string;
  fat: number | string | null;
  protein: number | string | null;
  carbs: number | string | null;
  calories: number | string | null;
  carton_photo_path: string | null;
  sample: boolean;
  created_at: string;
  updated_at: string;
};

export type NoteRow = {
  id: string;
  user_id: string;
  product_id: string;
  tasted_on: string;
  place: string;
  rating: number;
  flavor: string;
  texture: string;
  buy_again: BuyAgain;
  sample: boolean;
  created_at: string;
  updated_at: string;
};

function num(value: number | string | null | undefined): number | undefined {
  if (value === null || value === undefined || value === "") return undefined;
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function nutritionFrom(row: Pick<ProductRow, "fat" | "protein" | "carbs" | "calories">): Nutrition {
  return {
    fat: num(row.fat),
    protein: num(row.protein),
    carbs: num(row.carbs),
    calories: num(row.calories),
  };
}

export function productFromRow(row: ProductRow): Product {
  return {
    id: row.id,
    nameJa: row.name_ja,
    brand: row.brand,
    ingredients: row.ingredients,
    packageSize: row.package_size,
    whereSeen: row.where_seen,
    nutrition: nutritionFrom(row),
    cartonPhotoPath: row.carton_photo_path,
    sample: row.sample,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function noteFromRow(row: NoteRow): TastingNote {
  return {
    id: row.id,
    productId: row.product_id,
    date: row.tasted_on,
    place: row.place,
    rating: row.rating,
    flavor: row.flavor,
    texture: row.texture,
    buyAgain: row.buy_again,
    sample: row.sample,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function productToRow(
  userId: string,
  id: string,
  input: ProductInput,
  sample: boolean,
  timestamps?: { createdAt: string; updatedAt: string },
) {
  return {
    id,
    user_id: userId,
    name_ja: input.nameJa.trim(),
    brand: input.brand.trim(),
    ingredients: input.ingredients.trim(),
    package_size: input.packageSize.trim(),
    where_seen: input.whereSeen.trim(),
    fat: input.nutrition.fat ?? null,
    protein: input.nutrition.protein ?? null,
    carbs: input.nutrition.carbs ?? null,
    calories: input.nutrition.calories ?? null,
    carton_photo_path: input.cartonPhotoPath ?? null,
    sample,
    ...(timestamps
      ? { created_at: timestamps.createdAt, updated_at: timestamps.updatedAt }
      : { updated_at: new Date().toISOString() }),
  };
}

export function noteToRow(
  userId: string,
  id: string,
  input: NoteInput,
  sample: boolean,
  timestamps?: { createdAt: string; updatedAt: string },
) {
  return {
    id,
    user_id: userId,
    product_id: input.productId,
    tasted_on: input.date,
    place: input.place.trim(),
    rating: input.rating,
    flavor: input.flavor.trim(),
    texture: input.texture.trim(),
    buy_again: input.buyAgain,
    sample,
    ...(timestamps
      ? { created_at: timestamps.createdAt, updated_at: timestamps.updatedAt }
      : { updated_at: new Date().toISOString() }),
  };
}
