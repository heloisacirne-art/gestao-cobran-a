"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { ContactOutcome, ContactType } from "@prisma/client";
import { CONTACT_OUTCOME_LABELS, CONTACT_TYPE_LABELS } from "@/lib/collections";
import { formatBRL } from "@/lib/currency";

const CONTACT_TYPES = Object.keys(CONTACT_TYPE_LABELS) as ContactType[];
const CONTACT_OUTCOMES = Object.keys(CONTACT_OUTCOME_LABELS) as ContactOutcome[];

function todayInputValue(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function ContactForm({
  clientId,
  openInvoices,
}: {
  clientId: string;
  openInvoices: { id: string; titulo: string; parcela: string; totRec: number }[];
}) {
  const router = useRouter();
  const [contactDate, setContactDate] = useState(todayInputValue());
  const [contactType, setContactType] = useState<ContactType>("PHONE");
  const [outcome, setOutcome] = useState<ContactOutcome>("NO_ANSWER");
  const [invoiceId, setInvoiceId] = useState("");
  const [promisedPaymentDate, setPromisedPaymentDate] = useState("");
  const [promisedAmount, setPromisedAmount] = useState("");
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isPromise = outcome === "PROMISED_PAYMENT";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setErrorMessage(null);

    try {
      const res = await fetch(`/api/clients/${clientId}/contacts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contactDate,
          contactType,
          outcome,
          invoiceId: invoiceId || null,
          promisedPaymentDate: isPromise && promisedPaymentDate ? promisedPaymentDate : null,
          promisedAmount: isPromise && promisedAmount ? Number(promisedAmount) : null,
          notes: notes || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMessage(data.error ?? "Falha ao registrar o contato.");
        setStatus("error");
        return;
      }

      setContactDate(todayInputValue());
      setContactType("PHONE");
      setOutcome("NO_ANSWER");
      setInvoiceId("");
      setPromisedPaymentDate("");
      setPromisedAmount("");
      setNotes("");
      setStatus("idle");
      router.refresh();
    } catch {
      setErrorMessage("Não foi possível conectar ao servidor.");
      setStatus("error");
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-4 rounded-lg border border-(--border-hairline) bg-(--surface-1) p-5"
    >
      <h2 className="text-sm font-medium text-(--text-primary)">Registrar contato</h2>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm text-(--text-secondary)">
          Data do contato
          <input
            type="date"
            required
            value={contactDate}
            onChange={(e) => setContactDate(e.target.value)}
            className="rounded-md border border-(--border-hairline) bg-(--background) p-2 text-sm text-(--text-primary)"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm text-(--text-secondary)">
          Tipo de contato
          <select
            value={contactType}
            onChange={(e) => setContactType(e.target.value as ContactType)}
            className="rounded-md border border-(--border-hairline) bg-(--background) p-2 text-sm text-(--text-primary)"
          >
            {CONTACT_TYPES.map((type) => (
              <option key={type} value={type}>
                {CONTACT_TYPE_LABELS[type]}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-sm text-(--text-secondary)">
          Resultado
          <select
            value={outcome}
            onChange={(e) => setOutcome(e.target.value as ContactOutcome)}
            className="rounded-md border border-(--border-hairline) bg-(--background) p-2 text-sm text-(--text-primary)"
          >
            {CONTACT_OUTCOMES.map((o) => (
              <option key={o} value={o}>
                {CONTACT_OUTCOME_LABELS[o]}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-sm text-(--text-secondary)">
          Título relacionado
          <select
            value={invoiceId}
            onChange={(e) => setInvoiceId(e.target.value)}
            className="rounded-md border border-(--border-hairline) bg-(--background) p-2 text-sm text-(--text-primary)"
          >
            <option value="">Geral (todos os títulos)</option>
            {openInvoices.map((inv) => (
              <option key={inv.id} value={inv.id}>
                {inv.titulo}/{inv.parcela} — {formatBRL(inv.totRec)}
              </option>
            ))}
          </select>
        </label>

        {isPromise ? (
          <>
            <label className="flex flex-col gap-1 text-sm text-(--text-secondary)">
              Data prometida de pagamento
              <input
                type="date"
                required={isPromise}
                value={promisedPaymentDate}
                onChange={(e) => setPromisedPaymentDate(e.target.value)}
                className="rounded-md border border-(--border-hairline) bg-(--background) p-2 text-sm text-(--text-primary)"
              />
            </label>

            <label className="flex flex-col gap-1 text-sm text-(--text-secondary)">
              Valor prometido (opcional)
              <input
                type="number"
                min="0"
                step="0.01"
                value={promisedAmount}
                onChange={(e) => setPromisedAmount(e.target.value)}
                className="rounded-md border border-(--border-hairline) bg-(--background) p-2 text-sm text-(--text-primary)"
              />
            </label>
          </>
        ) : null}
      </div>

      <label className="flex flex-col gap-1 text-sm text-(--text-secondary)">
        Observações
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={2}
          className="rounded-md border border-(--border-hairline) bg-(--background) p-2 text-sm text-(--text-primary)"
        />
      </label>

      {status === "error" && errorMessage ? (
        <p className="text-sm" style={{ color: "var(--status-critical)" }}>
          {errorMessage}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={status === "loading"}
        className="self-start rounded-md bg-(--text-primary) px-4 py-2 text-sm font-medium text-(--background) disabled:opacity-50"
      >
        {status === "loading" ? "Salvando..." : "Salvar contato"}
      </button>
    </form>
  );
}
