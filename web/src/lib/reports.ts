import type { PackageRecord, PackageResponse } from "./types";
import { calculateReviewPlan } from "./evaluation";

type Model = PackageResponse["model"];
type Cell = string | number;

function quote(value: Cell) {
  const text = String(value);
  const guard = /^[\s\u0000-\u001f]*[=+@\-????]/u.test(text) ? "'" : "";
  return '"' + guard + text.replaceAll('"', '""') + '"';
}

function report(model: Model, criteria: string, rows: Record<string, Cell>[]) {
  if (!rows.length) throw new Error("Select packages before exporting");
  const metadata = {
    dataset_year: 2025, model: model === "v04" ? "v0.4" : "v0.5",
    selection: criteria, exported_utc: new Date().toISOString(),
    limitations: "Historical research only. Experimental scores are not calibrated shortage probabilities. No clinical validation.",
  };
  const records = rows.map(row => ({ ...row, ...metadata }));
  return [Object.keys(records[0]), ...records.map(row => Object.values(row))]
    .map(line => line.map(quote).join(",")).join("\r\n") + "\r\n";
}

export function packageCsv(model: Model, rows: PackageRecord[]) {
  return report(model, "Manually checked NDCs across pages and filters, global ranks", rows.map(row => ({
    package_ndc: row.package_ndc, global_rank: row.risk_rank,
    ranking_score: row[model === "v04" ? "risk_score_v04" : "risk_score_v05"],
    generic_name: row.generic_name, brand_name: row.brand_name, labeler_name: row.labeler_name,
    dosage_form: row.dosage_form, package_description: row.package_description,
    marketing_category: row.marketing_category, fda_event_any: row.fda_event_any,
    non_discontinuation_event_candidate: row.non_discontinuation_event_candidate,
    discontinuation_notice_candidate: row.discontinuation_notice_candidate,
  })));
}

export function planCsv(model: Model, budget: number, reviewCost: number, capacity: number, total: number) {
  const plan = calculateReviewPlan(budget, reviewCost, capacity, total);
  return report(model, "Hypothetical review, full cohort by descending score then ascending NDC", [{
    budget_usd: budget, cost_per_package_usd: reviewCost, capacity, cohort_size: total,
    review_count: plan.selectedCount, last_global_rank: plan.selectedCount,
    assumed_cost_usd: plan.cost, remaining_usd: plan.remaining,
  }]);
}

export function download(name: string, csv: string) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }));
  link.download = "pharmaopt-2025-" + name + ".csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}
