import { useMemo } from "react";
import { NoteCard } from "../components/cards";
import { EmptyState, NotebookMenu, SearchField, TopBar } from "../components/ui";
import { useI18n } from "../i18n";
import { compareNotes, matchesNote } from "../model";
import { useSessionString } from "../session";
import { useStore } from "../store";

type Filter = "all" | "again";

export function NotesPage() {
  const { t } = useI18n();
  const { products, notes } = useStore();
  const [query, setQuery] = useSessionString("jpmilk.search.notes", "");
  const [filter, setFilter] = useSessionString("jpmilk.filter.notes", "all");
  const active: Filter = filter === "again" ? "again" : "all";
  const byId = useMemo(() => new Map(products.map((product) => [product.id, product])), [products]);

  const visible = [...notes].sort(compareNotes).filter((note) => {
    if (active === "again" && note.buyAgain !== "yes") return false;
    return matchesNote(note, byId.get(note.productId), query);
  });

  return (
    <div className="page">
      <div className="sticky">
        <TopBar title={t("navNotes")} heading action={<NotebookMenu />} />
        <SearchField value={query} onChange={setQuery} placeholder={t("searchNotes")} />
        <div className="filters" role="radiogroup" aria-label={t("filterAll")}>
          {(
            [
              ["all", t("filterAll")],
              ["again", t("filterBuyAgain")],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={active === id}
              className={active === id ? "chip is-on" : "chip"}
              onClick={() => setFilter(id)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <p className="count" aria-live="polite">
        {visible.length === 1 ? t("noteCountOne") : t("noteCount", { n: visible.length })}
      </p>

      {notes.length === 0 ? (
        <EmptyState title={t("emptyNotesTitle")} body={t("emptyNotesBody")} />
      ) : visible.length === 0 ? (
        <EmptyState title={t("emptySearchTitle")} body={t("emptySearchBody")} />
      ) : (
        <div className="list">
          {visible.map((note) => (
            <NoteCard key={note.id} note={note} product={byId.get(note.productId)} />
          ))}
        </div>
      )}
    </div>
  );
}
