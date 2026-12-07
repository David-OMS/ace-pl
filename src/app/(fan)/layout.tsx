import { FanBottomNav, FanBrandBar } from "@/features/fan";
import { readThemeMode } from "@/theme/read-theme-mode";
import { SoftNavBusy } from "@/ui/soft-nav-busy";
import { SoftNavProvider } from "@/ui/soft-nav-context";

type FanLayoutProps = Readonly<{ children: React.ReactNode }>;

/**
 * Pages read at a comfortable width (phone column, wider on tablet/desktop).
 * A page that renders a `data-wide` element (home) opts into the full desktop width.
 */
export default async function FanLayout({ children }: FanLayoutProps): Promise<React.JSX.Element> {
  const initialMode = await readThemeMode();
  return (
    <SoftNavProvider>
      <div className="flex min-h-dvh w-full flex-col">
        <header className="sticky top-0 z-30 border-b-2 border-line bg-canvas/95 backdrop-blur-sm">
          <FanBrandBar initialMode={initialMode} />
        </header>
        <main className="mx-auto w-full max-w-xl flex-1 pb-24 has-[[data-wide]]:max-w-none md:max-w-3xl lg:pt-4 lg:pb-12 has-[[data-wide]]:lg:pt-0">
          <SoftNavBusy>{children}</SoftNavBusy>
        </main>
        <FanBottomNav />
      </div>
    </SoftNavProvider>
  );
}
