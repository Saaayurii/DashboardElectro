import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/providers";

export const metadata: Metadata = {
  title: "Energy Analytics",
  description: "Electric grid load time series decomposition dashboard",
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
