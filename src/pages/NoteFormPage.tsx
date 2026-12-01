import { useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ConfirmDialog, Field, Missing, Stars, TopBar } from "../components/ui";
import { useI18n } from "../i18n";
import { todayISO } from "../model";
import { useStore } from "../store";
import type { BuyAgain } from "../types";

const CHOICES: BuyAgain[] = ["yes", "maybe", "no"];

export function NoteFormPage() {
  const { id, noteId } = useParams();
  const navigate = useNavigate();
  const { t } = useI18n();
  const { products, notes, addNote, updateNote, deleteNote } = useStore();
  const existing = noteId ? notes.find((note) => note.id === noteId) : undefined;
  const productId = existing?.productId ?? id;
  const product = products.find((item) => item.id === productId);

  const [date, setDate] = useState(existing?.date ?? todayISO());
  const [place, setPlace] = useState(existing?.place ?? "");
  const [rating, setRating] = useState(existing?.rating ?? 0);
  const [flavor, setFlavor] = useState(existing?.flavor ?? "");
  const [texture, setTexture] = useState(existing?.texture ?? "");
  const [buyAgain, setBuyAgain] = useState<BuyAgain | "">(existing?.buyAgain ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (noteId && !existing) return <Missing />;
  if (!product) return <Missing />;

  const back = `/products/${product.id}`;

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) next.date = t("errDate");
    if (!place.trim()) next.place = t("errPlace");
    if (rating < 1 || rating > 5) next.rating = t("errRating");
    if (buyAgain !== "yes" && buyAgain !== "maybe" && buyAgain !== "no") next.buyAgain = t("errBuyAgain");
    setErrors(next);
    if (Object.keys(next).length > 0) {
      const first = Object.keys(next)[0];
      document.getElementById(first)?.focus();
      return;
    }
    if (buyAgain !== "yes" && buyAgain !== "maybe" && buyAgain !== "no") return;
    const input = { productId: product.id, date, place, rating, flavor, texture, buyAgain };
    try {
      if (existing) await updateNote(existing.id, input);
      else await addNote(input);
      navigate(back, { replace: true });
    } catch {
      /* The shell shows that the account write failed. */
    }
  };

  const choiceLabel = (choice: BuyAgain) => (choice === "yes" ? t("buyYes") : choice === "maybe" ? t("buyMaybe") : t("buyNo"));

  return (
    <div className="page">
      <TopBar title={existing ? t("editTasting") : t("newTasting")} backTo={back} heading />
      <form className="form" onSubmit={onSubmit} noValidate>
        <p className="form-product">
          <span>{t("noteOf")}</span>
          <strong lang="ja">{product.nameJa}</strong>
        </p>
        <Field label={t("fieldDate")} error={errors.date} required>
          <input id="date" type="date" value={date} aria-invalid={Boolean(errors.date)} onChange={(event) => setDate(event.target.value)} />
        </Field>
        <Field label={t("fieldPlace")} error={errors.place} required>
          <input
            id="place"
            value={place}
            maxLength={120}
            placeholder={t("fieldPlacePh")}
            aria-invalid={Boolean(errors.place)}
            onChange={(event) => setPlace(event.target.value)}
          />
        </Field>
        <div className="field" id="rating" tabIndex={-1}>
          <span className="field-label" id="rating-label">
            {t("fieldRating")}
            <span className="req"> {t("required")}</span>
          </span>
          <Stars value={rating} onChange={setRating} label={t("fieldRating")} />
          {errors.rating ? <span className="field-error">{errors.rating}</span> : null}
        </div>
        <div className="field">
          <span className="field-label" id="buy-label">
            {t("fieldBuyAgain")}
            <span className="req"> {t("required")}</span>
          </span>
          <div className="choices" role="radiogroup" aria-labelledby="buy-label">
            {CHOICES.map((choice) => (
              <button
                key={choice}
                id={choice === "yes" ? "buyAgain" : undefined}
                type="button"
                role="radio"
                aria-checked={buyAgain === choice}
                className={buyAgain === choice ? `choice is-on is-${choice}` : "choice"}
                onClick={() => setBuyAgain(choice)}
              >
                {choiceLabel(choice)}
              </button>
            ))}
          </div>
          {errors.buyAgain ? <span className="field-error">{errors.buyAgain}</span> : null}
        </div>
        <Field label={t("fieldFlavor")}>
          <textarea
            id="flavor"
            value={flavor}
            maxLength={600}
            rows={3}
            placeholder={t("fieldFlavorPh")}
            onChange={(event) => setFlavor(event.target.value)}
          />
        </Field>
        <Field label={t("fieldTexture")}>
          <textarea
            id="texture"
            value={texture}
            maxLength={600}
            rows={3}
            placeholder={t("fieldTexturePh")}
            onChange={(event) => setTexture(event.target.value)}
          />
        </Field>
        {existing ? (
          <button type="button" className="btn-text-danger" onClick={() => setConfirmDelete(true)}>
            {t("deleteNote")}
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
          title={t("deleteNoteTitle")}
          body={t("deleteNoteBody")}
          confirmLabel={t("delete")}
          danger
          onClose={() => setConfirmDelete(false)}
          onConfirm={() => {
            void deleteNote(existing.id).then(() => navigate(back, { replace: true }));
          }}
        />
      ) : null}
    </div>
  );
}
