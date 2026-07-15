"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  BarChart3,
  Bell,
  ChevronLeft,
  ChevronRight,
  Database,
  Gauge,
  Home,
  LineChart,
  LogOut,
  Menu,
  Moon,
  PieChart,
  Settings,
  Sun,
  Zap,
} from "lucide-react";
import { dictionaries } from "@/lib/i18n";
import { useAppStore } from "@/lib/store";
import type { DictionaryKey } from "@/lib/i18n";

const nav: Array<{ key: DictionaryKey; href: string; icon: React.ElementType }> = [
  { key: "dashboard", href: "/dashboard", icon: Home },
  { key: "dataLoad", href: "/dashboard/data", icon: Database },
  { key: "rowAnalysis", href: "/dashboard/analysis", icon: Activity },
  { key: "decomposition", href: "/dashboard/decomposition", icon: BarChart3 },
  { key: "visualization", href: "/dashboard/visualization", icon: LineChart },
  { key: "models", href: "/dashboard/models", icon: PieChart },
  { key: "reports", href: "/dashboard/reports", icon: Gauge },
  { key: "settings", href: "/dashboard/settings", icon: Settings },
];

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { locale, theme, user, sidebarCollapsed, setLocale, setTheme, setUser, setSidebarCollapsed } = useAppStore();
  const t = dictionaries[locale];

  function logout() {
    document.cookie = "energy_auth=; path=/; max-age=0";
    setUser(null);
    router.push("/login");
  }

  return (
    <main className="min-h-screen bg-slate-100 text-slate-950 dark:bg-slate-950 dark:text-slate-100">
      <div
        className="grid min-h-screen grid-cols-1 transition-[grid-template-columns] lg:grid-cols-[var(--sidebar-width)_1fr]"
        style={{ "--sidebar-width": sidebarCollapsed ? "88px" : "260px" } as React.CSSProperties}
      >
        <aside className="hidden border-r border-slate-200 bg-slate-950 text-white lg:flex lg:flex-col dark:border-slate-800">
          <div className={`flex h-20 items-center ${sidebarCollapsed ? "justify-center px-3" : "justify-between px-5"}`}>
            <Link href="/dashboard" className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/10">
                <Zap size={20} />
              </span>
              {!sidebarCollapsed ? <strong className="truncate">{t.appName}</strong> : null}
            </Link>
            {!sidebarCollapsed ? (
              <button
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-300 hover:bg-white/10 hover:text-white"
                onClick={() => setSidebarCollapsed(true)}
                aria-label={t.collapseMenu}
                title={t.collapseMenu}
              >
                <ChevronLeft size={18} />
              </button>
            ) : null}
          </div>

          {sidebarCollapsed ? (
            <button
              className="mx-auto mb-3 inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-300 hover:bg-white/10 hover:text-white"
              onClick={() => setSidebarCollapsed(false)}
              aria-label={t.expandMenu}
              title={t.expandMenu}
            >
              <ChevronRight size={18} />
            </button>
          ) : null}

          <nav className={`flex-1 space-y-1 ${sidebarCollapsed ? "px-3" : "px-4"}`}>
            {nav.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={t[item.key]}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm transition ${
                    active ? "bg-white/10 text-white" : "text-slate-300 hover:bg-white/10 hover:text-white"
                  } ${sidebarCollapsed ? "justify-center" : "text-left"}`}
                >
                  <Icon size={18} className="shrink-0" />
                  {!sidebarCollapsed ? <span className="truncate">{t[item.key]}</span> : null}
                </Link>
              );
            })}
          </nav>

          <div className={`m-4 rounded-lg border border-white/10 ${sidebarCollapsed ? "p-2" : "p-4"}`}>
            {!sidebarCollapsed ? (
              <>
                <p className="text-sm font-medium">{user?.name ?? "Demo user"}</p>
                <p className="text-xs text-slate-400">{user?.role ?? "Analyst"}</p>
              </>
            ) : null}
            <button
              className={`mt-3 flex items-center gap-2 rounded-lg text-sm text-slate-300 hover:text-white ${sidebarCollapsed ? "mx-auto h-9 w-9 justify-center" : ""}`}
              onClick={logout}
              title={t.logout}
              aria-label={t.logout}
            >
              <LogOut size={16} />
              {!sidebarCollapsed ? t.logout : null}
            </button>
          </div>
        </aside>

        <section className="min-w-0">
          <header className="sticky top-0 z-20 border-b border-slate-200 bg-slate-100/90 px-4 py-3 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 lg:hidden">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-slate-950 text-white dark:bg-white dark:text-slate-950">
                  <Menu size={19} />
                </span>
                <strong>{t.appName}</strong>
              </div>
              <nav className="flex max-w-full gap-2 overflow-x-auto lg:hidden">
                {nav.map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${
                        active
                          ? "border-slate-950 bg-slate-950 text-white dark:border-white dark:bg-white dark:text-slate-950"
                          : "border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
                      }`}
                      aria-label={t[item.key]}
                      title={t[item.key]}
                    >
                      <Icon size={17} />
                    </Link>
                  );
                })}
              </nav>
              <div className="ml-auto flex items-center gap-2">
                <button className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" aria-label="Notifications">
                  <Bell size={18} />
                </button>
                <button
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
                  onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                  aria-label={t.theme}
                  title={t.theme}
                >
                  {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
                </button>
                <select
                  className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm dark:border-slate-800 dark:bg-slate-900"
                  value={locale}
                  onChange={(event) => setLocale(event.target.value as "ru" | "en")}
                  aria-label={t.language}
                >
                  <option value="ru">RU</option>
                  <option value="en">EN</option>
                </select>
              </div>
            </div>
          </header>

          <div className="p-4 sm:p-6 lg:p-8">{children}</div>
        </section>
      </div>
    </main>
  );
}
