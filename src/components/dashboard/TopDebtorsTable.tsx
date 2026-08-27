import Link from "next/link";
import { formatBRL, formatPercent } from "@/lib/currency";

export interface DebtorRow {
  clientId: string;
  clientName: string;
  creditSituation: string | null;
  invoiceCount: number;
  maxDaysOverdue: number;
  total: number;
}

export function TopDebtorsTable({ rows, totalGeral }: { rows: DebtorRow[]; totalGeral: number }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-(--border-hairline) bg-(--surface-1)">
      <table className="w-full min-w-[560px] text-sm">
        <thead>
          <tr className="border-b border-(--border-hairline) text-left text-(--text-muted)">
            <th className="px-4 py-3 font-medium">Cliente</th>
            <th className="px-4 py-3 font-medium">Situação</th>
            <th className="px-4 py-3 font-medium">Títulos</th>
            <th className="px-4 py-3 font-medium">Maior atraso</th>
            <th className="px-4 py-3 text-right font-medium">Total devido</th>
            <th className="px-4 py-3 text-right font-medium">% da carteira</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.clientId} className="border-b border-(--border-hairline) last:border-0">
              <td className="px-4 py-3 text-(--text-primary)">
                <Link href={`/clients/${row.clientId}`} className="hover:underline">
                  {row.clientName}
                </Link>
              </td>
              <td className="px-4 py-3">
                {row.creditSituation ? (
                  <span
                    className="rounded-full px-2 py-0.5 text-xs font-medium"
                    style={{ color: "var(--status-serious)", backgroundColor: "color-mix(in srgb, var(--status-serious) 15%, transparent)" }}
                  >
                    {row.creditSituation}
                  </span>
                ) : (
                  <span className="text-(--text-muted)">—</span>
                )}
              </td>
              <td className="px-4 py-3 tabular-nums text-(--text-secondary)">{row.invoiceCount}</td>
              <td className="px-4 py-3 tabular-nums text-(--text-secondary)">{row.maxDaysOverdue} dias</td>
              <td className="px-4 py-3 text-right tabular-nums font-medium text-(--text-primary)">
                {formatBRL(row.total)}
              </td>
              <td className="px-4 py-3 text-right tabular-nums text-(--text-secondary)">
                {formatPercent(totalGeral > 0 ? row.total / totalGeral : 0)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
