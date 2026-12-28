"use client";
import {
  Bar,
  BarChart,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
  ReferenceLine,
} from "recharts";

type BarRow = {
  label: string;
  configuration: string;
  detail: string;
  baseline: boolean;
  dismissal: boolean;
  synthetic: boolean;
  result: string;
  value: number | null;
  fill: string;
};
export function Performance({
  rows,
  unit,
  stage,
  reference,
}: {
  rows: BarRow[];
  unit: string;
  stage: string;
  reference?: number | null;
}) {
  return (
    <div
      className="my-4 h-64 min-w-0"
      role="group"
      aria-label={
        unit +
        (reference === undefined
          ? " by run. Use arrow keys or open the data table."
          : " by configuration. Use arrow keys or read the table below.")
      }
    >
      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
        <BarChart
          data={rows}
          margin={{ top: 24, right: 8, left: 0, bottom: 12 }}
        >
          <CartesianGrid vertical={false} stroke="var(--color-border)" />
          <XAxis
            dataKey="label"
            tickLine={false}
            fontSize={12}
            stroke="var(--color-muted-foreground)"
            minTickGap={3}
          />
          <YAxis
            // Negative labels sit below their bars, just above the run numbers.
            padding={{
              bottom: rows.some((row) => row.value !== null && row.value < 0)
                ? 22
                : 0,
            }}
            width={42}
            fontSize={12}
            stroke="var(--color-muted-foreground)"
            tickLine={false}
            axisLine={false}
          />
          <ReferenceLine y={0} stroke="var(--color-muted-foreground)" />
          {reference != null && (
            <ReferenceLine
              y={reference}
              ifOverflow="extendDomain"
              stroke="var(--color-paper)"
              strokeDasharray="6 4"
              zIndex={500}
            />
          )}
          <Tooltip
            isAnimationActive={false}
            cursor={{ fill: "var(--color-muted)" }}
            content={({ active, activeIndex }) => {
              const row = rows[Number(activeIndex)];
              if (!active || !row) return null;
              return (
                <div className="w-48 space-y-1 whitespace-normal rounded-lg border bg-background p-3 shadow-lg sm:w-60">
                  <strong className="block">{row.configuration}</strong>
                  <p className="text-xs text-muted-foreground">{row.detail}</p>
                  <div className="flex items-center justify-between gap-2 border-t pt-2">
                    <span className="text-xs">
                      {stage} · {unit}
                    </span>
                    <strong className="text-lg">{row.result}</strong>
                  </div>
                  {row.baseline && (
                    <p className="text-xs text-series-3">Baseline</p>
                  )}
                  {row.dismissal && (
                    <p className="text-xs text-warning">
                      Post-dismissal · excluded from comparisons
                    </p>
                  )}
                  {row.synthetic && (
                    <p className="text-xs text-warning">
                      Synthetic demo — illustrative data
                    </p>
                  )}
                </div>
              );
            }}
          />
          <Bar
            dataKey="value"
            name={unit}
            maxBarSize={78}
            radius={0}
            isAnimationActive={false}
          >
            <LabelList
              dataKey={(entry: BarRow) =>
                entry.value === null ? null : entry.result
              }
              position="top"
              className="hidden md:block"
              fill="var(--color-foreground)"
              fontSize={15}
              fontWeight={700}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
