import { useMemo, useState } from "react";
import { ProductCard } from "../components/cards";
import { ConfirmDialog, EmptyState, NotebookMenu, SearchField, TopBar } from "../components/ui";
import { useI18n } from "../i18n";
import { latestByProduct, matchesProduct, sortProducts } from "../model";
import { useSessionString } from "../session";
import { useStore } from "../store";

type Filter = "all" | "tasted" | "again";

export function ProductsPage() {
  const { t } = useI18n();
  const { products, notes, hasSamples, clearSamples } = useStore();
  const [query, setQuery] = useSessionString("jpmilk.search.products", "");
  const [filter, setFilter] = useSessionString("jpmilk.filter.products", "all");
  const [confirmClear, setConfirmClear] = useState(false);
  const active: Filter = filter === "tasted" || filter === "again" ? filter : "all";
  const latest = useMemo(() => latestByProduct(notes), [notes]);
  const tasted = useMemo(() => {
    const ids = new Set(notes.map((note) => note.productId));
    return ids;
  }, [notes]);

  const visible = sortProducts(products, notes).filter((product) => {
    if (!matchesProduct(product, query)) return false;
    if (active === "tasted") return tasted.has(product.id);
    if (active === "again") return latest.get(product.id)?.buyAgain === "yes";
    return true;
  });

  const filters: { id: Filter; label: string }[] = [
    { id: "all", label: t("filterAll") },
    { id: "tasted", label: t("filterTasted") },
    { id: "again", label: t("filterBuyAgain") },
  ];

  return (
    <div className="page">
      <div className="sticky">
        <TopBar title={t("appName")} subtitle={t("tagline")} heading action={<NotebookMenu />} />
        <SearchField value={query} onChange={setQuery} placeholder={t("searchProducts")} />
        <div className="filters" role="radiogroup" aria-label={t("filterAll")}>
          {filters.map((item) => (
            <button
              key={item.id}
              type="button"
              role="radio"
              aria-checked={active === item.id}
              className={active === item.id ? "chip is-on" : "chip"}
              onClick={() => setFilter(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {hasSamples ? (
        <div className="banner">
          <p>{t("sampleBanner")}</p>
          <button type="button" className="btn btn-small" onClick={() => setConfirmClear(true)}>
            {t("clearSamples")}
          </button>
        </div>
      ) : null}

      <p className="count" aria-live="polite">
        {visible.length === 1 ? t("productCountOne") : t("productCount", { n: visible.length })}
      </p>

      {products.length === 0 ? (
        <EmptyState title={t("emptyProductsTitle")} body={t("emptyProductsBody")} />
      ) : visible.length === 0 ? (
        <EmptyState title={t("emptySearchTitle")} body={t("emptySearchBody")} />
      ) : (
        <div className="list">
          {visible.map((product) => (
            <ProductCard key={product.id} product={product} notes={notes} />
          ))}
        </div>
      )}

      <ConfirmDialog
        open={confirmClear}
        title={t("clearSamplesTitle")}
        body={t("clearSamplesBody")}
        confirmLabel={t("clearSamplesConfirm")}
        danger
        onClose={() => setConfirmClear(false)}
        onConfirm={() => {
          void clearSamples().finally(() => setConfirmClear(false));
        }}
      />
    </div>
  );
}
