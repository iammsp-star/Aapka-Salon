"use client";

import dynamic from "next/dynamic";
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from "recharts";

const Chart = dynamic(() => Promise.resolve(WeeklyBar), { ssr: false });

export interface DayDatum {
  label: string;
  value: number;
  peak?: boolean;
}

function WeeklyBar({ data }: { data: DayDatum[] }) {
  return (
    <ResponsiveContainer width="100%" height={160}>
      <BarChart data={data} margin={{ top: 8, right: 4, left: 4, bottom: 0 }}>
        <XAxis
          dataKey="label"
          tickLine={false}
          axisLine={false}
          tick={{ fontSize: 11, fill: "#64748b", fontWeight: 700 }}
        />
        <Tooltip
          cursor={{ fill: "rgba(244,63,94,0.06)" }}
          formatter={(v: number) => [`₹${v.toLocaleString("en-IN")}`, "Kamai"]}
          contentStyle={{
            borderRadius: 12,
            border: "1px solid #e2e8f0",
            fontSize: 12,
            boxShadow: "0 4px 12px rgba(15,23,42,0.08)",
          }}
        />
        <Bar dataKey="value" radius={[8, 8, 0, 0]} maxBarSize={38}>
          {data.map((d, i) => (
            <Cell key={i} fill={d.peak ? "#e11d48" : "#fda4af"} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export default Chart;
export { WeeklyBar };