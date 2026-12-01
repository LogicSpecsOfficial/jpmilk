import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth";
import { useI18n } from "../i18n";
import { useStore } from "../store";
import type { BuyAgain } from "../types";
import { IconBack, IconDots, IconSearch } from "./Icons";

export function TopBar({
  title,
  subtitle,
  backTo,
  action,
  heading = false,
}: {
  title: string;
  subtitle?: string;
  backTo?: string;
  action?: ReactNode;
  heading?: boolean;
}) {
  const { lang, setLang, t } = useI18n();

  useEffect(() => {
    const brand = lang === "en" ? "JP Milk" : "牛乳手帳";
    document.title = title === brand ? `${brand} · JP Milk` : `${title} · ${brand}`;
  }, [title, lang]);

  const TitleTag = heading ? "h1" : "p";

  return (
    <header className="topbar">
      <div className="topbar-row">
        {backTo ? (
          <Link to={backTo} className="icon-btn" aria-label={t("back")}>
            <IconBack />
          </Link>
        ) : (
          <span className="brand-mark" aria-hidden="true">
            乳
          </span>
        )}
        <div className="titles">
          <p className="kicker">JP Milk</p>
          <TitleTag className="top-title">{title}</TitleTag>
        </div>
        <div className="top-actions">
          <div className="lang" role="group" aria-label={t("language")}>
            <button type="button" aria-pressed={lang === "zh-Hant"} onClick={() => setLang("zh-Hant")}>
              中
            </button>
            <button type="button" aria-pressed={lang === "en"} onClick={() => setLang("en")}>
              EN
            </button>
          </div>
          {action}
        </div>
      </div>
      {subtitle ? <p className="tagline">{subtitle}</p> : null}
    </header>
  );
}

export function SearchField({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  const { t } = useI18n();
  return (
    <div className="search">
      <IconSearch />
      <input
        type="search"
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        enterKeyHint="search"
      />
      {value ? (
        <button type="button" className="search-clear" onClick={() => onChange("")} aria-label={t("clearSearch")}>
          ×
        </button>
      ) : null}
    </div>
  );
}

export function Stars({
  value,
  onChange,
  label,
}: {
  value: number;
  onChange?: (value: number) => void;
  label: string;
}) {
  const readOnly = !onChange;
  return (
    <div
      className={readOnly ? "stars is-readonly" : "stars"}
      role={readOnly ? "img" : "radiogroup"}
      aria-label={readOnly ? `${label} ${value}/5` : label}
      onKeyDown={(event) => {
        if (!onChange) return;
        if (event.key === "ArrowRight" || event.key === "ArrowUp") {
          event.preventDefault();
          onChange(Math.min(5, (value || 0) + 1));
        }
        if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
          event.preventDefault();
          onChange(Math.max(1, (value || 1) - 1));
        }
      }}
    >
      {[1, 2, 3, 4, 5].map((score) => {
        const on = score <= value;
        if (readOnly) {
          return (
            <span key={score} className={on ? "star is-on" : "star"} aria-hidden="true">
              ★
            </span>
          );
        }
        return (
          <button
            key={score}
            type="button"
            role="radio"
            aria-checked={value === score}
            className={on ? "star is-on" : "star"}
            onClick={() => onChange(score)}
          >
            <span aria-hidden="true">★</span>
            <span className="sr-only">{score}</span>
          </button>
        );
      })}
    </div>
  );
}

export function BuyBadge({ value }: { value: BuyAgain }) {
  const { t } = useI18n();
  const label = value === "yes" ? t("buyYes") : value === "maybe" ? t("buyMaybe") : t("buyNo");
  return <span className={`badge buy buy-${value}`}>{label}</span>;
}

export function SampleBadge() {
  const { t } = useI18n();
  return <span className="badge badge-sample">{t("sampleBadge")}</span>;
}

export function Field({
  label,
  hint,
  error,
  required = false,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: ReactNode;
}) {
  const { t } = useI18n();
  return (
    <label className="field">
      <span className="field-label">
        {label}
        {required ? <span className="req"> {t("required")}</span> : null}
      </span>
      {children}
      {error ? <span className="field-error">{error}</span> : hint ? <span className="field-hint">{hint}</span> : null}
    </label>
  );
}

export function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="empty">
      <span className="empty-mark" aria-hidden="true">
        乳
      </span>
      <h2>{title}</h2>
      <p>{body}</p>
    </div>
  );
}

export function Missing() {
  const { t } = useI18n();
  return (
    <div className="page">
      <TopBar title={t("missingTitle")} backTo="/" />
      <EmptyState title={t("missingTitle")} body={t("missingBody")} />
      <div className="page-pad">
        <Link className="btn btn-primary" to="/">
          {t("backHome")}
        </Link>
      </div>
    </div>
  );
}

export function Sheet({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const { t } = useI18n();

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const main = document.getElementById("main");
    const previous = main?.style.overflow ?? "";
    if (main) main.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      if (main) main.style.overflow = previous;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="sheet-root" role="presentation" onClick={onClose}>
      <div
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="sheet-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="sheet-handle" aria-hidden="true" />
        <div className="sheet-head">
          <h2 id="sheet-title">{title}</h2>
          <button ref={closeRef} type="button" className="icon-btn" onClick={onClose} aria-label={t("close")}>
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function ConfirmDialog({
  open,
  title,
  body,
  confirmLabel,
  danger = false,
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: string;
  body: string;
  confirmLabel: string;
  danger?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  const cancelRef = useRef<HTMLButtonElement>(null);
  const { t } = useI18n();

  useEffect(() => {
    if (!open) return;
    cancelRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="sheet-root" role="presentation" onClick={onClose}>
      <div
        className="sheet"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        aria-describedby="confirm-body"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="sheet-handle" aria-hidden="true" />
        <h2 id="confirm-title">{title}</h2>
        <p id="confirm-body" className="sheet-body">
          {body}
        </p>
        <div className="sheet-actions">
          <button ref={cancelRef} type="button" className="btn btn-ghost" onClick={onClose}>
            {t("cancel")}
          </button>
          <button type="button" className={danger ? "btn btn-danger" : "btn btn-primary"} onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function NotebookMenu() {
  const { t } = useI18n();
  const store = useStore();
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className="icon-btn"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={t("openMenu")}
        onClick={() => setOpen(true)}
      >
        <IconDots />
      </button>
      {open ? <MenuSheet onClose={() => setOpen(false)} store={store} /> : null}
    </>
  );
}

function MenuSheet({
  onClose,
  store,
}: {
  onClose: () => void;
  store: ReturnType<typeof useStore>;
}) {
  const { t } = useI18n();
  const { session, signOut } = useAuth();
  const [pending, setPending] = useState<null | "clear" | "restore" | "erase">(null);

  const closeAll = () => {
    setPending(null);
    onClose();
  };

  return (
    <>
      <Sheet open={!pending} title={t("menu")} onClose={onClose}>
        <p className="sheet-body">{t("menuAbout")}</p>
        {session?.user.email ? (
          <p className="account-line">
            {t("signedInAs")}
            <br />
            {session.user.email}
          </p>
        ) : null}
        <div className="menu-list">
          {store.hasSamples ? (
            <button type="button" className="menu-item" onClick={() => setPending("clear")}>
              {t("clearSamples")}
            </button>
          ) : (
            <button type="button" className="menu-item" onClick={() => setPending("restore")}>
              {t("restoreSamples")}
            </button>
          )}
<button type="button" className="menu-item is-danger" onClick={() => setPending("erase")}>
              {t("eraseAll")}
            </button>
            <button
              type="button"
              className="menu-item"
              onClick={() => {
                void signOut().finally(onClose);
              }}
            >
              {t("signOut")}
            </button>
          </div>
      </Sheet>
      <ConfirmDialog
        open={pending === "clear"}
        title={t("clearSamplesTitle")}
        body={t("clearSamplesBody")}
        confirmLabel={t("clearSamplesConfirm")}
        danger
        onClose={() => setPending(null)}
        onConfirm={() => {
          void store.clearSamples().finally(closeAll);
        }}
      />
      <ConfirmDialog
        open={pending === "restore"}
        title={t("restoreSamplesTitle")}
        body={t("restoreSamplesBody")}
        confirmLabel={t("restoreSamplesConfirm")}
        onClose={() => setPending(null)}
        onConfirm={() => {
          void store.restoreSamples().finally(closeAll);
        }}
      />
      <ConfirmDialog
        open={pending === "erase"}
        title={t("eraseAllTitle")}
        body={t("eraseAllBody")}
        confirmLabel={t("eraseAllConfirm")}
        danger
        onClose={() => setPending(null)}
        onConfirm={() => {
          void store.eraseAll().finally(closeAll);
        }}
      />
    </>
  );
}
