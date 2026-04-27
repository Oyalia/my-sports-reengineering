import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/components/auth/AuthProvider";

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
        <AuthProvider>
          <ThemeProvider>
            <TooltipProvider delayDuration={300}>{children}</TooltipProvider>
          </ThemeProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
