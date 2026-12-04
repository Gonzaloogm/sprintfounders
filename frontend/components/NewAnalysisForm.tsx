"use client";

import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { createAnalysis, type Stage } from "@/lib/api";

import { field, label, primaryButton } from "./styles";

const STAGES: Stage[] = ["idea", "prototype", "users", "revenue"];

/** Empty optional fields are sent as null, not "". */
function text(form: FormData, name: string): string | null {
  const value = String(form.get(name) ?? "").trim();
  return value === "" ? null : value;
}

export function NewAnalysisForm() {
  const t = useTranslations("NewAnalysis");
  const locale = useLocale();
  const router = useRouter();
  const [state, setState] = useState<"idle" | "sending" | "error">("idle");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setState("sending");
    try {
      const analysis = await createAnalysis({
        locale,
        idea: text(form, "idea") ?? "",
        customer: text(form, "customer"),
        market: text(form, "market"),
        stage: text(form, "stage") as Stage | null,
      });
      // The page shows "in the queue" straight away and polls from there.
      router.push(`/${locale}/a/${analysis.id}`);
    } catch {
      setState("error");
    }
  }

  const optional = <span className="font-normal text-graphite"> {t("optional")}</span>;

  return (
    <form onSubmit={onSubmit} className="mt-10 flex max-w-[65ch] flex-col gap-6">
      <div>
        <label htmlFor="idea" className={label}>
          {t("ideaLabel")}
        </label>
        <p id="idea-hint" className="mt-1 font-sans text-sm text-graphite">
          {t("ideaHint")}
        </p>
        <textarea
          id="idea"
          name="idea"
          required
          minLength={20}
          maxLength={2000}
          rows={7}
          aria-describedby="idea-hint"
          className={field}
        />
      </div>

      <div>
        <label htmlFor="customer" className={label}>
          {t("customerLabel")}
          {optional}
        </label>
        <input id="customer" name="customer" maxLength={200} className={field} />
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="market" className={label}>
            {t("marketLabel")}
            {optional}
          </label>
          <input id="market" name="market" maxLength={100} className={field} />
        </div>
        <div>
          <label htmlFor="stage" className={label}>
            {t("stageLabel")}
            {optional}
          </label>
          <select id="stage" name="stage" defaultValue="" className={field}>
            <option value="">{t("stageNone")}</option>
            {STAGES.map((stage) => (
              <option key={stage} value={stage}>
                {t(`stages.${stage}`)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p className="font-sans text-sm text-graphite">{t("privacy")}</p>

      <div className="flex flex-col items-start gap-3">
        <button type="submit" disabled={state === "sending"} className={primaryButton}>
          {state === "sending" ? t("submitting") : t("submit")}
        </button>
        <p aria-live="polite" className="font-sans text-sm text-critic">
          {state === "error" ? t("error") : ""}
        </p>
      </div>
    </form>
  );
}
