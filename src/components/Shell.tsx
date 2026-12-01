import { useEffect, useRef } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { useI18n, type MessageKey } from "../i18n";
import { useStore } from "../store";
import { IconBottle, IconNote } from "./Icons";

function centerAction(pathname: string): { to: string; label: MessageKey } | null {
  if (pathname === "/") return { to: "/products/new", label: "addProduct" };
  if (pathname === "/notes") return { to: "/notes/new", label: "addTasting" };
  const detail = pathname.match(/^\/products\/([^/]+)$/);
  if (detail && detail[1] !== "new") return { to: `/products/${detail[1]}/notes/new`, label: "addTasting" };
  return null;
}

export function Shell() {
  const { t } = useI18n();
  const { persistError } = useStore();
  const location = useLocation();
  const mainRef = useRef<HTMLElement>(null);
  const isForm = /\/new$|\/edit$/.test(location.pathname);
  const center = centerAction(location.pathname);

  useEffect(() => {
    mainRef.current?.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <div className="app">
      <a className="skip" href="#main">
        {t("skip")}
      </a>
      <main id="main" ref={mainRef} className={isForm ? "main is-form" : "main"}>
        {persistError ? (
          <p className="alert" role="alert">
            {t("persistError")}
          </p>
        ) : null}
        <Outlet />
      </main>
      {isForm ? null : (
        <nav className="tabbar" aria-label={t("appName")}>
          <NavLink to="/" end className={({ isActive }) => (isActive ? "tab is-active" : "tab")}>
            <IconBottle className="tab-icon" />
            <span>{t("navProducts")}</span>
          </NavLink>
          {center ? (
            <Link to={center.to} className="tab tab-add">
              <span className="tab-plus" aria-hidden="true">
                ＋
              </span>
              <span>{t(center.label)}</span>
            </Link>
          ) : (
            <span />
          )}
          <NavLink to="/notes" className={({ isActive }) => (isActive ? "tab is-active" : "tab")}>
            <IconNote className="tab-icon" />
            <span>{t("navNotes")}</span>
          </NavLink>
        </nav>
      )}
    </div>
  );
}
