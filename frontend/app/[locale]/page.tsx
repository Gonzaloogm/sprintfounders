import { getLocale, getTranslations } from "next-intl/server";
import Link from "next/link";

import { page, primaryButton, textLink } from "@/components/styles";

export default async function HomePage() {
  const t = await getTranslations("HomePage");
  const locale = await getLocale();
  const otherLocale = locale === "en" ? "es" : "en";

  return (
    <main className={page}>
      <h1 className="font-serif text-xl font-semibold">{t("title")}</h1>
      <p className="mt-6 max-w-[65ch] font-serif text-lg">{t("tagline")}</p>
      <p className="mt-3 max-w-[65ch] font-serif text-base text-ink-soft">{t("how")}</p>
      <p className="mt-8">
        <Link href={`/${locale}/new`} className={primaryButton}>
          {t("start")}
        </Link>
      </p>
      <p className="mt-12">
        <Link href={`/${otherLocale}`} hrefLang={otherLocale} className={textLink}>
          {t("switchLanguage")}
        </Link>
      </p>
    </main>
  );
}
