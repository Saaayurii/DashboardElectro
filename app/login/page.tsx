"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LockKeyhole, Mail, Moon, Sun } from "lucide-react";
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
      setError("Invalid credentials");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 p-4 dark:bg-slate-950">
      <section className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-8 shadow-panel dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-8 flex items-start justify-between gap-4">
          <div>
            <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-lg bg-slate-950 text-white dark:bg-white dark:text-slate-950">
              <LockKeyhole size={20} />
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
            <span className="mt-2 flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2.5 dark:border-slate-700">
              <Mail size={18} className="text-slate-400" />
              <input className="w-full bg-transparent outline-none" value={email} onChange={(event) => setEmail(event.target.value)} />
            </span>
          </label>
          <label className="block text-sm font-medium">
            {t.password}
            <span className="mt-2 flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2.5 dark:border-slate-700">
              <LockKeyhole size={18} className="text-slate-400" />
              <input
                className="w-full bg-transparent outline-none"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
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
            className="w-full rounded-lg bg-slate-950 px-4 py-3 font-medium text-white transition hover:bg-slate-800 disabled:opacity-60 dark:bg-white dark:text-slate-950"
            disabled={loading}
          >
            {loading ? "..." : t.login}
          </button>
        </form>
      </section>
    </main>
  );
}
