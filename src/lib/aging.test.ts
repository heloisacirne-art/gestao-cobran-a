import { describe, expect, it } from "vitest";
import { daysOverdue, formatDateBR, getAgingBucket, startOfToday, summarizeAging } from "./aging";

// Datas construídas via Date.UTC (não via `new Date(y, m, d)`, que usa o fuso
// local): daysOverdue/getAgingBucket leem os componentes UTC, mesma convenção
// das colunas @db.Date do Postgres/Prisma — ver comentário em startOfToday.
const today = new Date(Date.UTC(2026, 7, 25)); // 25/08/2026

describe("daysOverdue", () => {
  it("calcula dias de atraso corretamente", () => {
    expect(daysOverdue(new Date(Date.UTC(2026, 7, 20)), today)).toBe(5);
    expect(daysOverdue(new Date(Date.UTC(2026, 7, 25)), today)).toBe(0);
    expect(daysOverdue(new Date(Date.UTC(2026, 7, 30)), today)).toBe(-5);
  });
});

describe("getAgingBucket", () => {
  it("classifica títulos em dia", () => {
    expect(getAgingBucket(new Date(Date.UTC(2026, 7, 25)), today)).toBe("em_dia");
    expect(getAgingBucket(new Date(Date.UTC(2026, 8, 1)), today)).toBe("em_dia");
  });

  it("classifica nas faixas de atraso corretas", () => {
    expect(getAgingBucket(new Date(Date.UTC(2026, 7, 10)), today)).toBe("1_30"); // 15 dias
    expect(getAgingBucket(new Date(Date.UTC(2026, 6, 15)), today)).toBe("31_60"); // 41 dias
    expect(getAgingBucket(new Date(Date.UTC(2026, 4, 1)), today)).toBe("60_mais"); // >100 dias
  });

  it("respeita os limites exatos das faixas", () => {
    const d30 = new Date(today);
    d30.setUTCDate(d30.getUTCDate() - 30);
    expect(getAgingBucket(d30, today)).toBe("1_30");

    const d31 = new Date(today);
    d31.setUTCDate(d31.getUTCDate() - 31);
    expect(getAgingBucket(d31, today)).toBe("31_60");
  });
});

describe("summarizeAging", () => {
  it("agrupa títulos por faixa com contagem e total", () => {
    const invoices = [
      { vencimento: new Date(Date.UTC(2026, 7, 25)), totRec: 100 }, // em_dia (0 dias)
      { vencimento: new Date(Date.UTC(2026, 7, 10)), totRec: 200 }, // 1_30
      { vencimento: new Date(Date.UTC(2026, 7, 1)), totRec: 300 }, // 1_30
      { vencimento: new Date(Date.UTC(2026, 4, 1)), totRec: 400 }, // 60_mais
    ];

    const summary = summarizeAging(invoices, today);
    const byId = Object.fromEntries(summary.map((s) => [s.id, s]));

    expect(byId["em_dia"]).toMatchObject({ count: 1, total: 100 });
    expect(byId["1_30"]).toMatchObject({ count: 2, total: 500 });
    expect(byId["31_60"]).toMatchObject({ count: 0, total: 0 });
    expect(byId["60_mais"]).toMatchObject({ count: 1, total: 400 });
  });
});

describe("formatDateBR", () => {
  it("formata uma data @db.Date (meia-noite UTC) sem deslocar de dia", () => {
    expect(formatDateBR(new Date(Date.UTC(2026, 7, 27)))).toBe("27/08/2026");
  });

  it("formata corretamente uma data vinda de um input HTML <input type=date>", () => {
    // new Date("2026-08-27") é interpretado como meia-noite UTC pelo padrão ISO 8601 —
    // é exatamente o cenário do formulário de contato (ContactForm envia "YYYY-MM-DD").
    expect(formatDateBR(new Date("2026-08-27"))).toBe("27/08/2026");
  });
});

describe("startOfToday", () => {
  it("normaliza uma data local para meia-noite UTC do mesmo dia civil", () => {
    const reference = new Date(2026, 7, 27, 23, 45); // 27/08/2026 23:45 no fuso local
    expect(startOfToday(reference).toISOString()).toBe("2026-08-27T00:00:00.000Z");
  });
});
