import { useState } from "react";
import { Link } from "react-router-dom";
import { BottleMark } from "../components/Icons";
import { EmptyState, SearchField, TopBar } from "../components/ui";
import { useI18n } from "../i18n";
import { bandFor } from "../model";
import { useStore } from "../store";

export function PickMilkPage() {
  const { t } = useI18n();
  const { products } = useStore();
  const [query, setQuery] = useState("");
  const needle = query.trim().toLocaleLowerCase();
  const visible = products.filter((product) => {
    if (!needle) return true;
    return `${product.nameJa} ${product.brand}`.toLocaleLowerCase().includes(needle);
  });

  return (
    <div className="page">
      <TopBar title={t("pickProduct")} subtitle={t("pickProductBody")} backTo="/notes" heading />
      {products.length === 0 ? (
        <>
          <EmptyState title={t("emptyProductsTitle")} body={t("noProductToTaste")} />
          <div className="page-pad">
            <Link className="btn btn-primary" to="/products/new">
              {t("addProduct")}
            </Link>
          </div>
        </>
      ) : (
        <>
          {products.length > 6 ? <SearchField value={query} onChange={setQuery} placeholder={t("pickSearch")} /> : null}
          <div className="picker page-list">
            {visible.map((product) => (
              <Link key={product.id} className="picker-row" to={`/products/${product.id}/notes/new`}>
                <BottleMark band={bandFor(product.id)} />
                <span>
                  <span className="card-name" lang="ja">
                    {product.nameJa}
                  </span>
                  <span className="card-meta">{product.brand}</span>
                </span>
              </Link>
            ))}
          </div>
          {visible.length === 0 ? <EmptyState title={t("emptySearchTitle")} body={t("emptySearchBody")} /> : null}
        </>
      )}
    </div>
  );
}
