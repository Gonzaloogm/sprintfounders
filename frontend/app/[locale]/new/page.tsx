import { getLocale, getTranslations } from "next-intl/server";
import Link from "next/link";

import { NewAnalysisForm } from "@/components/NewAnalysisForm";
import { page, textLink } from "@/components/styles";

export default async function NewAnalysisPage() {
  const t = await getTranslations("NewAnalysis");
  const locale = await getLocale();
  return (
    <main className={page}>
      <Link href={`/${locale}`} className={textLink}>
        {t("back")}
      </Link>
      <h1 className="mt-6 font-serif text-xl font-semibold">{t("title")}</h1>
      <p className="mt-3 max-w-[65ch] font-serif text-lg text-ink-soft">{t("lede")}</p>
      <NewAnalysisForm />
    </main>
  );
}
