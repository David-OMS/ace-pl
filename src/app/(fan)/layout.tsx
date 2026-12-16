import { FanBottomNav, FanBrandBar, fanCopy } from "@/features/fan";
import { readThemeMode } from "@/theme/read-theme-mode";
import { SoftNavBusy } from "@/ui/soft-nav-busy";
import { SoftNavProvider } from "@/ui/soft-nav-context";

type FanLayoutProps = Readonly<{ children: React.ReactNode }>;

/**
 * Pages use a phone column, widening on tablet and to the full 6xl grid on desktop.
 * A page that renders a `data-wide` element (home) opts into the full desktop width.
 */
export default async function FanLayout({ children }: FanLayoutProps): Promise<React.JSX.Element> {
  const initialMode = await readThemeMode();
  return (
    <SoftNavProvider>
      <div className="flex min-h-dvh w-full flex-col">
        <a
          href="#main"
          className="sr-only z-50 bg-ink px-4 py-3 font-bold text-canvas focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
        >
          {fanCopy.skipToContent}
        </a>
        <header className="sticky top-0 z-30 border-b-2 border-line bg-canvas/95 backdrop-blur-sm">
          <FanBrandBar initialMode={initialMode} />
        </header>
        <main
          id="main"
          tabIndex={-1}
          className="mx-auto w-full max-w-xl flex-1 pb-24 outline-none has-[[data-wide]]:max-w-none md:max-w-3xl lg:max-w-6xl lg:px-4 lg:pt-4 lg:pb-12 has-[[data-wide]]:lg:px-0 has-[[data-wide]]:lg:pt-0"
        >
          <SoftNavBusy>{children}</SoftNavBusy>
        </main>
        <FanBottomNav />
      </div>
    </SoftNavProvider>
  );
}
