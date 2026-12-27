import { Brand, Drawer, Navigation } from "@/components/layout/navigation";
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

        <aside className="fixed inset-y-0 hidden w-60 overflow-auto border-r bg-sidebar px-4 py-3 xl:block">
          <Brand />
          <Navigation />
        </aside>

        <div className="flex min-h-dvh flex-col xl:ml-60">
          <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b bg-background px-4 sm:px-8">
            <div className="xl:hidden">
              <Brand />
            </div>

            <div className="xl:hidden">
              <Drawer />
            </div>

            <span className="hidden font-medium text-muted-foreground xl:block">
              Football simulation research
            </span>
          </header>

          {/* The skip link can focus main without adding a stop to the Tab order. */}
          <main
            tabIndex={-1}
            id="main"
            className="mx-auto w-full max-w-375 flex-1 scroll-mt-16 p-4 sm:p-8"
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
