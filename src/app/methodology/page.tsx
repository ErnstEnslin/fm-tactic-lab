import Image from "next/image";
import Link from "next/link";

export const metadata = { title: "Methodology" };

const glossary = [
  [
    "PTS / xPTS",
    "Points and expected points. Both come directly from the tracker.",
  ],
  ["GF / GA", "Goals scored and goals conceded."],
  ["xG / xGA", "Expected goals scored and expected goals conceded."],
  [
    "GD / xGD",
    "Goal difference is GF minus GA. Expected goal difference is xG minus xGA. Each needs both figures.",
  ],
];

export default function Methodology() {
  return (
    <article className="research text-base leading-relaxed">
      <header className="project-banner">
        <Image
          src="/floodlights.png"
          alt=""
          width={2172}
          height={724}
          sizes="(max-width: 639px) 100vw, 50vw"
          loading="eager"
        />
        <h1>Methodology</h1>
        <div>How Brentford’s tactics are tested in Football Manager 27.</div>
      </header>

      <section
        aria-label="Season checkpoints"
        className="grid bg-paper px-5 py-6 text-background md:grid-cols-2 md:px-8"
      >
        <div className="border-b border-background pb-5 md:border-r md:border-b-0 md:pr-8 md:pb-0">
          <h2 className="font-display text-3xl font-normal tracking-normal text-background sm:text-4xl">
            10 January
          </h2>
          <p className="mt-2 max-w-prose">
            The first checkpoint marks the halfway point of the league season. I
            chose 10 January to compare tactics after 19 league matches.
          </p>
        </div>
        <div className="pt-5 md:pt-0 md:pl-8">
          <h2 className="font-display text-3xl font-normal tracking-normal text-background sm:text-4xl">
            End of season
          </h2>
          <p className="mt-2 max-w-prose">
            The second checkpoint captures the full league campaign. Only
            completed runs contribute to the final comparison.
          </p>
        </div>
      </section>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-12">
        <div className="space-y-7 lg:border-r lg:pr-12">
          <section className="space-y-3">
            <h2>What happens after a dismissal?</h2>
            <p className="max-w-prose">
              A dismissal can end a run early. A valid halfway result still
              counts, even if the manager never finishes the season.
            </p>
            <dl className="divide-y border-y">
              <div className="grid gap-2 py-4 sm:grid-cols-[8rem_1fr]">
                <dt className="font-display text-xl text-primary">Run 22</dt>
                <dd className="max-w-prose">
                  The manager reached the halfway checkpoint. The 10 points
                  recorded at dismissal count towards January. There is no final
                  result.
                </dd>
              </div>
              <div className="grid gap-2 py-4 sm:grid-cols-[8rem_1fr]">
                <dt className="font-display text-xl text-primary">
                  Runs 5 &amp; 8
                </dt>
                <dd className="max-w-prose">
                  The club’s final totals include matches played after
                  dismissal. You can reveal them on{" "}
                  <Link href="/?excluded=yes">Overview</Link> for context. They
                  never enter tactic comparisons.
                </dd>
              </div>
            </dl>
            <p>Planned and abandoned runs contribute no results.</p>
          </section>
          <section className="space-y-3">
            <h2>Reading the numbers</h2>
            <dl className="divide-y">
              {glossary.map(([term, definition]) => (
                <div
                  key={term}
                  className="grid grid-cols-[6rem_1fr] gap-2 py-3 sm:grid-cols-[8rem_1fr]"
                >
                  <dt className="font-bold text-actual">{term}</dt>
                  <dd>{definition}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
        <div className="space-y-7">
          <section className="space-y-3">
            <h2>How tactics compare</h2>
            <p className="max-w-prose">
              Each tactic is compared with its own project baseline at the same
              checkpoint. Delta is the difference between the two means,
              calculated before rounding.
            </p>
            <figure className="border-l-4 border-primary bg-muted p-5">
              <figcaption className="font-semibold">
                Standard width · Final points
              </figcaption>
              <p className="my-3 font-display text-[clamp(1.5rem,3.2vw,3.25rem)] leading-tight text-paper">
                49.00 − 60.25 = −11.25
              </p>
              <p>
                One Standard width run finished 11.25 points below the average
                of four baseline runs.{" "}
                <Link href="/compare">See the comparison</Link>
              </p>
            </figure>
            <p className="max-w-prose">
              Lower GA and xGA are better. Higher values are better for the
              other metrics.
            </p>
            <p className="max-w-prose">
              The sample size <strong>n</strong> counts runs with an eligible
              value for that metric. Missing values stay missing. With at least
              two observations, the range shows the lowest and highest values.
            </p>
          </section>
          <section className="space-y-3 border-t pt-5">
            <h2>Limits of the evidence</h2>
            <p className="max-w-prose">
              The tracker does not record match counts for each run, so the
              dashboard compares totals without calculating per-match rates.
              Small, uneven samples and simulation variability mean the results
              cannot establish cause or statistical significance.
            </p>
          </section>
        </div>
      </div>
      <footer className="mt-6 border-t border-paper pt-5 text-sm text-muted-foreground">
        <h2 className="mb-2">Data source</h2>
        <p className="max-w-5xl">
          The results come from my personal Football Manager 27 spreadsheet.
          Standard 4-2-3-1, Farke and Hzu are separate Brentford series, each
          with its own baseline. The automation trial was excluded. Any
          synthetic demo would be clearly labelled and kept separate from
          historical results.
        </p>
      </footer>
    </article>
  );
}
