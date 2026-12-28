import { Brand, Drawer, Navigation } from "@/components/layout/navigation";
import "@fontsource/anton/latin-400.css";
import "@fontsource/fraunces/latin-900.css";
import "./globals.css";

export const metadata = {
  title: {
    default: "Overview | FM Tactic Lab",
    template: "%s | FM Tactic Lab",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en-GB">
      <body>
        <a
          href="#main"
          className="fixed left-4 top-4 z-40 -translate-y-24 rounded-lg bg-primary p-3 text-primary-foreground focus:translate-y-0"
        >
          Skip to content
        </a>

        <div className="mx-auto flex min-h-dvh max-w-450 flex-col px-4 sm:px-8">
          <header className="sticky top-0 z-10 flex h-17 items-center justify-between gap-12 border-b-5 border-double border-foreground bg-background xl:h-20">
            <Brand />
            <div className="hidden grow xl:block">
              <Navigation />
            </div>

            <div className="xl:hidden">
              <Drawer />
            </div>
          </header>

          {/* The skip link can focus main without adding a stop to the Tab order. */}
          <main
            tabIndex={-1}
            id="main"
            className="w-full flex-1 scroll-mt-20 py-6"
          >
            {children}
          </main>

          <footer className="border-t px-4 py-5 text-xs leading-5 text-muted-foreground sm:px-8">
            Independent fan-made analytics. Not affiliated with Sports
            Interactive or SEGA.
          </footer>
        </div>
      </body>
    </html>
  );
}
