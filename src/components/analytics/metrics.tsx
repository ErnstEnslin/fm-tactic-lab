import { statuses } from "@/lib/domain/metrics";
import { Badge } from "@/components/ui/badge";
import { History, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/utils";

type StatVariant = "actual" | "expected" | "neutral";

type StatCardProps = {
  label: string;
  value: number | string | null;
  caption: string;
  variant?: StatVariant;
};

const variantClasses: Record<StatVariant, string> = {
  actual: "text-actual",
  expected: "text-expected",
  neutral: "text-foreground",
};

/** Displays the normalised run status. The workbook's original label can differ. */
export function StatusBadge({ status }: { status: keyof typeof statuses }) {
  return (
    <Badge
      className={
        status === "sacked"
          ? "text-warning"
          : status === "completed"
            ? "text-positive"
            : ""
      }
    >
      {status === "sacked" && <TriangleAlert size={14} />}
      {statuses[status]}
    </Badge>
  );
}

/** Identifies the dataset independently of whether the project is published. */
export function ProvenanceBadge({
  source,
}: {
  source: "historical" | "synthetic";
}) {
  return source === "historical" ? (
    <Badge>
      <History size={14} />
      Historical
    </Badge>
  ) : (
    <Badge className="text-warning">
      <TriangleAlert size={14} />
      Synthetic
    </Badge>
  );
}

/** Only null means missing. Zero is a recorded observation. */
export function MetricValue({ value }: { value: StatCardProps["value"] }) {
  return value === null ? (
    <span className="text-sm font-normal text-muted-foreground">
      Not recorded
    </span>
  ) : (
    <span>{value}</span>
  );
}

/** The variant controls presentation only. Callers supply the value and checkpoint context. */
export function StatCard({
  label,
  value,
  caption,
  variant = "actual",
}: StatCardProps) {
  return (
    <div>
      <div className={cn("figure", variantClasses[variant])}>
        <MetricValue value={value} />
      </div>
      <div>
        <p className="font-semibold sm:text-base">{label}</p>
        <p className="text-xs">{caption}</p>
      </div>
    </div>
  );
}
