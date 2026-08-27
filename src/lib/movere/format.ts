// Helpers de parsing para valores no formato brasileiro vindos da planilha do Movere.

const CPF_REGEX = /^\d{3}\.\d{3}\.\d{3}-\d{2}$/;
const CNPJ_REGEX = /^\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}$/;

export function parseBRNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value === "number") return value;
  if (typeof value !== "string") return null;

  const trimmed = value.trim();
  if (trimmed === "") return null;

  // "1.234,56" -> "1234.56"
  const normalized = trimmed.replace(/\./g, "").replace(",", ".");
  const n = Number(normalized);
  return Number.isFinite(n) ? n : null;
}

export function parseBRDate(value: unknown): Date | null {
  if (value === null || value === undefined || value === "") return null;
  if (value instanceof Date) return value;
  if (typeof value !== "string") return null;

  // dd/mm/yy ou dd/mm/yyyy
  const match = value.trim().match(/^(\d{2})\/(\d{2})\/(\d{2,4})$/);
  if (!match) return null;

  const [, dd, mm, yy] = match;
  const year = yy.length === 2 ? 2000 + Number(yy) : Number(yy);
  const date = new Date(Date.UTC(year, Number(mm) - 1, Number(dd)));
  return Number.isNaN(date.getTime()) ? null : date;
}

export function normalizeCpfCnpj(value: string): string {
  return value.replace(/\D/g, "");
}

export function formatCpfCnpj(digits: string): string {
  if (digits.length === 11) return digits.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
  if (digits.length === 14) return digits.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, "$1.$2.$3/$4-$5");
  return digits;
}

export function isCpfCnpjLike(value: string): boolean {
  const trimmed = value.trim();
  return CPF_REGEX.test(trimmed) || CNPJ_REGEX.test(trimmed);
}

export function looksLikePhone(value: string): boolean {
  const digits = value.replace(/\D/g, "");
  return digits.length >= 8 && digits.length <= 13;
}
