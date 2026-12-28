import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { researchUrl } from "@/lib/research-url";

export const metadata = { title: "About" };

const series = [
  ["Standard", "4-2-3-1", "brentford-fm27"],
  ["Farke", "4-1-3-1-1", "brentford-fm27-farke"],
  ["Hzu High Press", "4-2-4", "brentford-fm27-hzu"],
];

export default function About() {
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
        <h1>About</h1>
        <div>
          FM Tactic Lab · An independent Football Manager 27 research project
        </div>
      </header>

      <nav
        aria-label="Explore the Brentford series"
        className="grid bg-paper px-5 py-3 sm:grid-cols-3 sm:px-0 sm:py-5"
      >
        {series.map(([name, formation, project]) => (
          <Link
            key={project}
            href={researchUrl("/", { project })}
            className="group flex min-h-16 items-center justify-between gap-2 border-background py-3 text-background no-underline hover:text-background focus-visible:outline-background not-first:border-t sm:flex-col sm:items-start sm:px-5 sm:py-1 sm:not-first:border-t-0 sm:not-first:border-l lg:flex-row lg:items-center lg:px-8"
          >
            <span className="font-display text-3xl font-normal sm:text-4xl xl:text-5xl">
              {formation}
            </span>
            <span className="flex items-center gap-2 text-sm group-hover:underline group-hover:underline-offset-4 sm:text-base">
              {name}
              <ArrowUpRight aria-hidden size={18} />
            </span>
          </Link>
        ))}
      </nav>

      <div className="my-8 grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-12">
        <section className="space-y-4 lg:border-r lg:pr-12">
          <h2>Why I built FM Tactic Lab</h2>
          <p className="max-w-prose">
            I tracked Brentford’s results in a spreadsheet. FM Tactic Lab brings
            those seasons together to explore one question.
          </p>
          <blockquote className="border-l-4 border-primary bg-muted px-5 py-5 font-editorial text-xl font-bold leading-snug text-paper sm:text-2xl">
            How much can Brentford’s results vary when I change a single
            tactical instruction?
          </blockquote>
          <p className="max-w-prose">
            Even with the same tactic, one season can look very different from
            the next. In four runs with the Standard 4-2-3-1 baseline, Brentford
            finished with anywhere from 56 to 67 points.
          </p>
          <p className="max-w-prose">
            The dashboard lets you{" "}
            <Link href="/compare">compare configurations</Link>, trace each
            average back to <Link href="/experiments">individual runs</Link> and
            see <Link href="/methodology">which results count</Link>.
          </p>
        </section>
        <section className="space-y-4">
          <h2>How it’s built</h2>
          <dl className="divide-y border-y">
            {[
              [
                "Data",
                "Supabase stores the research in PostgreSQL. Visitors can read published projects without signing in.",
              ],
              [
                "Calculations",
                "TypeScript functions calculate means, ranges and differences from the baseline. Vitest checks the research rules.",
              ],
              [
                "Interface",
                "Next.js and React render the pages. Each Recharts chart has a matching HTML table. Tailwind CSS styles the interface.",
              ],
              [
                "Testing",
                "Playwright checks the dashboard in a browser, including keyboard navigation and mobile layouts.",
              ],
            ].map(([term, definition]) => (
              <div
                key={term}
                className="grid gap-1 py-4 sm:grid-cols-[8rem_1fr]"
              >
                <dt className="font-bold text-actual">{term}</dt>
                <dd className="max-w-prose">{definition}</dd>
              </div>
            ))}
          </dl>
          <p className="text-sm">
            <a href="https://github.com/ErnstEnslin/fm-tactic-lab">
              Source on GitHub
              <ArrowUpRight className="ml-1 inline" aria-hidden size={16} />
            </a>{" "}
            · Private repository. Access requires permission.
          </p>
        </section>
      </div>
      <footer className="border-t border-paper pt-5 text-sm text-muted-foreground">
        <h2 className="mb-2">Independent project</h2>
        <p>
          FM Tactic Lab is a fan-made analytics project with no affiliation to
          or endorsement from Sports Interactive, SEGA or Brentford FC.
        </p>
      </footer>
    </article>
  );
}
