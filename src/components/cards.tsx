import { Link } from "react-router-dom";
import { useI18n } from "../i18n";
import { useStore } from "../store";
import { averageRating, bandFor, formatNum, formatRating, notesForProduct } from "../model";
import type { Product, TastingNote } from "../types";
import { BottleMark } from "./Icons";
import { BuyBadge, SampleBadge, Stars } from "./ui";

export function ProductCard({ product, notes }: { product: Product; notes: TastingNote[] }) {
  const { t } = useI18n();
  const { photoUrls } = useStore();
  const photo = product.cartonPhotoPath ? photoUrls[product.cartonPhotoPath] : undefined;
  const related = notesForProduct(notes, product.id);
  const latest = related[0];
  const average = averageRating(notes, product.id);
  const snippet = latest?.flavor || latest?.texture || (product.whereSeen ? t("seenAt", { place: product.whereSeen }) : "");
  const meta = [product.brand, product.packageSize, product.nutrition.fat !== undefined ? t("fatShort", { n: formatNum(product.nutrition.fat) }) : ""]
    .filter(Boolean)
    .join(" · ");

  return (
    <Link className="card" to={`/products/${product.id}`} style={{ ["--band" as string]: bandFor(product.id) }}>
      {photo ? <img className="carton-thumb" src={photo} alt="" /> : <BottleMark band={bandFor(product.id)} />}
      <span className="card-copy">
        <span className="card-name" lang="ja">
          {product.nameJa}
        </span>
        {meta ? <span className="card-meta">{meta}</span> : null}
        {snippet ? <span className="card-snippet">{snippet}</span> : null}
        <span className="card-foot">
          {average !== null ? (
            <span className="card-rating">
              <Stars value={Math.round(average)} label={t("starsLabel")} />
              <span>{formatRating(average)}</span>
            </span>
          ) : null}
          {latest ? <BuyBadge value={latest.buyAgain} /> : null}
          {product.sample ? <SampleBadge /> : null}
        </span>
      </span>
    </Link>
  );
}

export function NoteCard({ note, product }: { note: TastingNote; product?: Product }) {
  const { lang, t } = useI18n();
  const { formatDate } = dateParts(lang, note.date);
  return (
    <article className="note-row">
      <Link className="note-main" to={product ? `/products/${product.id}` : "/"}>
        <span className="note-kicker">
          <time dateTime={note.date}>{formatDate}</time>
          <span>{note.place}</span>
        </span>
        {product ? (
          <span className="note-product" lang="ja">
            {product.nameJa}
          </span>
        ) : null}
        {note.flavor ? <span className="card-snippet">{note.flavor}</span> : null}
        {!note.flavor && note.texture ? <span className="card-snippet">{note.texture}</span> : null}
        <span className="card-foot">
          <Stars value={note.rating} label={t("starsLabel")} />
          <BuyBadge value={note.buyAgain} />
          {note.sample ? <SampleBadge /> : null}
        </span>
      </Link>
      <Link className="text-link" to={`/notes/${note.id}/edit`}>
        {t("edit")}
      </Link>
    </article>
  );
}

function dateParts(lang: "zh-Hant" | "en", iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  const formatDate =
    year && month && day
      ? new Intl.DateTimeFormat(lang === "en" ? "en" : "zh-Hant", {
          year: "numeric",
          month: "short",
          day: "numeric",
        }).format(new Date(year, month - 1, day))
      : iso;
  return { formatDate };
}
