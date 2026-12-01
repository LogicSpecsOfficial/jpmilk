import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ConfirmDialog, Field, Missing, TopBar } from "../components/ui";
import { useI18n, type MessageKey } from "../i18n";
import { parseOptionalNumber } from "../model";
import { PhotoTooBigError, prepareCartonFile, removeCartonPhotos, uploadCarton } from "../photos";
import { scanCarton, scanHasFields } from "../scan";
import { getSupabase } from "../supabaseClient";
import { useStore } from "../store";
import type { Nutrition } from "../types";

type NumKey = "fat" | "protein" | "carbs" | "calories";

const NUMBERS: { key: NumKey; label: MessageKey; unit: MessageKey; max: number }[] = [
  { key: "fat", label: "fieldFat", unit: "unitG", max: 100 },
  { key: "protein", label: "fieldProtein", unit: "unitG", max: 100 },
  { key: "carbs", label: "fieldCarbs", unit: "unitG", max: 100 },
  { key: "calories", label: "fieldCalories", unit: "unitKcal", max: 1000 },
];

export function ProductFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useI18n();
  const { products, notes, photoUrls, addProduct, updateProduct, deleteProduct, rememberPhoto } = useStore();
  const existing = id ? products.find((product) => product.id === id) : undefined;
  const [draftId] = useState(() => id ?? crypto.randomUUID());
  const cameraRef = useRef<HTMLInputElement>(null);
  const libraryRef = useRef<HTMLInputElement>(null);
  const [photoPath, setPhotoPath] = useState<string | null>(existing?.cartonPhotoPath ?? null);
  const [preview, setPreview] = useState<string | null>(null);
  const [photoMessage, setPhotoMessage] = useState("");
  const [scanning, setScanning] = useState(false);
  const [saving, setSaving] = useState(false);
  const [nameJa, setNameJa] = useState(existing?.nameJa ?? "");
  const [brand, setBrand] = useState(existing?.brand ?? "");
  const [ingredients, setIngredients] = useState(existing?.ingredients ?? "");
  const [packageSize, setPackageSize] = useState(existing?.packageSize ?? "");
  const [whereSeen, setWhereSeen] = useState(existing?.whereSeen ?? "");
  const [numbers, setNumbers] = useState<Record<NumKey, string>>({
    fat: existing?.nutrition.fat?.toString() ?? "",
    protein: existing?.nutrition.protein?.toString() ?? "",
    carbs: existing?.nutrition.carbs?.toString() ?? "",
    calories: existing?.nutrition.calories?.toString() ?? "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (id && !existing) return <Missing />;

  const back = existing ? `/products/${existing.id}` : "/";

  const shownPhoto = preview ?? (photoPath ? photoUrls[photoPath] : undefined);

  const onPick = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setPhotoMessage("");
    try {
      const prepared = await prepareCartonFile(file);
      const { data } = await getSupabase().auth.getSession();
      const userId = data.session?.user.id;
      if (!userId) return;
      const path = await uploadCarton(userId, draftId, prepared);
      if (photoPath && photoPath !== path) await removeCartonPhotos([photoPath]).catch(() => undefined);
      setPhotoPath(path);
      setPreview((current) => {
        if (current) URL.revokeObjectURL(current);
        return URL.createObjectURL(prepared.blob);
      });
      await rememberPhoto(path);
    } catch (error) {
      setPhotoMessage(error instanceof PhotoTooBigError ? t("photoTooBig") : t("photoFailed"));
    }
  };

  const onScan = async () => {
    if (!photoPath) return;
    setScanning(true);
    setPhotoMessage("");
    const result = await scanCarton(photoPath);
    setScanning(false);
    if (!result.ok) {
      const key =
        result.error === "not_configured"
          ? "scanNotConfigured"
          : result.error === "unreadable"
            ? "scanUnreadable"
            : result.error === "forbidden"
              ? "scanForbidden"
              : "scanUnavailable";
      setPhotoMessage(t(key));
      return;
    }
    const fields = result.fields;
    if (fields.nameJa) setNameJa(fields.nameJa);
    if (fields.brand) setBrand(fields.brand);
    if (fields.ingredients) setIngredients(fields.ingredients);
    if (fields.packageSize) setPackageSize(fields.packageSize);
    setNumbers((current) => ({
      fat: fields.nutrition.fat !== undefined ? String(fields.nutrition.fat) : current.fat,
      protein: fields.nutrition.protein !== undefined ? String(fields.nutrition.protein) : current.protein,
      carbs: fields.nutrition.carbs !== undefined ? String(fields.nutrition.carbs) : current.carbs,
      calories: fields.nutrition.calories !== undefined ? String(fields.nutrition.calories) : current.calories,
    }));
    setPhotoMessage(scanHasFields(fields) ? t("scanFilled") : t("scanEmpty"));
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (!nameJa.trim()) next.nameJa = t("errName");
    if (!brand.trim()) next.brand = t("errBrand");
    const nutrition: Nutrition = {};
    for (const field of NUMBERS) {
      const parsed = parseOptionalNumber(numbers[field.key], field.max);
      if (parsed === "invalid") next[field.key] = t("errNumber");
      else if (parsed !== undefined) nutrition[field.key] = parsed;
    }
    setErrors(next);
    if (Object.keys(next).length > 0) {
      const first = Object.keys(next)[0];
      document.getElementById(first)?.focus();
      return;
    }
    const input = { nameJa, brand, ingredients, packageSize, whereSeen, nutrition, cartonPhotoPath: photoPath };
    setSaving(true);
    try {
      if (existing) {
        await updateProduct(existing.id, input);
        navigate(`/products/${existing.id}`, { replace: true });
      } else {
        const created = await addProduct(draftId, input);
        navigate(`/products/${created.id}`, { replace: true });
      }
    } catch {
      setSaving(false);
    }
  };

  const noteCount = existing ? notes.filter((note) => note.productId === existing.id).length : 0;

  return (
    <div className="page">
      <TopBar title={existing ? t("editProduct") : t("newProduct")} backTo={back} heading />
      <form className="form" onSubmit={onSubmit} noValidate>
        <section className="field">
          <span className="field-label">{t("fieldCarton")}</span>
          {shownPhoto ? <img className="carton-hero" src={shownPhoto} alt="" /> : null}
          <div className="photo-actions">
            <button type="button" className="btn btn-small" onClick={() => cameraRef.current?.click()}>
              {t("photoTake")}
            </button>
            <button type="button" className="btn btn-ghost btn-small" onClick={() => libraryRef.current?.click()}>
              {t("photoPick")}
            </button>
            <button type="button" className="btn btn-ghost btn-small" disabled={!photoPath || scanning} onClick={() => void onScan()}>
              {scanning ? t("scanning") : t("scan")}
            </button>
          </div>
          <input ref={cameraRef} className="sr-only" type="file" accept="image/*" capture="environment" onChange={(event) => void onPick(event)} />
          <input
            ref={libraryRef}
            className="sr-only"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/heic,image/heif,image/avif,.heic,.heif"
            onChange={(event) => void onPick(event)}
          />
          {photoMessage ? <p className="field-hint">{photoMessage}</p> : null}
        </section>
        <Field label={t("fieldName")} hint={t("fieldNameHint")} error={errors.nameJa} required>
          <input
            id="nameJa"
            lang="ja"
            className="jp-input"
            value={nameJa}
            maxLength={80}
            placeholder={t("fieldNamePh")}
            aria-invalid={Boolean(errors.nameJa)}
            onChange={(event) => setNameJa(event.target.value)}
          />
        </Field>
        <Field label={t("fieldBrand")} error={errors.brand} required>
          <input
            id="brand"
            lang="ja"
            value={brand}
            maxLength={60}
            placeholder={t("fieldBrandPh")}
            aria-invalid={Boolean(errors.brand)}
            onChange={(event) => setBrand(event.target.value)}
          />
        </Field>
        <Field label={t("fieldIngredients")}>
          <textarea
            id="ingredients"
            lang="ja"
            value={ingredients}
            maxLength={600}
            rows={4}
            placeholder={t("fieldIngredientsPh")}
            onChange={(event) => setIngredients(event.target.value)}
          />
        </Field>
        <Field label={t("fieldPackage")}>
          <input
            id="packageSize"
            value={packageSize}
            maxLength={40}
            placeholder={t("fieldPackagePh")}
            onChange={(event) => setPackageSize(event.target.value)}
          />
        </Field>
        <Field label={t("fieldWhere")}>
          <input
            id="whereSeen"
            value={whereSeen}
            maxLength={120}
            placeholder={t("fieldWherePh")}
            onChange={(event) => setWhereSeen(event.target.value)}
          />
        </Field>

        <fieldset className="nutrition">
          <legend>{t("fieldNutrition")}</legend>
          <p className="field-hint">{t("per100")}</p>
          <div className="nutrition-grid">
            {NUMBERS.map((field) => (
              <Field key={field.key} label={t(field.label)} error={errors[field.key]}>
                <span className="unit-input">
                  <input
                    id={field.key}
                    inputMode="decimal"
                    value={numbers[field.key]}
                    aria-invalid={Boolean(errors[field.key])}
                    onChange={(event) => setNumbers((current) => ({ ...current, [field.key]: event.target.value }))}
                  />
                  <span>{t(field.unit)}</span>
                </span>
              </Field>
            ))}
          </div>
        </fieldset>

        {existing ? (
          <button type="button" className="btn-text-danger" onClick={() => setConfirmDelete(true)}>
            {t("deleteProduct")}
          </button>
        ) : null}

        <div className="savebar">
          <Link className="btn btn-ghost" to={back}>
            {t("cancel")}
          </Link>
          <button className="btn btn-primary" type="submit" disabled={saving}>
            {saving ? t("saving") : t("save")}
          </button>
        </div>
      </form>

      {existing ? (
        <ConfirmDialog
          open={confirmDelete}
          title={t("deleteProductTitle")}
          body={noteCount === 0 ? t("deleteProductBodyNone") : t("deleteProductBody", { n: noteCount })}
          confirmLabel={t("delete")}
          danger
          onClose={() => setConfirmDelete(false)}
          onConfirm={() => {
            void deleteProduct(existing.id).then(() => navigate("/", { replace: true }));
          }}
        />
      ) : null}
    </div>
  );
}
