import type { PromiseStatus } from "@/lib/collections";
import { formatDateBR } from "@/lib/aging";
import { formatBRL } from "@/lib/currency";

export function PromiseStatusBadge({ status }: { status: PromiseStatus }) {
  if (status.state === "none") {
    return <span className="text-(--text-muted)">—</span>;
  }

  const tone = status.state === "broken" ? "var(--status-critical)" : "var(--status-warning)";
  const label =
    status.state === "broken"
      ? `Promessa quebrada — ${formatDateBR(status.promisedPaymentDate)} (${status.daysOverdue}d)`
      : `Prometeu p/ ${formatDateBR(status.promisedPaymentDate)} (em ${status.daysUntil}d)`;

  return (
    <span
      className="rounded-full px-2 py-0.5 text-xs font-medium"
      style={{ color: tone, backgroundColor: `color-mix(in srgb, ${tone} 15%, transparent)` }}
      title={status.promisedAmount ? `Valor prometido: ${formatBRL(status.promisedAmount)}` : undefined}
    >
      {label}
    </span>
  );
}
