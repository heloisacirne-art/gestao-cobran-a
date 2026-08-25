interface KpiCardProps {
  label: string;
  value: string;
  hint?: string;
  tone?: "neutral" | "critical";
}

export function KpiCard({ label, value, hint, tone = "neutral" }: KpiCardProps) {
  return (
    <div className="rounded-lg border border-(--border-hairline) bg-(--surface-1) p-5">
      <p className="text-sm text-(--text-secondary)">{label}</p>
      <p
        className="mt-2 text-2xl font-semibold tabular-nums"
        style={{ color: tone === "critical" ? "var(--status-critical)" : "var(--text-primary)" }}
      >
        {value}
      </p>
      {hint ? <p className="mt-1 text-xs text-(--text-muted)">{hint}</p> : null}
    </div>
  );
}
