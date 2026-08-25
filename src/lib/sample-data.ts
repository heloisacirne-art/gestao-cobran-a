// Dados de exemplo para desenvolver o dashboard antes de termos o Supabase
// conectado. Reaproveita o parser real do Movere sobre a amostra já validada
// em src/lib/movere/fixtures — quando o banco estiver no ar, esse módulo é
// substituído por queries reais via Prisma, mantendo a mesma forma de dados.
import { sampleReportRows } from "./movere/fixtures/sample-report-rows";
import { parseMovereRows } from "./movere/parser";

const parsed = parseMovereRows(sampleReportRows);

export interface SampleInvoice {
  id: string;
  clientName: string;
  clientCpfCnpj: string;
  creditSituation: string | null;
  titulo: string;
  parcela: string;
  vencimento: Date;
  totRec: number;
  saldoRec: number;
  vlrMora: number;
  status: string;
}

export const sampleClients = parsed.clients;

export const sampleInvoices: SampleInvoice[] = parsed.invoices.map((invoice, index) => {
  const client = parsed.clients.find((c) => c.cpfCnpj === invoice.clientCpfCnpj);
  return {
    id: `${invoice.titulo}-${invoice.parcela}-${index}`,
    clientName: client?.name ?? "Cliente desconhecido",
    clientCpfCnpj: invoice.clientCpfCnpj,
    creditSituation: client?.creditSituation ?? null,
    titulo: invoice.titulo,
    parcela: invoice.parcela,
    vencimento: invoice.vencimento,
    totRec: invoice.totRec,
    saldoRec: invoice.saldoRec,
    vlrMora: invoice.vlrMora,
    status: invoice.status,
  };
});
