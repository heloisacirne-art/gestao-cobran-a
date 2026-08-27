"use client";

import Link from "next/link";
import { useState } from "react";
import { formatBRL } from "@/lib/currency";

interface ImportBatchSummary {
  id: string;
  importedAt: string;
  fileName: string;
  rowCount: number;
  clientsUpserted: number;
  invoicesUpserted: number;
  invoicesClosed: number;
  totalOpenBalance: string | number | null;
}

interface ImportResponse {
  batch: ImportBatchSummary;
  issues: string[];
}

export default function ImportPage() {
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [result, setResult] = useState<ImportResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return;

    setStatus("loading");
    setErrorMessage(null);
    setResult(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/import", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) {
        setErrorMessage(data.error ?? "Falha ao importar o arquivo.");
        setStatus("error");
        return;
      }
      setResult(data as ImportResponse);
      setStatus("done");
    } catch {
      setErrorMessage("Não foi possível conectar ao servidor.");
      setStatus("error");
    }
  }

  return (
    <div className="min-h-screen bg-(--background) px-6 py-8 sm:px-10">
      <div className="mx-auto flex max-w-3xl flex-col gap-8">
        <header className="flex flex-col gap-1">
          <Link href="/" className="text-xs text-(--text-muted) hover:underline">
            ← Voltar ao dashboard
          </Link>
          <h1 className="text-2xl font-semibold text-(--text-primary)">Importar relatório Movere</h1>
          <p className="text-sm text-(--text-secondary)">
            Envie o arquivo .xlsx do &quot;Relatório de Títulos e Cheques a Receber&quot; exportado do Movere.
          </p>
        </header>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-4 rounded-lg border border-(--border-hairline) bg-(--surface-1) p-5"
        >
          <label className="flex flex-col gap-2 text-sm text-(--text-secondary)">
            Arquivo (.xlsx ou .xls)
            <input
              type="file"
              accept=".xlsx,.xls"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="rounded-md border border-(--border-hairline) bg-(--background) p-2 text-sm text-(--text-primary)"
            />
          </label>
          <button
            type="submit"
            disabled={!file || status === "loading"}
            className="self-start rounded-md bg-(--text-primary) px-4 py-2 text-sm font-medium text-(--background) disabled:opacity-50"
          >
            {status === "loading" ? "Importando..." : "Importar"}
          </button>
        </form>

        {status === "error" && errorMessage ? (
          <div
            className="rounded-md border px-4 py-3 text-sm"
            style={{ borderColor: "var(--status-critical)", color: "var(--status-critical)" }}
          >
            {errorMessage}
          </div>
        ) : null}

        {status === "done" && result ? (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <SummaryStat label="Linhas lidas" value={result.batch.rowCount} />
              <SummaryStat label="Clientes" value={result.batch.clientsUpserted} />
              <SummaryStat label="Títulos importados" value={result.batch.invoicesUpserted} />
              <SummaryStat label="Títulos baixados" value={result.batch.invoicesClosed} />
            </div>
            <div className="rounded-lg border border-(--border-hairline) bg-(--surface-1) p-5">
              <p className="text-sm text-(--text-secondary)">Saldo total em aberto após esta importação</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums text-(--text-primary)">
                {formatBRL(Number(result.batch.totalOpenBalance ?? 0))}
              </p>
            </div>

            {result.issues.length > 0 ? (
              <div className="rounded-lg border border-(--border-hairline) bg-(--surface-1) p-5">
                <h2 className="text-sm font-medium text-(--text-primary)">
                  {result.issues.length} linha(s) não reconhecida(s)
                </h2>
                <ul className="mt-2 flex flex-col gap-1 text-xs text-(--text-muted)">
                  {result.issues.map((issue, i) => (
                    <li key={i}>{issue}</li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="text-xs text-(--text-muted)">Nenhuma linha ficou sem reconhecer.</p>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}

function SummaryStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-(--border-hairline) bg-(--surface-1) p-4">
      <p className="text-xs text-(--text-secondary)">{label}</p>
      <p className="mt-1 text-xl font-semibold tabular-nums text-(--text-primary)">{value}</p>
    </div>
  );
}
