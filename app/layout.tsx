import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { LanguageProvider } from "@/components/language-provider";
import { TooltipProvider } from "@/components/ui/tooltip";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin", "cyrillic"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "MYSPORTS — Live результати, новини спорту онлайн",
    template: "%s | MYSPORTS",
  },
  description:
    "MYSPORTS — Live результати футболу, баскетболу, тенісу та інших видів спорту. Новини, рахунки матчів онлайн, статистика, турнірні таблиці.",
  keywords: ["MYSPORTS", "live результати", "футбол", "спорт", "новини спорту"],
  authors: [{ name: "MYSPORTS Team" }],
  creator: "MYSPORTS",
  applicationName: "MYSPORTS",
  openGraph: {
    title: "MYSPORTS — Live результати спорту",
    description: "Новини, live результати та статистика всіх видів спорту",
    siteName: "MYSPORTS",
    locale: "uk_UA",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="uk" className={`${inter.variable} h-full`} suppressHydrationWarning>
      <body className="min-h-full flex flex-col antialiased">
        <ThemeProvider>
          <LanguageProvider>
            <TooltipProvider delayDuration={300}>{children}</TooltipProvider>
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
