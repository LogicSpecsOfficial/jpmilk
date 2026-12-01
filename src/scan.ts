import { getSupabase } from "./supabaseClient";
import type { Nutrition } from "./types";

export type ScanFields = {
  nameJa?: string;
  brand?: string;
  ingredients?: string;
  packageSize?: string;
  nutrition: Nutrition;
};

export type ScanError = "not_configured" | "unavailable" | "unreadable" | "forbidden";

export type ScanResult = { ok: true; fields: ScanFields } | { ok: false; error: ScanError };

type RawScan = {
  name_ja?: unknown;
  brand?: unknown;
  ingredients?: unknown;
  package_size?: unknown;
  fat?: unknown;
  protein?: unknown;
  carbs?: unknown;
  calories?: unknown;
  error?: unknown;
};

function text(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed ? trimmed : undefined;
}

function number(value: unknown): number | undefined {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) return undefined;
  return value;
}

export function fieldsFromScan(raw: RawScan): ScanFields {
  return {
    nameJa: text(raw.name_ja),
    brand: text(raw.brand),
    ingredients: text(raw.ingredients),
    packageSize: text(raw.package_size),
    nutrition: {
      fat: number(raw.fat),
      protein: number(raw.protein),
      carbs: number(raw.carbs),
      calories: number(raw.calories),
    },
  };
}

export function scanHasFields(fields: ScanFields): boolean {
  return Boolean(
    fields.nameJa ||
      fields.brand ||
      fields.ingredients ||
      fields.packageSize ||
      fields.nutrition.fat !== undefined ||
      fields.nutrition.protein !== undefined ||
      fields.nutrition.carbs !== undefined ||
      fields.nutrition.calories !== undefined,
  );
}

function errorCode(value: unknown): ScanError | null {
  if (value === "not_configured" || value === "unavailable" || value === "unreadable" || value === "forbidden") return value;
  return null;
}

export async function scanCarton(path: string): Promise<ScanResult> {
  const { data, error } = await getSupabase().functions.invoke("scan-carton", { body: { path } });
  if (error) {
    const context = (error as { context?: Response }).context;
    if (context && typeof context.json === "function") {
      const body = (await context.json().catch(() => null)) as RawScan | null;
      const code = errorCode(body?.error);
      if (code) return { ok: false, error: code };
    }
    return { ok: false, error: "unavailable" };
  }
  const body = (data ?? {}) as RawScan;
  const code = errorCode(body.error);
  if (code) return { ok: false, error: code };
  return { ok: true, fields: fieldsFromScan(body) };
}
