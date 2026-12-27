"use client";

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { formatETB } from "@/lib/utils";

const config: ChartConfig = {
  bet: { label: "Total bet" },
  win: { label: "Total win" },
  ggr: { label: "GGR" },
  profit: { label: "Your profit" },
};

export function ProfitChart({ totalBet, totalWin, ggr, providerShare, profit }: { totalBet: number; totalWin: number; ggr: number; providerShare: number; profit: number }) {
  const data = [
    { name: "Bet", bet: totalBet, win: 0, ggr: 0, profit: 0 },
    { name: "Win", bet: 0, win: totalWin, ggr: 0, profit: 0 },
    { name: "GGR", bet: 0, win: 0, ggr, profit: 0 },
    { name: "Profit", bet: 0, win: 0, ggr: 0, profit },
    { name: "Provider", bet: 0, win: 0, ggr: providerShare, profit: 0 },
  ];
  return (
    <ChartContainer config={config} className="aspect-[16/6] w-full">
      <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="name" tickLine={false} axisLine={false} />
        <YAxis tickLine={false} axisLine={false} width={64} tickFormatter={(v: number) => formatETB(v, { decimals: 0 })} />
        <ChartTooltip content={<ChartTooltipContent formatter={(v) => formatETB(v)} />} />
        <Bar dataKey="bet" fill="var(--color-bet)" radius={[6, 6, 0, 0]} />
        <Bar dataKey="win" fill="var(--color-win)" radius={[6, 6, 0, 0]} />
        <Bar dataKey="ggr" fill="var(--color-ggr)" radius={[6, 6, 0, 0]} />
        <Bar dataKey="profit" fill="var(--color-profit)" radius={[6, 6, 0, 0]} />
      </BarChart>
    </ChartContainer>
  );
}
