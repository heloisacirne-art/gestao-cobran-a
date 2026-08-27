import Link from "next/link";
import { AgingChart } from "@/components/dashboard/AgingChart";
import { KpiCard } from "@/components/dashboard/KpiCard";
import { TopDebtorsTable, type DebtorRow } from "@/components/dashboard/TopDebtorsTable";
import { daysOverdue, startOfToday, summarizeAging } from "@/lib/aging";
import { formatBRL, formatPercent } from "@/lib/currency";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const today = startOfToday();
  const openInvoices = await prisma.invoice.findMany({
    where: { isOpen: true },
    include: { client: true },
  });

  const invoices = openInvoices.map((invoice) => ({
    clientId: invoice.client.id,
    clientName: invoice.client.name,
    clientCpfCnpj: invoice.client.cpfCnpj,
    creditSituation: invoice.client.creditSituation,
    vencimento: invoice.vencimento,
    totRec: Number(invoice.totRec),
  }));

  const totalGeral = invoices.reduce((sum, i) => sum + i.totRec, 0);
  const totalTitulos = invoices.length;
  const totalClientes = new Set(invoices.map((i) => i.clientCpfCnpj)).size;
  const agingSummary = summarizeAging(invoices, today);
  const totalEmAtraso = agingSummary
    .filter((b) => b.id !== "em_dia")
    .reduce((sum, b) => sum + b.total, 0);
  const maiorAtraso = Math.max(0, ...invoices.map((i) => daysOverdue(i.vencimento, today)));

  const debtorsByClient = new Map<string, DebtorRow>();
  for (const invoice of invoices) {
    const existing = debtorsByClient.get(invoice.clientId);
    const overdue = daysOverdue(invoice.vencimento, today);
    if (existing) {
      existing.invoiceCount += 1;
      existing.total += invoice.totRec;
      existing.maxDaysOverdue = Math.max(existing.maxDaysOverdue, overdue);
    } else {
      debtorsByClient.set(invoice.clientId, {
        clientId: invoice.clientId,
        clientName: invoice.clientName,
        creditSituation: invoice.creditSituation,
        invoiceCount: 1,
        maxDaysOverdue: overdue,
        total: invoice.totRec,
      });
    }
  }
  const topDebtors = Array.from(debtorsByClient.values()).sort((a, b) => b.total - a.total);
  const maiorDevedor = topDebtors[0];

  return (
    <div className="min-h-screen bg-(--background) px-6 py-8 sm:px-10">
      <div className="mx-auto flex max-w-6xl flex-col gap-8">
        <header className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-(--text-primary)">Gestão de Cobrança</h1>
            <p className="text-sm text-(--text-secondary)">Cirne Pneus Comércio e Serviços — visão geral da inadimplência</p>
          </div>
          <div className="flex gap-2 self-start">
            <Link
              href="/clients"
              className="rounded-md border border-(--border-hairline) bg-(--surface-1) px-3 py-2 text-xs font-medium text-(--text-primary) hover:bg-(--background)"
            >
              Clientes em cobrança
            </Link>
            <Link
              href="/import"
              className="rounded-md border border-(--border-hairline) bg-(--surface-1) px-3 py-2 text-xs font-medium text-(--text-primary) hover:bg-(--background)"
            >
              Importar relatório Movere
            </Link>
          </div>
        </header>

        {totalTitulos === 0 && (
          <div className="rounded-md border border-(--border-hairline) bg-(--surface-1) px-4 py-2 text-xs text-(--text-muted)">
            Nenhum título importado ainda.{" "}
            <Link href="/import" className="underline">
              Importe um relatório do Movere
            </Link>{" "}
            para começar.
          </div>
        )}

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <KpiCard label="Total em aberto" value={formatBRL(totalGeral)} hint={`${totalTitulos} títulos · ${totalClientes} clientes`} />
          <KpiCard
            label="Total em atraso"
            value={formatBRL(totalEmAtraso)}
            hint={formatPercent(totalGeral > 0 ? totalEmAtraso / totalGeral : 0) + " da carteira"}
            tone={totalEmAtraso > 0 ? "critical" : "neutral"}
          />
          <KpiCard
            label="Maior devedor"
            value={maiorDevedor ? maiorDevedor.clientName : "—"}
            hint={maiorDevedor ? `${formatBRL(maiorDevedor.total)} (${formatPercent(maiorDevedor.total / totalGeral)} da carteira)` : undefined}
          />
          <KpiCard label="Maior atraso" value={`${maiorAtraso} dias`} hint="título mais antigo em aberto" />
        </section>

        <section className="rounded-lg border border-(--border-hairline) bg-(--surface-1) p-5">
          <h2 className="mb-4 text-sm font-medium text-(--text-primary)">Saldo por faixa de atraso</h2>
          <AgingChart data={agingSummary} />
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-medium text-(--text-primary)">Maiores devedores</h2>
          <TopDebtorsTable rows={topDebtors} totalGeral={totalGeral} />
        </section>
      </div>
    </div>
  );
}
