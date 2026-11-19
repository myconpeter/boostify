"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { formatUsd } from "@/lib/money";

export type Point = { label: string; value: number };

/**
 * Portfolio value over time. Colour comes from the active project accent
 * so the chart reskins with the rest of the page.
 */
export function PortfolioChart({ data }: { data: Point[] }) {
  return (
    <div className="h-[220px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{ top: 8, right: 8, bottom: 0, left: 0 }}
        >
          <defs>
            <linearGradient id="pv" x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="0%"
                stopColor="var(--accent-project)"
                stopOpacity={0.35}
              />
              <stop
                offset="100%"
                stopColor="var(--accent-project)"
                stopOpacity={0}
              />
            </linearGradient>
          </defs>

          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke="var(--hairline)"
          />
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
            minTickGap={24}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            width={56}
            tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
            tickFormatter={(v: number) => formatUsd(v, { compact: true })}
          />
          <Tooltip
            cursor={{ stroke: "var(--hairline)" }}
            contentStyle={{
              borderRadius: 12,
              border: "1px solid var(--hairline)",
              background: "var(--surface-raised)",
              fontSize: 12,
            }}
            formatter={(value) => [formatUsd(Number(value)), "Value"]}
          />
          <Area
            type="monotone"
            dataKey="value"
            stroke="var(--accent-project)"
            strokeWidth={2}
            fill="url(#pv)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
