"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { use, useState } from "react";

import { createAnalysis, getAnalysis, isFinished, isNotFound, type Analysis } from "@/lib/api";
import { usePolling } from "@/lib/usePolling";

import { AnalysisView } from "./AnalysisView";
import { MarginNote } from "./MarginNote";
import { primaryButton } from "./styles";

/** Polls the analysis every 2 s and shows whichever state it is in. */
export function AnalysisPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const t = useTranslations("Analysis");
  const { data, error } = usePolling(id, getAnalysis, isFinished, { isFatal: isNotFound });

  if (error) {
    return isNotFound(error) ? (
      <MarginNote tone="critic" lead={t("notFoundLead")} className="mt-8">
        {t("notFound")}
      </MarginNote>
    ) : (
      <MarginNote tone="critic" lead={t("lostLead")} className="mt-8">
        {t("lost")}
      </MarginNote>
    );
  }

  if (data?.status === "ready" && data.result) {
    return <AnalysisView analysis={data} result={data.result} />;
  }

  if (data?.status === "failed") {
    return <Failed analysis={data} />;
  }

  // Before the first answer, and while queued or analysing.
  return (
    <div className="mt-8">
      <p role="status" className="font-serif text-lg">
        {data?.status === "analysing" ? t("analysing") : t("queued")}
      </p>
      <p className="mt-2 font-sans text-sm text-graphite">{t("waitingHint")}</p>
    </div>
  );
}

/** A failed analysis can be started again from the same fields: it becomes a new analysis. */
function Failed({ analysis }: { analysis: Analysis }) {
  const t = useTranslations("Analysis");
  const router = useRouter();
  const [retrying, setRetrying] = useState(false);

  async function retry() {
    setRetrying(true);
    try {
      const { locale, idea, customer, market, stage } = analysis;
      const fresh = await createAnalysis({ locale, idea, customer, market, stage });
      router.push(`/${locale}/a/${fresh.id}`);
    } catch {
      setRetrying(false);
    }
  }

  return (
    <div className="mt-8 flex flex-col items-start gap-4">
      <MarginNote tone="critic" lead={t("failedLead")}>
        {t("failed")}
      </MarginNote>
      <button type="button" onClick={retry} disabled={retrying} className={primaryButton}>
        {retrying ? t("retrying") : t("retry")}
      </button>
    </div>
  );
}
