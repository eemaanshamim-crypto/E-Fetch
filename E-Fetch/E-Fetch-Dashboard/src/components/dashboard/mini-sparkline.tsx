"use client";

import { Area, AreaChart, ResponsiveContainer } from "recharts";

const PASTEL_STROKE: Record<string, string> = {
  pink: "#ffaaa5",
  cyan: "#a8e6cf",
  lavender: "#dcbade",
  yellow: "#ffd3b6",
};

export function MiniSparkline({
  data,
  accent,
}: {
  data: number[];
  accent: keyof typeof PASTEL_STROKE;
}) {
  const series = data.map((v, i) => ({ i, v }));
  const color = PASTEL_STROKE[accent] ?? PASTEL_STROKE.lavender;
  const id = `spark-${accent}`;

  return (
    <div className="h-10 w-full min-w-[72px]">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={series} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.45} />
              <stop offset="100%" stopColor={color} stopOpacity={0.05} />
            </linearGradient>
          </defs>
          <Area
            type="monotone"
            dataKey="v"
            stroke={color}
            strokeWidth={1.5}
            fill={`url(#${id})`}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
