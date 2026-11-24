import { useEffect, useState } from "react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { peso } from "@/lib/format";

const COLORS = ["#174C38", "#4F8A6B", "#C08A2E", "#5C7E9B", "#8E3B31"];

/**
 * Recharts needs a measured container, so the chart only renders after mount.
 * The server and first client render share the same placeholder.
 */
export default function TrendChart({ data = [], series = [], height = 280, xKey = "label", showLegend = false }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return <div className="w-full animate-pulse rounded-xl bg-secondary/60" style={{ height }} aria-hidden="true" />;
  }

  return (
    <div className="w-full" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: -10 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E4E9E1" vertical={false} />
          <XAxis dataKey={xKey} tick={{ fontSize: 11, fill: "#6B7A70" }} axisLine={false} tickLine={false} />
          <YAxis
            tick={{ fontSize: 11, fill: "#6B7A70" }}
            axisLine={false}
            tickLine={false}
            width={58}
            tickFormatter={(value) => `₱${value}`}
          />
          <Tooltip
            formatter={(value) => peso(value)}
            contentStyle={{ borderRadius: 12, border: "1px solid #E4E9E1", fontSize: 12 }}
          />
          {showLegend && <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />}
          {series.map((item, index) => (
            <Line
              key={item.key}
              type="monotone"
              dataKey={item.key}
              name={item.label}
              stroke={item.color || COLORS[index % COLORS.length]}
              strokeWidth={2.2}
              dot={{ r: 2.5 }}
              activeDot={{ r: 4 }}
              connectNulls
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}