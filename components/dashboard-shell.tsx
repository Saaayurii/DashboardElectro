"use client";

import { useEffect, useState } from "react";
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
  SlidersHorizontal,
  Settings,
  ShieldAlert,
  Sun,
  X,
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
  { key: "dayStory", href: "/dashboard/day-story", icon: SlidersHorizontal },
  { key: "models", href: "/dashboard/models", icon: PieChart },
  { key: "mining", href: "/dashboard/mining", icon: ShieldAlert },
  { key: "reports", href: "/dashboard/reports", icon: Gauge },
  { key: "settings", href: "/dashboard/settings", icon: Settings },
];

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { locale, theme, user, sidebarCollapsed, setLocale, setTheme, setUser, setSidebarCollapsed } = useAppStore();
  const t = dictionaries[locale];
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarHovered, setSidebarHovered] = useState(false);
  const sidebarExpanded = !sidebarCollapsed || sidebarHovered;

  useEffect(() => {
    document.title = t.siteTitle;
  }, [t.siteTitle]);

  useEffect(() => {
    if (user?.name === "Алексей П.") {
      setUser({ ...user, name: "Роман Павлович" });
    }
  }, [setUser, user]);

  function logout() {
    document.cookie = "energy_auth=; path=/; max-age=0";
    setUser(null);
    router.push("/login");
  }

  function collapseMenuFromContent(event: React.MouseEvent<HTMLDivElement>) {
    if (sidebarCollapsed || !window.matchMedia("(min-width: 1024px)").matches) return;

    const target = event.target as HTMLElement;
    if (target.closest("a, button, input, select, textarea, label, article, table, canvas, svg, h1, h2, h3, p, span, [role='dialog']")) return;

    setSidebarCollapsed(true);
  }

  return (
    <main className="min-h-screen bg-slate-100 text-slate-950 dark:bg-slate-950 dark:text-slate-100">
      <div
        className="grid min-h-screen grid-cols-1 transition-[grid-template-columns] lg:grid-cols-[var(--sidebar-width)_1fr]"
        style={{ "--sidebar-width": sidebarExpanded ? "260px" : "88px" } as React.CSSProperties}
      >
        <aside
          className="hidden overflow-hidden border-r border-slate-200 bg-slate-950 text-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:self-start lg:flex-col dark:border-slate-800"
          onMouseEnter={() => sidebarCollapsed && setSidebarHovered(true)}
          onMouseLeave={() => setSidebarHovered(false)}
        >
          <div className={`flex h-20 shrink-0 items-center ${sidebarExpanded ? "px-5" : "justify-center px-3"}`}>
            <Link href="/dashboard" className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/10">
                <Zap size={20} />
              </span>
              {sidebarExpanded ? <strong className="truncate">{t.appName}</strong> : null}
            </Link>
          </div>

          <nav className={`min-h-0 flex-1 space-y-1 overflow-y-auto ${sidebarExpanded ? "px-4" : "px-3"}`}>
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
                  } ${sidebarExpanded ? "text-left" : "justify-center"}`}
                >
                  <Icon size={18} className="shrink-0" />
                  {sidebarExpanded ? <span className="truncate">{t[item.key]}</span> : null}
                </Link>
              );
            })}
          </nav>

          <div className={`shrink-0 ${sidebarExpanded ? "px-4 pb-2" : "px-3 pb-2"}`}>
            <button
              className={`flex h-10 w-full items-center rounded-lg text-sm text-slate-300 transition hover:bg-white/10 hover:text-white ${sidebarCollapsed ? "justify-center" : "gap-3 px-3"}`}
              onClick={() => {
                setSidebarCollapsed(!sidebarCollapsed);
                setSidebarHovered(false);
              }}
              aria-label={sidebarCollapsed ? t.expandMenu : t.collapseMenu}
              title={sidebarCollapsed ? t.expandMenu : t.collapseMenu}
            >
              {sidebarCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
              {!sidebarCollapsed ? <span>{t.collapseMenu}</span> : null}
            </button>
          </div>

          <div className={`m-4 shrink-0 rounded-lg border border-white/10 ${sidebarExpanded ? "p-4" : "p-2"}`}>
            {sidebarExpanded ? (
              <>
                <p className="text-sm font-medium">{user?.name ?? t.demoUser}</p>
                <p className="text-xs text-slate-400">{user?.role ?? t.analyst}</p>
              </>
            ) : null}
            <button
              className={`mt-3 flex items-center gap-2 rounded-lg text-sm text-slate-300 hover:text-white ${sidebarExpanded ? "" : "mx-auto h-9 w-9 justify-center"}`}
              onClick={logout}
              title={t.logout}
              aria-label={t.logout}
            >
              <LogOut size={16} />
              {sidebarExpanded ? t.logout : null}
            </button>
          </div>
        </aside>

        <section className="min-w-0 overflow-x-hidden">
          <header className="sticky top-0 z-20 border-b border-slate-200 bg-slate-100/90 px-4 py-3 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 lg:hidden">
                <button
                  type="button"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-slate-950 text-white dark:bg-white dark:text-slate-950"
                  onClick={() => setMobileMenuOpen(true)}
                  aria-label={t.expandMenu}
                  aria-expanded={mobileMenuOpen}
                  aria-controls="mobile-navigation"
                >
                  <Menu size={19} />
                </button>
                <strong className="max-w-[150px] truncate sm:max-w-none">{t.appName}</strong>
              </div>
              <div className="ml-auto flex items-center gap-2">
                <button className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" aria-label={t.notifications} title={t.notifications}>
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

          {mobileMenuOpen ? (
            <div className="fixed inset-0 z-30 lg:hidden" id="mobile-navigation">
              <button type="button" className="absolute inset-0 bg-slate-950/45" onClick={() => setMobileMenuOpen(false)} aria-label={t.closeMenu} />
              <aside className="relative flex h-full w-[min(300px,calc(100vw-48px))] flex-col bg-slate-950 text-white shadow-2xl">
                <div className="flex h-20 items-center justify-between px-5">
                  <Link href="/dashboard" className="flex min-w-0 items-center gap-3" onClick={() => setMobileMenuOpen(false)}>
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/10"><Zap size={20} /></span>
                    <strong className="truncate">{t.appName}</strong>
                  </Link>
                  <button type="button" className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-300 hover:bg-white/10 hover:text-white" onClick={() => setMobileMenuOpen(false)} aria-label={t.closeMenu} title={t.closeMenu}>
                    <X size={19} />
                  </button>
                </div>
                <nav className="min-h-0 flex-1 space-y-1 overflow-y-auto px-4">
                  {nav.map((item) => {
                    const Icon = item.icon;
                    const active = pathname === item.href;
                    return (
                      <Link key={item.href} href={item.href} onClick={() => setMobileMenuOpen(false)} className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm transition ${active ? "bg-white/10 text-white" : "text-slate-300 hover:bg-white/10 hover:text-white"}`}>
                        <Icon size={18} />
                        {t[item.key]}
                      </Link>
                    );
                  })}
                </nav>
                <div className="m-4 rounded-lg border border-white/10 p-4">
                  <p className="text-sm font-medium">{user?.name ?? t.demoUser}</p>
                  <p className="text-xs text-slate-400">{user?.role ?? t.analyst}</p>
                  <button className="mt-3 flex items-center gap-2 text-sm text-slate-300 hover:text-white" onClick={logout}>
                    <LogOut size={16} />
                    {t.logout}
                  </button>
                </div>
              </aside>
            </div>
          ) : null}

          <div className="min-h-[calc(100vh-65px)] p-4 sm:p-6 lg:p-8" onClick={collapseMenuFromContent}>{children}</div>
        </section>
      </div>
    </main>
  );
}
