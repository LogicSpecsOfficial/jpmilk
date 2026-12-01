export type Nutrition = {
  /** 脂質, grams per 100 ml. */
  fat?: number;
  /** Grams per 100 ml. */
  protein?: number;
  /** Grams per 100 ml. */
  carbs?: number;
  /** kcal per 100 ml. */
  calories?: number;
};

export type BuyAgain = "yes" | "maybe" | "no";

export type Product = {
  id: string;
  /** Japanese product name. Never translated in the UI. */
  nameJa: string;
  brand: string;
  ingredients: string;
  packageSize: string;
  whereSeen: string;
  nutrition: Nutrition;
  cartonPhotoPath: string | null;
  sample: boolean;
  createdAt: string;
  updatedAt: string;
};

export type TastingNote = {
  id: string;
  productId: string;
  /** YYYY-MM-DD in the traveler's local calendar. */
  date: string;
  place: string;
  rating: number;
  flavor: string;
  texture: string;
  buyAgain: BuyAgain;
  sample: boolean;
  createdAt: string;
  updatedAt: string;
};

export type StoreData = {
  version: 1;
  /** True after the user clears samples, so an empty notebook is not reseeded. */
  samplesDismissed: boolean;
  products: Product[];
  notes: TastingNote[];
};

export type ProductInput = {
  nameJa: string;
  brand: string;
  ingredients: string;
  packageSize: string;
  whereSeen: string;
  nutrition: Nutrition;
  cartonPhotoPath?: string | null;
};

export type NoteInput = {
  productId: string;
  date: string;
  place: string;
  rating: number;
  flavor: string;
  texture: string;
  buyAgain: BuyAgain;
};
