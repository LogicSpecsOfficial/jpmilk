import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const BUCKET = "carton-photos";
const DEFAULT_MODEL = "gemini-2.5-flash";

const PROMPT = `You read a photo of a Japanese milk carton. Extract only text and numbers that are visible. Do not guess, translate, or fill from memory.
Keep name_ja and brand in Japanese, exactly as printed. Keep ingredients in the language printed on the carton.
Nutrition values must be per 100 ml. If the panel is per 200 ml or per package, convert it to per 100 ml. fat, protein, and carbs are grams. calories are kcal.
If the carton only prints a legal minimum such as 乳脂肪分 3.5%以上, append that line to ingredients and do not put the minimum into fat. Put 脂質 grams per 100 ml into fat only when that number is printed.
package_size should look like "1000 ml" when a volume is printed.
Use null for anything you cannot see.
Return JSON with keys name_ja, brand, ingredients, package_size, fat, protein, carbs, calories.`;

type ScanBody = { path?: unknown };

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function publishableKey(): string {
  const raw = Deno.env.get("SUPABASE_PUBLISHABLE_KEYS");
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as Record<string, string>;
      if (typeof parsed.default === "string" && parsed.default) return parsed.default;
      const first = Object.values(parsed).find((value) => typeof value === "string" && value);
      if (first) return first;
    } catch {
      /* Fall through to the legacy anon key. */
    }
  }
  return Deno.env.get("SUPABASE_ANON_KEY") ?? "";
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  const size = 0x8000;
  for (let index = 0; index < bytes.length; index += size) {
    binary += String.fromCharCode(...bytes.subarray(index, index + size));
  }
  return btoa(binary);
}

function numberOrNull(value: unknown): number | null {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0 || value > 9999) return null;
  return value;
}

function textOrNull(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed ? trimmed.slice(0, 600) : null;
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return json({ error: "unreadable" }, 405);

  const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
  const apiKey = publishableKey();
  const authorization = req.headers.get("Authorization") ?? "";
  if (!supabaseUrl || !apiKey || !authorization) return json({ error: "forbidden" }, 401);

  const userClient = createClient(supabaseUrl, apiKey, {
    global: { headers: { Authorization: authorization } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: userData, error: userError } = await userClient.auth.getUser();
  if (userError || !userData.user) return json({ error: "forbidden" }, 401);

  const body = (await req.json().catch(() => null)) as ScanBody | null;
  const path = body?.path;
  if (typeof path !== "string" || !path.startsWith(`${userData.user.id}/`) || path.includes("..")) {
    return json({ error: "forbidden" }, 403);
  }

  const geminiKey = Deno.env.get("GEMINI_API_KEY") ?? "";
  if (!geminiKey) return json({ error: "not_configured" }, 503);

  const downloaded = await userClient.storage.from(BUCKET).download(path);
  if (downloaded.error || !downloaded.data) return json({ error: "unreadable" }, 400);

  const bytes = new Uint8Array(await downloaded.data.arrayBuffer());
  const mime = downloaded.data.type || "image/jpeg";
  const model = Deno.env.get("GEMINI_MODEL") || DEFAULT_MODEL;
  const gemini = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": geminiKey,
    },
    body: JSON.stringify({
      contents: [
        {
          role: "user",
          parts: [
            { text: PROMPT },
            { inlineData: { mimeType: mime, data: bytesToBase64(bytes) } },
          ],
        },
      ],
      generationConfig: {
        temperature: 0,
        responseMimeType: "application/json",
      },
    }),
  });

  if (!gemini.ok) return json({ error: "unreadable" }, 502);
  const payload = (await gemini.json().catch(() => null)) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  } | null;
  const text = payload?.candidates?.[0]?.content?.parts?.map((part) => part.text ?? "").join("") ?? "";
  let parsed: Record<string, unknown>;
  try {
    parsed = JSON.parse(text) as Record<string, unknown>;
  } catch {
    return json({ error: "unreadable" }, 422);
  }

  return json({
    name_ja: textOrNull(parsed.name_ja),
    brand: textOrNull(parsed.brand),
    ingredients: textOrNull(parsed.ingredients),
    package_size: textOrNull(parsed.package_size),
    fat: numberOrNull(parsed.fat),
    protein: numberOrNull(parsed.protein),
    carbs: numberOrNull(parsed.carbs),
    calories: numberOrNull(parsed.calories),
  });
});
