import Link from "next/link";
import { notFound } from "next/navigation";
import { ContactForm } from "@/components/collections/ContactForm";
import { PromiseStatusBadge } from "@/components/collections/PromiseStatusBadge";
import { CONTACT_OUTCOME_LABELS, CONTACT_TYPE_LABELS, getInvoicePromiseStatus } from "@/lib/collections";
import { daysOverdue, formatDateBR, startOfToday } from "@/lib/aging";
import { formatBRL } from "@/lib/currency";
import { formatCpfCnpj } from "@/lib/movere/format";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function ClientDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const client = await prisma.client.findUnique({
    where: { id },
    include: {
      invoices: { orderBy: { vencimento: "asc" } },
      contacts: { orderBy: { contactDate: "desc" }, include: { invoice: true } },
    },
  });

  if (!client) notFound();

  const today = startOfToday();

  const contactsByInvoiceId = new Map<string, typeof client.contacts>();
  for (const contact of client.contacts) {
    if (!contact.invoiceId) continue;
    const list = contactsByInvoiceId.get(contact.invoiceId) ?? [];
    list.push(contact);
    contactsByInvoiceId.set(contact.invoiceId, list);
  }

  const openInvoices = client.invoices.filter((i) => i.isOpen);
  const totalOpen = openInvoices.reduce((sum, i) => sum + Number(i.totRec), 0);

  return (
    <div className="min-h-screen bg-(--background) px-6 py-8 sm:px-10">
      <div className="mx-auto flex max-w-4xl flex-col gap-8">
        <header className="flex flex-col gap-1">
          <Link href="/clients" className="text-xs text-(--text-muted) hover:underline">
            ← Voltar aos clientes
          </Link>
          <h1 className="text-2xl font-semibold text-(--text-primary)">{client.name}</h1>
          <p className="text-sm text-(--text-secondary)">
            {formatCpfCnpj(client.cpfCnpj)}
            {client.phone ? ` · ${client.phone}` : ""}
          </p>
          {client.creditSituation ? (
            <span
              className="mt-1 w-fit rounded-full px-2 py-0.5 text-xs font-medium"
              style={{
                color: "var(--status-serious)",
                backgroundColor: "color-mix(in srgb, var(--status-serious) 15%, transparent)",
              }}
            >
              {client.creditSituation}
            </span>
          ) : null}
        </header>

        <section className="rounded-lg border border-(--border-hairline) bg-(--surface-1) p-5">
          <p className="text-sm text-(--text-secondary)">Total em aberto</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-(--text-primary)">{formatBRL(totalOpen)}</p>
          <p className="mt-1 text-xs text-(--text-muted)">{openInvoices.length} título(s) em aberto</p>
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-medium text-(--text-primary)">Títulos em aberto</h2>
          <div className="overflow-x-auto rounded-lg border border-(--border-hairline) bg-(--surface-1)">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="border-b border-(--border-hairline) text-left text-(--text-muted)">
                  <th className="px-4 py-3 font-medium">Título/Parcela</th>
                  <th className="px-4 py-3 font-medium">Vencimento</th>
                  <th className="px-4 py-3 font-medium">Atraso</th>
                  <th className="px-4 py-3 text-right font-medium">Valor</th>
                  <th className="px-4 py-3 font-medium">Situação da cobrança</th>
                </tr>
              </thead>
              <tbody>
                {openInvoices.map((invoice) => {
                  const status = getInvoicePromiseStatus(
                    (contactsByInvoiceId.get(invoice.id) ?? []).map((c) => ({
                      contactDate: c.contactDate,
                      outcome: c.outcome,
                      promisedPaymentDate: c.promisedPaymentDate,
                      promisedAmount: c.promisedAmount ? Number(c.promisedAmount) : null,
                    })),
                    invoice.isOpen,
                    today
                  );
                  const overdue = daysOverdue(invoice.vencimento, today);
                  return (
                    <tr key={invoice.id} className="border-b border-(--border-hairline) last:border-0">
                      <td className="px-4 py-3 text-(--text-primary)">
                        {invoice.titulo}/{invoice.parcela}
                      </td>
                      <td className="px-4 py-3 tabular-nums text-(--text-secondary)">{formatDateBR(invoice.vencimento)}</td>
                      <td className="px-4 py-3 tabular-nums text-(--text-secondary)">
                        {overdue > 0 ? `${overdue} dias` : "em dia"}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums font-medium text-(--text-primary)">
                        {formatBRL(Number(invoice.totRec))}
                      </td>
                      <td className="px-4 py-3">
                        <PromiseStatusBadge status={status} />
                      </td>
                    </tr>
                  );
                })}
                {openInvoices.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-6 text-center text-(--text-muted)">
                      Nenhum título em aberto para este cliente.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </section>

        <ContactForm
          clientId={client.id}
          openInvoices={openInvoices.map((i) => ({
            id: i.id,
            titulo: i.titulo,
            parcela: i.parcela,
            totRec: Number(i.totRec),
          }))}
        />

        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-medium text-(--text-primary)">Histórico de contatos</h2>
          {client.contacts.length === 0 ? (
            <p className="text-sm text-(--text-muted)">Nenhum contato registrado ainda.</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {client.contacts.map((contact) => (
                <li key={contact.id} className="rounded-lg border border-(--border-hairline) bg-(--surface-1) p-4 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-medium text-(--text-primary)">
                      {formatDateBR(contact.contactDate)} · {CONTACT_TYPE_LABELS[contact.contactType]}
                    </span>
                    <span className="text-xs text-(--text-muted)">
                      {contact.invoice ? `Título ${contact.invoice.titulo}/${contact.invoice.parcela}` : "Geral"}
                    </span>
                  </div>
                  <p className="mt-1 text-(--text-secondary)">{CONTACT_OUTCOME_LABELS[contact.outcome]}</p>
                  {contact.promisedPaymentDate ? (
                    <p className="mt-1 text-xs text-(--text-muted)">
                      Prometeu pagar em {formatDateBR(contact.promisedPaymentDate)}
                      {contact.promisedAmount ? ` — ${formatBRL(Number(contact.promisedAmount))}` : ""}
                    </p>
                  ) : null}
                  {contact.notes ? <p className="mt-2 text-(--text-secondary)">{contact.notes}</p> : null}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
