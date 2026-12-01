import { createSampleStore } from "./sampleData";
import { loadStore } from "./storage";
import { getSupabase } from "./supabaseClient";
import { noteFromRow, noteToRow, productFromRow, productToRow, type NoteRow, type ProductRow } from "./rows";
import { removeCartonPhotos } from "./photos";
import type { NoteInput, Product, ProductInput, TastingNote } from "./types";

const importing = new Set<string>();

function supabase() {
  return getSupabase();
}

async function currentUserId(): Promise<string> {
  const { data, error } = await supabase().auth.getSession();
  if (error || !data.session?.user) throw new Error("auth");
  return data.session.user.id;
}

export async function fetchNotebook(): Promise<{ products: Product[]; notes: TastingNote[] }> {
  const [productsResult, notesResult] = await Promise.all([
    supabase().from("products").select("*").order("updated_at", { ascending: false }),
    supabase().from("tasting_notes").select("*").order("tasted_on", { ascending: false }),
  ]);
  if (productsResult.error) throw productsResult.error;
  if (notesResult.error) throw notesResult.error;
  return {
    products: ((productsResult.data ?? []) as ProductRow[]).map(productFromRow),
    notes: ((notesResult.data ?? []) as NoteRow[]).map(noteFromRow),
  };
}

async function insertNotebook(userId: string, products: Product[], notes: TastingNote[]): Promise<void> {
  if (products.length === 0) return;
  const idMap = new Map<string, string>();
  const productRows = products.map((product) => {
    const id = crypto.randomUUID();
    idMap.set(product.id, id);
    return productToRow(
      userId,
      id,
      {
        nameJa: product.nameJa,
        brand: product.brand,
        ingredients: product.ingredients,
        packageSize: product.packageSize,
        whereSeen: product.whereSeen,
        nutrition: product.nutrition,
        cartonPhotoPath: null,
      },
      product.sample,
      { createdAt: product.createdAt, updatedAt: product.updatedAt },
    );
  });
  const noteRows = notes
    .filter((note) => idMap.has(note.productId))
    .map((note) =>
      noteToRow(
        userId,
        crypto.randomUUID(),
        { ...note, productId: idMap.get(note.productId)! },
        note.sample,
        { createdAt: note.createdAt, updatedAt: note.updatedAt },
      ),
    );
  const inserted = await supabase().from("products").insert(productRows);
  if (inserted.error) throw inserted.error;
  if (noteRows.length > 0) {
    const notesInserted = await supabase().from("tasting_notes").insert(noteRows);
    if (notesInserted.error) throw notesInserted.error;
  }
}

export async function bootstrapNotebook(userId: string): Promise<{ products: Product[]; notes: TastingNote[] }> {
  const current = await fetchNotebook();
  const flag = `jpmilk.imported.${userId}`;
  if (current.products.length > 0) {
    localStorage.setItem(flag, "1");
    return current;
  }
  if (localStorage.getItem(flag) === "1" || importing.has(userId)) return current;
  importing.add(userId);
  localStorage.setItem(flag, "1");
  try {
    const local = loadStore();
    const products = local.samplesDismissed ? local.products.filter((product) => !product.sample) : local.products;
    const productIds = new Set(products.map((product) => product.id));
    const notes = local.notes.filter((note) => productIds.has(note.productId) && (!local.samplesDismissed || !note.sample));
    await insertNotebook(userId, products, notes);
    if (local.samplesDismissed) localStorage.setItem("jpmilk.samplesDismissed", "1");
  } catch (error) {
    localStorage.removeItem(flag);
    throw error;
  } finally {
    importing.delete(userId);
  }
  return fetchNotebook();
}

export async function saveNewProduct(id: string, input: ProductInput): Promise<Product> {
  const userId = await currentUserId();
  const row = productToRow(userId, id, input, false);
  const { data, error } = await supabase().from("products").insert(row).select("*").single();
  if (error) throw error;
  return productFromRow(data as ProductRow);
}

export async function saveProductUpdate(id: string, input: ProductInput, previous: Product): Promise<void> {
  const same =
    previous.nameJa === input.nameJa.trim() &&
    previous.brand === input.brand.trim() &&
    previous.ingredients === input.ingredients.trim() &&
    previous.packageSize === input.packageSize.trim() &&
    previous.whereSeen === input.whereSeen.trim() &&
    previous.cartonPhotoPath === (input.cartonPhotoPath ?? null) &&
    previous.nutrition.fat === input.nutrition.fat &&
    previous.nutrition.protein === input.nutrition.protein &&
    previous.nutrition.carbs === input.nutrition.carbs &&
    previous.nutrition.calories === input.nutrition.calories;
  const userId = await currentUserId();
  const row = productToRow(userId, id, input, previous.sample && same);
  const { error } = await supabase()
    .from("products")
    .update({
      name_ja: row.name_ja,
      brand: row.brand,
      ingredients: row.ingredients,
      package_size: row.package_size,
      where_seen: row.where_seen,
      fat: row.fat,
      protein: row.protein,
      carbs: row.carbs,
      calories: row.calories,
      carton_photo_path: row.carton_photo_path,
      sample: row.sample,
      updated_at: row.updated_at,
    })
    .eq("id", id);
  if (error) throw error;
}

export async function removeProduct(id: string, photoPath: string | null): Promise<void> {
  const notes = await supabase().from("tasting_notes").delete().eq("product_id", id);
  if (notes.error) throw notes.error;
  const products = await supabase().from("products").delete().eq("id", id);
  if (products.error) throw products.error;
  if (photoPath) await removeCartonPhotos([photoPath]);
}

export async function saveNewNote(input: NoteInput): Promise<TastingNote> {
  const userId = await currentUserId();
  const row = noteToRow(userId, crypto.randomUUID(), input, false);
  const { data, error } = await supabase().from("tasting_notes").insert(row).select("*").single();
  if (error) throw error;
  if (input.productId) {
    const adopted = await supabase()
      .from("products")
      .update({ sample: false, updated_at: new Date().toISOString() })
      .eq("id", input.productId)
      .eq("sample", true);
    if (adopted.error) throw adopted.error;
  }
  return noteFromRow(data as NoteRow);
}

export async function saveExistingNote(id: string, input: NoteInput, previous: TastingNote): Promise<void> {
  const same =
    previous.date === input.date &&
    previous.place === input.place.trim() &&
    previous.rating === input.rating &&
    previous.flavor === input.flavor.trim() &&
    previous.texture === input.texture.trim() &&
    previous.buyAgain === input.buyAgain;
  const userId = await currentUserId();
  const row = noteToRow(userId, id, input, previous.sample && same);
  const { error } = await supabase()
    .from("tasting_notes")
    .update({
      tasted_on: row.tasted_on,
      place: row.place,
      rating: row.rating,
      flavor: row.flavor,
      texture: row.texture,
      buy_again: row.buy_again,
      sample: row.sample,
      updated_at: row.updated_at,
    })
    .eq("id", id);
  if (error) throw error;
  if (!row.sample) {
    const adopted = await supabase()
      .from("products")
      .update({ sample: false, updated_at: row.updated_at })
      .eq("id", input.productId)
      .eq("sample", true);
    if (adopted.error) throw adopted.error;
  }
}

export async function removeNote(id: string): Promise<void> {
  const { error } = await supabase().from("tasting_notes").delete().eq("id", id);
  if (error) throw error;
}

export async function removeSamples(): Promise<void> {
  const { data, error } = await supabase().from("products").select("id, carton_photo_path").eq("sample", true);
  if (error) throw error;
  const rows = (data ?? []) as { id: string; carton_photo_path: string | null }[];
  const ids = rows.map((row) => row.id);
  if (ids.length > 0) {
    const notes = await supabase().from("tasting_notes").delete().in("product_id", ids);
    if (notes.error) throw notes.error;
    const products = await supabase().from("products").delete().in("id", ids);
    if (products.error) throw products.error;
    await removeCartonPhotos(rows.map((row) => row.carton_photo_path ?? ""));
  }
  localStorage.setItem("jpmilk.samplesDismissed", "1");
}

export async function restoreSampleRows(): Promise<void> {
  const userId = await currentUserId();
  const { data, error } = await supabase().from("products").select("name_ja").eq("sample", true);
  if (error) throw error;
  const names = new Set(((data ?? []) as { name_ja: string }[]).map((row) => row.name_ja));
  const seed = createSampleStore();
  const products = seed.products.filter((product) => !names.has(product.nameJa));
  const allowed = new Set(products.map((product) => product.id));
  const notes = seed.notes.filter((note) => allowed.has(note.productId));
  await insertNotebook(userId, products, notes);
  localStorage.removeItem("jpmilk.samplesDismissed");
}

export async function eraseNotebook(): Promise<void> {
  const userId = await currentUserId();
  const { data, error } = await supabase().from("products").select("carton_photo_path").eq("user_id", userId);
  if (error) throw error;
  const notes = await supabase().from("tasting_notes").delete().eq("user_id", userId);
  if (notes.error) throw notes.error;
  const products = await supabase().from("products").delete().eq("user_id", userId);
  if (products.error) throw products.error;
  await removeCartonPhotos(((data ?? []) as { carton_photo_path: string | null }[]).map((row) => row.carton_photo_path ?? ""));
  localStorage.setItem("jpmilk.samplesDismissed", "1");
}
