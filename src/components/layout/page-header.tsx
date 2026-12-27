import Link from "next/link";
import { Card } from "@/components/ui/card";

type PlaceholderProps = {
  title: string;
  message: string;
  href?: string;
  linkLabel?: string;
};

export function PageHeader({ title }: { title: string }) {
  return (
    <h1 className="mb-6 text-3xl font-semibold tracking-tight">{title}</h1>
  );
}

/** Recovery defaults to the overview. Supply a different destination on the overview itself. */
export function Placeholder({
  title,
  message,
  href = "/",
  linkLabel = "Back to overview",
}: PlaceholderProps) {
  return (
    <>
      <PageHeader title={title} />
      <Card>
        <p className="text-muted-foreground">{message}</p>
        <Link
          className="mt-3 inline-flex min-h-11 items-center font-medium text-primary hover:underline"
          href={href}
        >
          {linkLabel}
        </Link>
      </Card>
    </>
  );
}
