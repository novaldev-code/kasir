"use client";

import dynamic from "next/dynamic";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const SalesChart = dynamic(
  () => import("@/components/dashboard/sales-chart").then((module) => module.SalesChart),
  {
    ssr: false,
    loading: () => (
      <Card>
        <CardHeader>
          <CardTitle>Tren penjualan 7 hari</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="skeleton-block h-[320px] w-full" />
        </CardContent>
      </Card>
    ),
  },
);

export function SalesChartPanel({ data }: { data: Array<{ date: string; total: number }> }) {
  return <SalesChart data={data} />;
}
