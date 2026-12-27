import { expect, test } from "vitest";
import { renderToStaticMarkup as render } from "react-dom/server";
import {
  MetricValue,
  ProvenanceBadge,
  StatusBadge,
  StatCard,
} from "@/components/analytics/metrics";

test("zero and missing values remain distinct", () => {
  const zero = 0;
  const missing = null;

  const zeroHtml = render(<MetricValue value={zero} />);
  const missingHtml = render(<MetricValue value={missing} />);

  expect(zeroHtml).toContain(">0<");
  expect(missingHtml).toContain("Not recorded");
});

test("warnings are readable without colour", () => {
  const synthetic = "synthetic";
  const sacked = "sacked";

  const syntheticHtml = render(<ProvenanceBadge source={synthetic} />);
  const sackedHtml = render(<StatusBadge status={sacked} />);

  expect(syntheticHtml).toContain("Synthetic");
  expect(sackedHtml).toContain("Sacked");
});

test("StatCard uses the actual variant by default", () => {
  const actualHtml = render(
    <StatCard label="Points" value={57} caption="End of season" />,
  );

  expect(actualHtml).toContain("text-actual");
});

test("StatCard uses the expected variant when specified", () => {
  const expectedHtml = render(
    <StatCard
      label="Expected points"
      value={60}
      caption="End of season"
      variant="expected"
    />,
  );

  expect(expectedHtml).toContain("text-expected");
});

test("StatCard uses the neutral variant when specified", () => {
  const neutralHtml = render(
    <StatCard
      label="Goals against"
      value={45}
      caption="End of season"
      variant="neutral"
    />,
  );

  expect(neutralHtml).toContain("text-foreground");
});

test("StatCard displays Not recorded when value is null", () => {
  const missingHtml = render(
    <StatCard label="Goals against" value={null} caption="End of season" />,
  );

  expect(missingHtml).toContain("Not recorded");
});
