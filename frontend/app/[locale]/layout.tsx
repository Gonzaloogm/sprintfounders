import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { Public_Sans, Source_Serif_4 } from "next/font/google";

import { routing } from "@/i18n/routing";

import "../globals.css";

// Self-hosted at build time: no request to Google from the browser and no layout shift.
// Each font sets a CSS variable that globals.css turns into font-serif / font-sans.
const serif = Source_Serif_4({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-source-serif",
});
const sans = Public_Sans({ subsets: ["latin"], variable: "--font-public-sans" });

// Pre-render one version of every page per locale at build time.
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Metadata");
  return { title: "SprintFounders", description: t("description") };
}

// The root layout: there is no app/layout.tsx above it, so it renders <html>.
export default async function LocaleLayout({ children }: LayoutProps<"/[locale]">) {
  const locale = await getLocale();
  return (
    <html lang={locale} className={`${serif.variable} ${sans.variable}`}>
      <body className="min-h-dvh bg-paper font-sans text-ink antialiased">
        {/* Makes translations available to Client Components later on. */}
        <NextIntlClientProvider>{children}</NextIntlClientProvider>
      </body>
    </html>
  );
}
