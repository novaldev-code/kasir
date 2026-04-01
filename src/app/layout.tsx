import type { Metadata, Viewport } from "next";

import "./globals.css";

import { ThemeProvider, ThemeScript } from "@/components/shared/theme-provider";
import { ToasterProvider } from "@/components/shared/toaster-provider";

export const metadata: Metadata = {
  applicationName: "VerShop",
  title: "VerShop",
  description: "VerShop adalah aplikasi kasir modern untuk penjualan real-time dengan dashboard premium.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#050816" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body className="font-sans text-foreground">
        <ThemeScript />
        <ThemeProvider>
          <ToasterProvider>{children}</ToasterProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
