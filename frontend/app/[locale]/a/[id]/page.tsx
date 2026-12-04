import { getTranslations } from "next-intl/server";
import { Suspense } from "react";

import { AnalysisPage } from "@/components/AnalysisPage";
import { page } from "@/components/styles";

// The title is part of the static shell, so it appears at once; the analysis id is only known
// at request time, so everything that reads it sits inside <Suspense> (Next 16 cache components).
export default async function Page({ params }: PageProps<"/[locale]/a/[id]">) {
  const t = await getTranslations("Analysis");
  return (
    <main className={page}>
      <h1 className="font-serif text-xl font-semibold">{t("title")}</h1>
      <Suspense fallback={<p className="mt-8 font-serif text-lg">{t("queued")}</p>}>
        <AnalysisPage params={params} />
      </Suspense>
    </main>
  );
}
