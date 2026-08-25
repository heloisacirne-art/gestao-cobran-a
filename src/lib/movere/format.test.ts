import { describe, expect, it } from "vitest";
import { isCpfCnpjLike, looksLikePhone, normalizeCpfCnpj, parseBRDate, parseBRNumber } from "./format";

describe("parseBRNumber", () => {
  it("converte números no formato brasileiro", () => {
    expect(parseBRNumber("1.234,56")).toBe(1234.56);
    expect(parseBRNumber("0,00")).toBe(0);
    expect(parseBRNumber("727,75")).toBe(727.75);
  });

  it("aceita números já numéricos (célula xlsx nativa)", () => {
    expect(parseBRNumber(1234.56)).toBe(1234.56);
  });

  it("retorna null para valores vazios ou inválidos", () => {
    expect(parseBRNumber("")).toBeNull();
    expect(parseBRNumber(null)).toBeNull();
    expect(parseBRNumber(undefined)).toBeNull();
    expect(parseBRNumber("abc")).toBeNull();
  });
});

describe("parseBRDate", () => {
  it("converte datas dd/mm/yy", () => {
    const d = parseBRDate("04/02/26");
    expect(d?.getUTCFullYear()).toBe(2026);
    expect(d?.getUTCMonth()).toBe(1); // fevereiro = índice 1
    expect(d?.getUTCDate()).toBe(4);
  });

  it("aceita Date nativo (célula xlsx com cellDates:true)", () => {
    const native = new Date(2026, 1, 4);
    expect(parseBRDate(native)).toBe(native);
  });

  it("retorna null para valores vazios ou inválidos", () => {
    expect(parseBRDate("")).toBeNull();
    expect(parseBRDate(null)).toBeNull();
    expect(parseBRDate("não é data")).toBeNull();
  });
});

describe("isCpfCnpjLike / normalizeCpfCnpj", () => {
  it("reconhece CPF e CNPJ formatados", () => {
    expect(isCpfCnpjLike("444.523.904-63")).toBe(true);
    expect(isCpfCnpjLike("08.064.511/0007-74")).toBe(true);
    expect(isCpfCnpjLike("BOLETO ITAU")).toBe(false);
  });

  it("normaliza para só dígitos", () => {
    expect(normalizeCpfCnpj("444.523.904-63")).toBe("44452390463");
    expect(normalizeCpfCnpj("08.064.511/0007-74")).toBe("08064511000774");
  });
});

describe("looksLikePhone", () => {
  it("aceita telefones com DDD", () => {
    expect(looksLikePhone("843 21475-6684")).toBe(true);
    expect(looksLikePhone("84 99634-4373")).toBe(true);
  });

  it("rejeita textos curtos ou vazios", () => {
    expect(looksLikePhone("")).toBe(false);
    expect(looksLikePhone("1")).toBe(false);
  });
});
