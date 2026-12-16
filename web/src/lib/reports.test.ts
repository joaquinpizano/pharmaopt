import { describe, expect, it } from "vitest";
import { parse } from "csv-parse/sync";
import { planCsv, packageCsv } from "./reports";

describe("CSV reports", () => {
  it("exports the capacity limit and unused budget", () => {
    const [plan] = parse<Record<string, string>>(planCsv("v05", 500000, 1000, 200, 221667), { columns: true });
    expect(plan).toMatchObject({ dataset_year: "2025", model: "v0.5", review_count: "200",
      assumed_cost_usd: "200000", remaining_usd: "300000" });
    expect(plan.limitations).toContain("not calibrated shortage probabilities");
  });

  it("round trips quoted fields and NDCs, guards formulas and uses the chosen score", () => {
    const row = {
      package_ndc: "001-02-03", generic_name: 'A, "B"\nC', brand_name: " =1+2",
      labeler_name: "test", dosage_form: "", marketing_category: "", package_description: "",
      risk_rank: 42, risk_score_v04: 0.12, risk_score_v05: 0.3456789, fda_event_any: 1,
      non_discontinuation_event_candidate: 0, discontinuation_notice_candidate: 1,
    };
    const rows = parse(packageCsv("v05", [row]), { columns: true });
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ package_ndc: row.package_ndc, generic_name: row.generic_name,
      brand_name: "' =1+2", global_rank: "42", ranking_score: "0.3456789", fda_event_any: "1" });
    expect(() => packageCsv("v04", [])).toThrow();
  });
});
