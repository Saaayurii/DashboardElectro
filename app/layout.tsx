import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/providers";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://127.0.0.1:3000"),
  title: {
    default: "ЭнергоАналитика | Декомпозиция нагрузки электрической сети",
    template: "%s | ЭнергоАналитика",
  },
  description:
    "Private Next.js dashboard for decomposition of aggregated electric grid load time series into trend, seasonality, and residual components.",
  applicationName: "Energy Analytics Dashboard",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "ЭнергоАналитика",
  },
  keywords: [
    "energy analytics",
    "electric grid",
    "load forecasting",
    "time series decomposition",
    "STL decomposition",
    "Recharts dashboard",
    "Next.js dashboard",
  ],
  authors: [{ name: "Energy Analytics Team" }],
  creator: "Energy Analytics Team",
  publisher: "Energy Analytics Team",
  category: "analytics",
  alternates: {
    canonical: "/",
    languages: {
      ru: "/",
      en: "/",
    },
  },
  openGraph: {
    type: "website",
    locale: "ru_RU",
    alternateLocale: ["en_US"],
    url: "/",
    siteName: "Energy Analytics Dashboard",
    title: "Energy Analytics Dashboard",
    description:
      "Analyze electric grid load with trend, seasonality, residuals, model quality metrics, and operational reports.",
    images: [
      {
        url: "/og-image.svg",
        width: 1200,
        height: 630,
        alt: "Energy Analytics Dashboard preview",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Energy Analytics Dashboard",
    description: "Electric grid load decomposition dashboard built with Next.js, TypeScript, Tailwind, and Recharts.",
    images: ["/og-image.svg"],
  },
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    apple: [{ url: "/apple-icon.svg", type: "image/svg+xml" }],
    shortcut: ["/favicon.svg"],
  },
  manifest: "/manifest.webmanifest",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <body className="text-slate-950 antialiased dark:text-slate-100">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
