import type { ReactNode } from "react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function StatCard({
  title,
  value,
  icon,
  hint,
}: {
  title: string;
  value: string;
  icon: ReactNode;
  hint: string;
}) {
  return (
    <Card className="overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-[11px] font-semibold uppercase tracking-[0.24em] text-muted-foreground">
          {title}
        </CardTitle>
        <div className="rounded-2xl border border-primary/20 bg-primary/12 p-3 text-primary shadow-[0_0_24px_rgba(59,130,246,0.18)]">
          {icon}
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-black tracking-tight text-foreground text-glow">{value}</div>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">{hint}</p>
      </CardContent>
    </Card>
  );
}

