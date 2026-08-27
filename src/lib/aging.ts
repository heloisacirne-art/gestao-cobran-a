export type AgingBucketId = "em_dia" | "1_30" | "31_60" | "60_mais";

// 4 faixas, alinhadas às 4 cores de status do sistema (boa/atenção/sério/crítico) —
// suficiente para o volume de carteira da empresa; granularidade maior pode ser
// adicionada depois se a base de clientes crescer muito.
export const AGING_BUCKETS: { id: AgingBucketId; label: string; color: string }[] = [
  { id: "em_dia", label: "Em dia", color: "var(--status-good)" },
  { id: "1_30", label: "1-30 dias", color: "var(--status-warning)" },
  { id: "31_60", label: "31-60 dias", color: "var(--status-serious)" },
  { id: "60_mais", label: "60+ dias", color: "var(--status-critical)" },
];

/**
 * "Hoje" como meia-noite UTC do dia civil local desta máquina — mesma
 * convenção usada pelas colunas @db.Date do Postgres/Prisma, que armazenam
 * só a data (sempre meia-noite UTC, sem fuso). Construir `today` assim (em
 * vez de `new Date()` puro) garante que ele possa ser comparado com datas
 * vindas do banco usando os getters UTC abaixo, com resultado correto tanto
 * nesta máquina (America/Sao_Paulo) quanto num servidor de produção em UTC.
 */
export function startOfToday(reference: Date = new Date()): Date {
  return new Date(Date.UTC(reference.getFullYear(), reference.getMonth(), reference.getDate()));
}

export function formatDateBR(date: Date): string {
  return `${String(date.getUTCDate()).padStart(2, "0")}/${String(date.getUTCMonth() + 1).padStart(2, "0")}/${date.getUTCFullYear()}`;
}

export function daysOverdue(vencimento: Date, today: Date = startOfToday()): number {
  const msPerDay = 1000 * 60 * 60 * 24;
  const startOfDayUTC = (d: Date) => Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
  return Math.round((startOfDayUTC(today) - startOfDayUTC(vencimento)) / msPerDay);
}

export function getAgingBucket(vencimento: Date, today: Date = startOfToday()): AgingBucketId {
  const days = daysOverdue(vencimento, today);
  if (days <= 0) return "em_dia";
  if (days <= 30) return "1_30";
  if (days <= 60) return "31_60";
  return "60_mais";
}

export interface AgingSummaryRow {
  id: AgingBucketId;
  label: string;
  color: string;
  count: number;
  total: number;
}

export function summarizeAging<T extends { vencimento: Date; totRec: number }>(
  invoices: T[],
  today: Date = startOfToday()
): AgingSummaryRow[] {
  const byBucket = new Map<AgingBucketId, { count: number; total: number }>();
  for (const bucket of AGING_BUCKETS) byBucket.set(bucket.id, { count: 0, total: 0 });

  for (const invoice of invoices) {
    const bucket = getAgingBucket(invoice.vencimento, today);
    const acc = byBucket.get(bucket)!;
    acc.count += 1;
    acc.total += invoice.totRec;
  }

  return AGING_BUCKETS.map((bucket) => ({
    id: bucket.id,
    label: bucket.label,
    color: bucket.color,
    ...byBucket.get(bucket.id)!,
  }));
}
