import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";

// Placeholder home page: proves routing and translations work in both languages.
// The real design comes in phase 4.
export default async function HomePage() {
  const t = await getTranslations("HomePage");
  const otherLocale = (await getLocale()) === "en" ? "es" : "en";

  return (
    <main className="mx-auto flex max-w-xl flex-col gap-4 px-4 py-16">
      <h1 className="text-3xl font-semibold">{t("title")}</h1>
      <p className="text-lg">{t("tagline")}</p>
      <p className="text-neutral-600">{t("status")}</p>
      <Link href={`/${otherLocale}`} hrefLang={otherLocale} className="underline">
        {t("switchLanguage")}
      </Link>
    </main>
  );
}
