"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, LockKeyhole, Mail, Moon, ShieldCheck, Sun, Zap } from "lucide-react";
import { LoginNetwork } from "@/components/login-network";
import { login } from "@/lib/api";
import { dictionaries } from "@/lib/i18n";
import { useAppStore } from "@/lib/store";

export default function LoginPage() {
  const router = useRouter();
  const { locale, theme, setLocale, setTheme, setUser } = useAppStore();
  const t = dictionaries[locale];
  const [email, setEmail] = useState("demo@energy.local");
  const [password, setPassword] = useState("demo123");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = await login(email, password);
      setUser(data.user);
      document.cookie = `energy_auth=${data.token}; path=/; max-age=86400; SameSite=Lax`;
      router.push("/dashboard");
    } catch {
      setError(t.invalidCredentials);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#06111f] p-4 text-slate-950 sm:p-6 lg:p-10">
      <LoginNetwork />
      <div className="relative z-10 mx-auto grid min-h-[calc(100vh-2rem)] max-w-6xl items-center gap-10 lg:min-h-[calc(100vh-5rem)] lg:grid-cols-[1fr_470px] lg:gap-20">
        <section className="hidden max-w-xl text-white lg:block">
          <div className="inline-flex items-center gap-2 border border-cyan-300/30 bg-slate-950/60 px-3 py-2 text-xs font-medium uppercase tracking-[0.16em] text-cyan-100">
            <Zap size={14} className="text-cyan-300" />
            {t.appName}
          </div>
          <h2 className="mt-8 text-4xl font-semibold leading-tight">{t.signInNetworkTitle}</h2>
          <p className="mt-5 max-w-lg text-base leading-7 text-slate-300">{t.signInNetworkText}</p>
          <div className="mt-8 flex items-center gap-3 text-sm text-emerald-300">
            <span className="h-2 w-2 rounded-full bg-emerald-300 shadow-[0_0_14px_rgba(110,231,183,0.9)]" />
            {t.signInLive}
          </div>
        </section>

        <section className="w-full rounded-lg border border-white/20 bg-white/95 p-6 text-slate-950 shadow-2xl backdrop-blur-md dark:border-slate-700/80 dark:bg-slate-900/95 dark:text-slate-100 sm:p-8">
        <div className="mb-8 flex items-start justify-between gap-4">
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-cyan-700 dark:text-cyan-300">{t.signInEyebrow}</p>
            <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-slate-950 text-white shadow-lg shadow-slate-950/25 dark:bg-white dark:text-slate-950">
              <ShieldCheck size={22} />
            </div>
            <h1 className="text-2xl font-semibold">{t.signInTitle}</h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{t.signInSubtitle}</p>
          </div>
          <button
            type="button"
            aria-label={t.theme}
            className="rounded-lg border border-slate-200 p-2 dark:border-slate-700"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          >
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>

        <form className="space-y-4" onSubmit={submit}>
          <label className="block text-sm font-medium">
            {t.email}
            <span className="mt-2 flex items-center gap-2 rounded-lg border border-slate-200 bg-white/75 px-3 py-2.5 transition focus-within:border-cyan-500 focus-within:ring-2 focus-within:ring-cyan-500/20 dark:border-slate-700 dark:bg-slate-950/50">
              <Mail size={18} className="text-slate-400" />
              <input className="w-full bg-transparent outline-none" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} />
            </span>
          </label>
          <label className="block text-sm font-medium">
            {t.password}
            <span className="mt-2 flex items-center gap-2 rounded-lg border border-slate-200 bg-white/75 px-3 py-2.5 transition focus-within:border-cyan-500 focus-within:ring-2 focus-within:ring-cyan-500/20 dark:border-slate-700 dark:bg-slate-950/50">
              <LockKeyhole size={18} className="text-slate-400" />
              <input
                className="w-full bg-transparent outline-none"
                type={passwordVisible ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
              <button type="button" className="inline-flex h-7 w-7 items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200" onClick={() => setPasswordVisible(!passwordVisible)} aria-label={passwordVisible ? t.password : t.password}>
                {passwordVisible ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </span>
          </label>

          <div className="flex items-center justify-between gap-3 text-sm">
            <select
              className="rounded-lg border border-slate-200 bg-transparent px-3 py-2 dark:border-slate-700"
              value={locale}
              onChange={(event) => setLocale(event.target.value as "ru" | "en")}
              aria-label={t.language}
            >
              <option value="ru">RU</option>
              <option value="en">EN</option>
            </select>
            <span className="text-slate-500 dark:text-slate-400">{t.demoHint}</span>
          </div>

          {error ? <p className="text-sm text-red-500">{error}</p> : null}
          <button
            className="w-full rounded-lg bg-slate-950 px-4 py-3 font-medium text-white shadow-lg shadow-slate-950/25 transition hover:bg-slate-800 disabled:opacity-60 dark:bg-white dark:text-slate-950"
            disabled={loading}
          >
            {loading ? "..." : t.login}
          </button>
        </form>
        </section>
      </div>
    </main>
  );
}
