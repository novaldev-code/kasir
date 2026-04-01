"use client";

import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { useTheme } from "@/components/shared/theme-provider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/format";

export function SalesChart({ data }: { data: Array<{ date: string; total: number }> }) {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  return (
    <Card>
      <CardHeader>
        <CardTitle>Tren penjualan 7 hari</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[320px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ left: 12, right: 12, top: 12, bottom: 0 }}>
              <defs>
                <linearGradient id="salesLine" x1="0" x2="1" y1="0" y2="0">
                  <stop offset="0%" stopColor="#3B82F6" />
                  <stop offset="100%" stopColor="#10B981" />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={isDark ? "rgba(148,163,184,0.14)" : "rgba(148,163,184,0.22)"} />
              <XAxis dataKey="date" tickLine={false} axisLine={false} stroke={isDark ? "rgba(148,163,184,0.7)" : "rgba(71,85,105,0.7)"} />
              <YAxis
                tickFormatter={(value) => `${Math.round(Number(value) / 1000)}k`}
                tickLine={false}
                axisLine={false}
                width={52}
                stroke={isDark ? "rgba(148,163,184,0.7)" : "rgba(71,85,105,0.7)"}
              />
              <Tooltip
                formatter={(value) => formatCurrency(Number(value))}
                labelFormatter={(label) => `Tanggal ${label}`}
                contentStyle={{
                  borderRadius: 20,
                  borderColor: isDark ? "rgba(59,130,246,0.25)" : "rgba(59,130,246,0.18)",
                  background: isDark ? "rgba(15, 23, 42, 0.94)" : "rgba(255, 255, 255, 0.98)",
                  color: isDark ? "#e2e8f0" : "#0f172a",
                  boxShadow: isDark ? "0 0 24px rgba(59,130,246,0.14)" : "0 14px 34px rgba(15,23,42,0.14)",
                }}
              />
              <Line
                dataKey="total"
                stroke="url(#salesLine)"
                strokeWidth={4}
                dot={{ fill: "#3B82F6", stroke: isDark ? "rgba(255,255,255,0.2)" : "rgba(15,23,42,0.12)", strokeWidth: 1 }}
                activeDot={{ r: 7, fill: "#10B981" }}
                type="monotone"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
