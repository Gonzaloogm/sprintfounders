import { useTranslations } from "next-intl";
import Link from "next/link";
import type { ReactNode } from "react";

import type { Analysis, IdeaAnalysis, Viability } from "@/lib/api";

import { EstimatedTag } from "./EstimatedTag";
import { MarginNote } from "./MarginNote";
import { textLink } from "./styles";

const AXES = ["pain", "competition", "build", "monetisation"] as const satisfies (keyof Viability)[];

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-rule pt-6">
      <h2 className="font-serif text-lg font-semibold">{title}</h2>
      <div className="mt-3 max-w-[65ch] font-serif text-base">{children}</div>
    </section>
  );
}

function List({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-1 pl-5 marker:text-graphite">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

/** The finished analysis, laid out as a manuscript with the critique in the margin. */
export function AnalysisView({ analysis, result }: { analysis: Analysis; result: IdeaAnalysis }) {
  const t = useTranslations("Analysis");

  return (
    <article className="note-in mt-8 flex flex-col gap-10">
      <div>
        <p className="font-sans text-xs text-graphite">{t("yourIdea")}</p>
        <p className="mt-2 max-w-[65ch] font-serif text-lg whitespace-pre-line text-ink-soft">
          {analysis.idea}
        </p>
      </div>

      <p className="max-w-[65ch] font-serif text-lg">{result.summary}</p>

      <div className="grid gap-10 md:grid-cols-2">
        <Section title={t("problem")}>
          <p>{result.problem}</p>
        </Section>
        <Section title={t("customer")}>
          <p>{result.target_customer}</p>
        </Section>
        <Section title={t("alternatives")}>
          <List items={result.alternatives} />
        </Section>
        <Section title={t("risks")}>
          <List items={result.risks} />
        </Section>
      </div>

      <section className="border-t border-rule pt-6">
        <h2 className="font-serif text-xl font-semibold">{t("assumptions")}</h2>
        <p className="mt-2 max-w-[65ch] font-sans text-sm text-graphite">{t("assumptionsLede")}</p>
        <ol className="mt-6">
          {result.assumptions.map((assumption, index) => (
            <li
              key={assumption.statement}
              className="grid gap-3 border-t border-rule py-6 md:grid-cols-[minmax(0,1fr)_36%] md:gap-8"
            >
              <p className="flex max-w-[65ch] gap-3 font-serif text-base">
                <span className="font-sans text-sm text-graphite tabular-nums">{index + 1}</span>
                <span>{assumption.statement}</span>
              </p>
              <MarginNote tone="critic" lead={t(`confidence.${assumption.confidence}`)}>
                {assumption.why_it_matters}
              </MarginNote>
            </li>
          ))}
        </ol>
      </section>

      <div className="grid gap-10 md:grid-cols-2">
        {result.estimates.length > 0 && (
          <Section title={t("estimates")}>
            <dl className="space-y-4">
              {result.estimates.map((estimate) => (
                <div key={estimate.label}>
                  <dt className="font-sans text-sm text-graphite">{estimate.label}</dt>
                  <dd className="mt-1">
                    <span className="font-semibold">{estimate.value}</span>
                    <EstimatedTag label={t("estimated")} />
                    <span className="mt-1 block text-sm text-ink-soft">{estimate.reasoning}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </Section>
        )}

        <Section title={t("viability")}>
          <table className="w-full font-sans text-sm">
            <tbody>
              {AXES.map((axis) => (
                <tr key={axis} className="border-b border-rule">
                  <th scope="row" className="py-2 text-left font-normal">
                    {t(`axes.${axis}`)}
                  </th>
                  <td className="py-2 text-right tabular-nums">{result.viability[axis]}/25</td>
                </tr>
              ))}
              <tr>
                <th scope="row" className="py-2 text-left font-semibold">
                  {t("total")}
                </th>
                <td className="py-2 text-right font-semibold tabular-nums">
                  {result.viability.total}/100
                </td>
              </tr>
            </tbody>
          </table>
          <p className="mt-3 text-sm text-ink-soft">{result.viability.reason}</p>
        </Section>
      </div>

      <p>
        <Link href={`/${analysis.locale}/new`} className={textLink}>
          {t("newAnalysis")}
        </Link>
      </p>
    </article>
  );
}
