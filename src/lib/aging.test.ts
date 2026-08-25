import { describe, expect, it } from "vitest";
import { daysOverdue, getAgingBucket, summarizeAging } from "./aging";

const today = new Date(2026, 7, 25); // 25/08/2026, mesma data usada como referência no projeto

describe("daysOverdue", () => {
  it("calcula dias de atraso corretamente", () => {
    expect(daysOverdue(new Date(2026, 7, 20), today)).toBe(5);
    expect(daysOverdue(new Date(2026, 7, 25), today)).toBe(0);
    expect(daysOverdue(new Date(2026, 7, 30), today)).toBe(-5);
  });
});

describe("getAgingBucket", () => {
  it("classifica títulos em dia", () => {
    expect(getAgingBucket(new Date(2026, 7, 25), today)).toBe("em_dia");
    expect(getAgingBucket(new Date(2026, 8, 1), today)).toBe("em_dia");
  });

  it("classifica nas faixas de atraso corretas", () => {
    expect(getAgingBucket(new Date(2026, 7, 10), today)).toBe("1_30"); // 15 dias
    expect(getAgingBucket(new Date(2026, 6, 15), today)).toBe("31_60"); // 41 dias
    expect(getAgingBucket(new Date(2026, 4, 1), today)).toBe("60_mais"); // >100 dias
  });

  it("respeita os limites exatos das faixas", () => {
    const d30 = new Date(today);
    d30.setDate(d30.getDate() - 30);
    expect(getAgingBucket(d30, today)).toBe("1_30");

    const d31 = new Date(today);
    d31.setDate(d31.getDate() - 31);
    expect(getAgingBucket(d31, today)).toBe("31_60");
  });
});

describe("summarizeAging", () => {
  it("agrupa títulos por faixa com contagem e total", () => {
    const invoices = [
      { vencimento: new Date(2026, 7, 25), totRec: 100 }, // em_dia (0 dias)
      { vencimento: new Date(2026, 7, 10), totRec: 200 }, // 1_30
      { vencimento: new Date(2026, 7, 1), totRec: 300 }, // 1_30
      { vencimento: new Date(2026, 4, 1), totRec: 400 }, // 60_mais
    ];

    const summary = summarizeAging(invoices, today);
    const byId = Object.fromEntries(summary.map((s) => [s.id, s]));

    expect(byId["em_dia"]).toMatchObject({ count: 1, total: 100 });
    expect(byId["1_30"]).toMatchObject({ count: 2, total: 500 });
    expect(byId["31_60"]).toMatchObject({ count: 0, total: 0 });
    expect(byId["60_mais"]).toMatchObject({ count: 1, total: 400 });
  });
});
