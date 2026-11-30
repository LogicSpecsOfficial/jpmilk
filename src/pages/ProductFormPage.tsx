import { useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ConfirmDialog, Field, Missing, TopBar } from "../components/ui";
import { useI18n, type MessageKey } from "../i18n";
import { parseOptionalNumber } from "../model";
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
  const { products, notes, addProduct, updateProduct, deleteProduct } = useStore();
  const existing = id ? products.find((product) => product.id === id) : undefined;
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

  const onSubmit = (event: FormEvent) => {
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
    const input = { nameJa, brand, ingredients, packageSize, whereSeen, nutrition };
    if (existing) {
      updateProduct(existing.id, input);
      navigate(`/products/${existing.id}`, { replace: true });
    } else {
      const created = addProduct(input);
      navigate(`/products/${created.id}`, { replace: true });
    }
  };

  const noteCount = existing ? notes.filter((note) => note.productId === existing.id).length : 0;

  return (
    <div className="page">
      <TopBar title={existing ? t("editProduct") : t("newProduct")} backTo={back} heading />
      <form className="form" onSubmit={onSubmit} noValidate>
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
          <button className="btn btn-primary" type="submit">
            {t("save")}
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
            deleteProduct(existing.id);
            navigate("/", { replace: true });
          }}
        />
      ) : null}
    </div>
  );
}
