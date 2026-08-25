import { describe, expect, it } from "vitest";
import * as XLSX from "xlsx";
import { sampleReportRows } from "./fixtures/sample-report-rows";
import { parseMovereRows, parseMovereWorkbook } from "./parser";

describe("parseMovereRows", () => {
  const result = parseMovereRows(sampleReportRows);

  it("identifica os 4 clientes da amostra", () => {
    expect(result.clients).toHaveLength(4);
    expect(result.clients.map((c) => c.name).sort()).toEqual(
      [
        "ANUBIO DE MELO GONZAGA",
        "GERCYER GOMES COSTA FERREIRA",
        "L CIRNE & CIA LTDA",
        "MARCOS OLIVEIORA DA SILVA",
      ].sort()
    );
  });

  it("extrai CPF/CNPJ normalizado e situação de crédito", () => {
    const lCirne = result.clients.find((c) => c.name === "L CIRNE & CIA LTDA");
    expect(lCirne?.cpfCnpj).toBe("08064511000774");
    expect(lCirne?.creditSituation).toBe("Em Análise");

    const anubio = result.clients.find((c) => c.name === "ANUBIO DE MELO GONZAGA");
    expect(anubio?.cpfCnpj).toBe("44452390463");
    expect(anubio?.creditSituation).toBeNull();
    expect(anubio?.phone).toBe("843 21475-6684");
  });

  it("lida com cliente sem telefone (Marcos Oliveira)", () => {
    const marcos = result.clients.find((c) => c.name === "MARCOS OLIVEIORA DA SILVA");
    expect(marcos?.phone).toBeNull();
    expect(marcos?.cpfCnpj).toBe("11395764450");
  });

  it("extrai os 12 títulos da amostra", () => {
    expect(result.invoices).toHaveLength(12);
  });

  it("associa cada título ao cliente correto e ignora linhas de subtotal", () => {
    const lCirneInvoices = result.invoices.filter((i) => i.clientCpfCnpj === "08064511000774");
    expect(lCirneInvoices).toHaveLength(5);
    const total = lCirneInvoices.reduce((sum, i) => sum + i.totRec, 0);
    expect(total).toBeCloseTo(54235.76, 2);
  });

  it("para de processar ao encontrar a seção de totais", () => {
    // Se não parasse, "Total de Títulos/Cheques Vencidos" ou "Resumo por Portador"
    // seriam mal interpretados como linha de cliente/título.
    expect(result.issues.filter((i) => i.includes("Total de Títulos"))).toHaveLength(0);
    expect(result.issues.filter((i) => i.includes("Resumo por Portador"))).toHaveLength(0);
  });

  it("não gera issues inesperadas para a amostra conhecida", () => {
    expect(result.issues).toEqual([]);
  });

  it("calcula o total geral em aberto corretamente", () => {
    const total = result.invoices.reduce((sum, i) => sum + i.totRec, 0);
    expect(total).toBeCloseTo(60873.2, 2);
  });

  it("extrai campos de um título específico corretamente", () => {
    const primeiro = result.invoices.find((i) => i.titulo === "285" && i.parcela === "1");
    expect(primeiro).toMatchObject({
      portador: "BOLETO ITAU",
      vendedor: "JOSE",
      nossoNumero: "122282087",
      saldoRec: 727.75,
      vlrMora: 246.22,
      totRec: 973.97,
      status: "Aberto",
      estagio: 1,
    });
    expect(primeiro?.vencimento.toISOString().slice(0, 10)).toBe("2026-02-04");
  });
});

describe("parseMovereWorkbook", () => {
  it("lê corretamente um workbook .xlsx gerado a partir da mesma amostra", () => {
    const sheet = XLSX.utils.aoa_to_sheet(sampleReportRows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, sheet, "Relatorio");
    const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });

    const result = parseMovereWorkbook(buffer);

    expect(result.clients).toHaveLength(4);
    expect(result.invoices).toHaveLength(12);
  });
});
