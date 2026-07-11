"use client";

import {
  ResponsiveContainer,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Bar,
} from "recharts";

export type CategoryDatum = { category: string; count: number };

export default function CategoryBarChart({
  data,
  height = 240,
}: {
  data: CategoryDatum[];
  height?: number;
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e1d8" vertical={false} />
        <XAxis
          dataKey="category"
          tick={{ fontSize: 12, fill: "#697586", fontFamily: "var(--font-inter), sans-serif" }}
          axisLine={{ stroke: "#d7dde3" }}
          tickLine={false}
        />
        <YAxis
          allowDecimals={false}
          tick={{ fontSize: 12, fill: "#697586", fontFamily: "var(--font-inter), sans-serif" }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          cursor={{ fill: "rgba(30,58,95,0.06)" }}
          contentStyle={{
            border: "1px solid #e5e1d8",
            borderRadius: 8,
            fontFamily: "var(--font-inter), sans-serif",
            fontSize: 13,
          }}
        />
        <Bar dataKey="count" fill="#1e3a5f" radius={[6, 6, 0, 0]} maxBarSize={56} />
      </BarChart>
    </ResponsiveContainer>
  );
}
