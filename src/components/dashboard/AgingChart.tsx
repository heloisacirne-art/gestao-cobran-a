"use client";

import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { AgingSummaryRow } from "@/lib/aging";
import { formatBRL } from "@/lib/currency";

function AgingTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: { payload: AgingSummaryRow }[];
}) {
  if (!active || !payload?.length) return null;
  const row = payload[0].payload;
  return (
    <div className="rounded-md border border-(--border-hairline) bg-(--surface-1) px-3 py-2 text-sm shadow-sm">
      <p className="font-medium text-(--text-primary)">{row.label}</p>
      <p className="tabular-nums text-(--text-secondary)">{formatBRL(row.total)}</p>
      <p className="text-xs text-(--text-muted)">
        {row.count} {row.count === 1 ? "título" : "títulos"}
      </p>
    </div>
  );
}

export function AgingChart({ data }: { data: AgingSummaryRow[] }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: 8, bottom: 8 }} barCategoryGap="20%">
        <CartesianGrid vertical={false} stroke="var(--gridline)" />
        <XAxis
          dataKey="label"
          tickLine={false}
          axisLine={{ stroke: "var(--baseline)" }}
          tick={{ fill: "var(--text-muted)", fontSize: 12 }}
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          tick={{ fill: "var(--text-muted)", fontSize: 12 }}
          tickFormatter={(v: number) => formatBRL(v)}
          width={90}
        />
        <Tooltip content={<AgingTooltip />} cursor={{ fill: "var(--gridline)" }} />
        <Bar dataKey="total" radius={[4, 4, 0, 0]} maxBarSize={64}>
          {data.map((row) => (
            <Cell key={row.id} fill={row.color} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
