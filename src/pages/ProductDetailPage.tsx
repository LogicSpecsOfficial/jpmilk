import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { BottleMark } from "../components/Icons";
import { BuyBadge, ConfirmDialog, Missing, SampleBadge, Stars, TopBar } from "../components/ui";
import { useI18n } from "../i18n";
import { averageRating, bandFor, formatDate, formatNum, formatRating, hasNutrition, notesForProduct } from "../model";
import { useStore } from "../store";

export function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { lang, t } = useI18n();
  const { products, notes, photoUrls, deleteProduct, deleteNote } = useStore();
  const product = products.find((item) => item.id === id);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [noteToDelete, setNoteToDelete] = useState<string | null>(null);

  if (!product) return <Missing />;

  const related = notesForProduct(notes, product.id);
  const average = averageRating(notes, product.id);
  const band = bandFor(product.id);
  const nutrition = product.nutrition;

  return (
    <div className="page">
      <TopBar
        title={t("detailTitle")}
        backTo="/"
        action={
          <Link className="text-link" to={`/products/${product.id}/edit`}>
            {t("edit")}
          </Link>
        }
      />

      <article className="label-card" style={{ ["--band" as string]: band }}>
        <div className="label-band" />
        {product.cartonPhotoPath && photoUrls[product.cartonPhotoPath] ? (
          <img className="carton-hero" src={photoUrls[product.cartonPhotoPath]} alt={product.nameJa} />
        ) : null}
        <div className="label-body">
          <BottleMark band={band} />
          <div>
            <p className="label-brand">{product.brand}</p>
            <h1 className="label-name" lang="ja">
              {product.nameJa}
            </h1>
            <p className="card-meta">
              {[product.packageSize, nutrition.fat !== undefined ? t("fatShort", { n: formatNum(nutrition.fat) }) : ""]
                .filter(Boolean)
                .join(" · ")}
            </p>
            <div className="card-foot">
              {average !== null ? (
                <span className="card-rating">
                  <Stars value={Math.round(average)} label={t("starsLabel")} />
                  <span>{formatRating(average)}</span>
                  <span className="card-meta">
                    · {related.length === 1 ? t("noteCountOne") : t("noteCount", { n: related.length })}
                  </span>
                </span>
              ) : null}
              {product.sample ? <SampleBadge /> : null}
            </div>
          </div>
        </div>
      </article>

      <section className="block">
        <h2>{t("sectionIngredients")}</h2>
        <p className="prose">{product.ingredients || t("ingredientsEmpty")}</p>
      </section>

      <section className="block">
        <h2>{t("sectionNutrition")}</h2>
        {hasNutrition(product) ? (
          <>
            <p className="field-hint">{t("per100Short")}</p>
            <div className="stats">
              {nutrition.fat !== undefined ? <Stat label={t("fieldFat")} value={formatNum(nutrition.fat)} unit={t("unitG")} /> : null}
              {nutrition.protein !== undefined ? (
                <Stat label={t("fieldProtein")} value={formatNum(nutrition.protein)} unit={t("unitG")} />
              ) : null}
              {nutrition.carbs !== undefined ? <Stat label={t("fieldCarbs")} value={formatNum(nutrition.carbs)} unit={t("unitG")} /> : null}
              {nutrition.calories !== undefined ? (
                <Stat label={t("fieldCalories")} value={formatNum(nutrition.calories)} unit={t("unitKcal")} />
              ) : null}
            </div>
          </>
        ) : (
          <p className="prose">{t("nutritionEmpty")}</p>
        )}
      </section>

      <section className="block">
        <h2>{t("sectionWhere")}</h2>
        <p className="prose">{product.whereSeen || t("whereEmpty")}</p>
      </section>

      <section className="block">
        <h2>{t("sectionNotes")}</h2>
        {related.length === 0 ? <p className="prose">{t("noNotesYet")}</p> : null}
        <div className="note-list">
          {related.map((note) => (
            <article key={note.id} className="note-card">
              <div className="note-kicker">
                <time dateTime={note.date}>{formatDate(note.date, lang)}</time>
                <span>{note.place}</span>
              </div>
              <Stars value={note.rating} label={t("starsLabel")} />
              {note.flavor ? <p className="prose">{note.flavor}</p> : null}
              {note.texture ? <p className="prose is-quiet">{note.texture}</p> : null}
              <div className="card-foot">
                <BuyBadge value={note.buyAgain} />
                {note.sample ? <SampleBadge /> : null}
                <Link className="text-link" to={`/notes/${note.id}/edit`}>
                  {t("edit")}
                </Link>
                <button type="button" className="text-link is-danger" onClick={() => setNoteToDelete(note.id)}>
                  {t("delete")}
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <div className="page-pad">
        <button type="button" className="btn-text-danger" onClick={() => setDeleteOpen(true)}>
          {t("deleteProduct")}
        </button>
      </div>

      <ConfirmDialog
        open={deleteOpen}
        title={t("deleteProductTitle")}
        body={related.length === 0 ? t("deleteProductBodyNone") : t("deleteProductBody", { n: related.length })}
        confirmLabel={t("delete")}
        danger
        onClose={() => setDeleteOpen(false)}
        onConfirm={() => {
          void deleteProduct(product.id).then(() => navigate("/", { replace: true }));
        }}
      />
      <ConfirmDialog
        open={noteToDelete !== null}
        title={t("deleteNoteTitle")}
        body={t("deleteNoteBody")}
        confirmLabel={t("delete")}
        danger
        onClose={() => setNoteToDelete(null)}
        onConfirm={() => {
          if (noteToDelete) void deleteNote(noteToDelete);
          setNoteToDelete(null);
        }}
      />
    </div>
  );
}

function Stat({ label, value, unit }: { label: string; value: string; unit: string }) {
  return (
    <div className="stat">
      <span className="stat-label">{label}</span>
      <span className="stat-value">
        {value}
        <small>{unit}</small>
      </span>
    </div>
  );
}
