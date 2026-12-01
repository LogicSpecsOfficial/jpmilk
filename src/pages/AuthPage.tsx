import { useState, type FormEvent } from "react";
import { TopBar } from "../components/ui";
import { useI18n } from "../i18n";
import { getSupabase } from "../supabaseClient";

type Mode = "password" | "sent" | "created";

export function AuthPage() {
  const { t } = useI18n();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<Mode>("password");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const redirectTo = window.location.origin;

  const onSignIn = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    const { error: signInError } = await getSupabase().auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (signInError) setError(t("authFailed"));
  };

  const onSignUp = async () => {
    setBusy(true);
    setError("");
    const { data, error: signUpError } = await getSupabase().auth.signUp({
      email: email.trim(),
      password,
      options: { emailRedirectTo: redirectTo },
    });
    setBusy(false);
    if (signUpError) {
      setError(t("authFailed"));
      return;
    }
    if (data.session) return;
    setMode("created");
  };

  const onMagic = async () => {
    setBusy(true);
    setError("");
    const { error: otpError } = await getSupabase().auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: redirectTo },
    });
    setBusy(false);
    if (otpError) {
      setError(t("authFailed"));
      return;
    }
    setMode("sent");
  };

  return (
    <div className="app">
      <main id="main" className="main is-form">
        <TopBar title={t("authTitle")} subtitle={t("authLead")} heading />
        <form className="form" onSubmit={onSignIn} noValidate>
          {mode === "sent" ? <p className="banner-note">{t("authSent")}</p> : null}
          {mode === "created" ? <p className="banner-note">{t("authNeedSession")}</p> : null}
          <label className="field">
            <span className="field-label">{t("authEmail")}</span>
            <input
              type="email"
              autoComplete="email"
              inputMode="email"
              value={email}
              required
              onChange={(event) => setEmail(event.target.value)}
            />
          </label>
          <label className="field">
            <span className="field-label">{t("authPassword")}</span>
            <input
              type="password"
              autoComplete="current-password"
              minLength={6}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>
          {error ? <p className="field-error">{error}</p> : null}
          <button className="btn btn-primary auth-wide" type="submit" disabled={busy || !email || password.length < 6}>
            {t("authSignIn")}
          </button>
          <button className="btn btn-ghost auth-wide" type="button" disabled={busy || !email || password.length < 6} onClick={onSignUp}>
            {t("authSignUp")}
          </button>
          <button className="btn btn-ghost auth-wide" type="button" disabled={busy || !email} onClick={onMagic}>
            {t("authMagic")}
          </button>
          <p className="field-hint">{t("authHint")}</p>
        </form>
      </main>
    </div>
  );
}

export function SetupPage() {
  const { t } = useI18n();
  return (
    <div className="app">
      <main id="main" className="main is-form">
        <TopBar title={t("setupTitle")} heading />
        <div className="page-pad">
          <p className="prose">{t("setupBody")}</p>
        </div>
      </main>
    </div>
  );
}

export function LoadingPage() {
  const { t } = useI18n();
  return (
    <div className="app">
      <main id="main" className="main is-form">
        <p className="loading-line">{t("loading")}</p>
      </main>
    </div>
  );
}
