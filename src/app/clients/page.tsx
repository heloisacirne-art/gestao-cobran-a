import Link from "next/link";
import { formatDateBR, startOfToday } from "@/lib/aging";
import { getInvoicePromiseStatus } from "@/lib/collections";
import { formatBRL } from "@/lib/currency";
import { formatCpfCnpj } from "@/lib/movere/format";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function ClientsPage() {
  const today = startOfToday();

  const clients = await prisma.client.findMany({
    where: { invoices: { some: { isOpen: true } } },
    include: {
      invoices: { where: { isOpen: true } },
      contacts: { orderBy: { contactDate: "desc" } },
    },
  });

  const rows = clients
    .map((client) => {
      const totalOpen = client.invoices.reduce((sum, i) => sum + Number(i.totRec), 0);

      const brokenPromises = client.invoices.filter((invoice) => {
        const status = getInvoicePromiseStatus(
          client.contacts
            .filter((c) => c.invoiceId === invoice.id)
            .map((c) => ({
              contactDate: c.contactDate,
              outcome: c.outcome,
              promisedPaymentDate: c.promisedPaymentDate,
              promisedAmount: c.promisedAmount ? Number(c.promisedAmount) : null,
            })),
          invoice.isOpen,
          today
        );
        return status.state === "broken";
      }).length;

      const lastContact = client.contacts[0] ?? null;

      return {
        id: client.id,
        name: client.name,
        cpfCnpj: client.cpfCnpj,
        creditSituation: client.creditSituation,
        invoiceCount: client.invoices.length,
        totalOpen,
        brokenPromises,
        lastContact,
      };
    })
    .sort((a, b) => b.totalOpen - a.totalOpen);

  return (
    <div className="min-h-screen bg-(--background) px-6 py-8 sm:px-10">
      <div className="mx-auto flex max-w-5xl flex-col gap-8">
        <header className="flex flex-col gap-1">
          <Link href="/" className="text-xs text-(--text-muted) hover:underline">
            ← Voltar ao dashboard
          </Link>
          <h1 className="text-2xl font-semibold text-(--text-primary)">Clientes em cobrança</h1>
          <p className="text-sm text-(--text-secondary)">
            {rows.length} cliente(s) com título em aberto · clique em um cliente para ver o histórico e registrar contatos
          </p>
        </header>

        <div className="overflow-x-auto rounded-lg border border-(--border-hairline) bg-(--surface-1)">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="border-b border-(--border-hairline) text-left text-(--text-muted)">
                <th className="px-4 py-3 font-medium">Cliente</th>
                <th className="px-4 py-3 font-medium">Situação</th>
                <th className="px-4 py-3 font-medium">Títulos</th>
                <th className="px-4 py-3 text-right font-medium">Total em aberto</th>
                <th className="px-4 py-3 font-medium">Último contato</th>
                <th className="px-4 py-3 font-medium">Alerta</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-b border-(--border-hairline) last:border-0">
                  <td className="px-4 py-3">
                    <Link href={`/clients/${row.id}`} className="font-medium text-(--text-primary) hover:underline">
                      {row.name}
                    </Link>
                    <p className="text-xs text-(--text-muted)">{formatCpfCnpj(row.cpfCnpj)}</p>
                  </td>
                  <td className="px-4 py-3">
                    {row.creditSituation ? (
                      <span
                        className="rounded-full px-2 py-0.5 text-xs font-medium"
                        style={{
                          color: "var(--status-serious)",
                          backgroundColor: "color-mix(in srgb, var(--status-serious) 15%, transparent)",
                        }}
                      >
                        {row.creditSituation}
                      </span>
                    ) : (
                      <span className="text-(--text-muted)">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 tabular-nums text-(--text-secondary)">{row.invoiceCount}</td>
                  <td className="px-4 py-3 text-right tabular-nums font-medium text-(--text-primary)">
                    {formatBRL(row.totalOpen)}
                  </td>
                  <td className="px-4 py-3 text-xs text-(--text-secondary)">
                    {row.lastContact ? formatDateBR(row.lastContact.contactDate) : "Nenhum ainda"}
                  </td>
                  <td className="px-4 py-3">
                    {row.brokenPromises > 0 ? (
                      <span
                        className="rounded-full px-2 py-0.5 text-xs font-medium"
                        style={{
                          color: "var(--status-critical)",
                          backgroundColor: "color-mix(in srgb, var(--status-critical) 15%, transparent)",
                        }}
                      >
                        {row.brokenPromises} promessa(s) quebrada(s)
                      </span>
                    ) : (
                      <span className="text-(--text-muted)">—</span>
                    )}
                  </td>
                </tr>
              ))}
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-6 text-center text-(--text-muted)">
                    Nenhum cliente com título em aberto.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
