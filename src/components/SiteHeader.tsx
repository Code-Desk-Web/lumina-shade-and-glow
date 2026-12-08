import { Link } from "@tanstack/react-router";
import { AdminPanel } from "@/components/AdminPanel";
import { CartDrawer } from "@/components/CartDrawer";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-md">
      <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 sm:px-6">
        <Link to="/" className="min-w-0 truncate font-display text-2xl font-semibold tracking-wide sm:text-3xl">
          Lumina <span className="text-rose-gold-deep italic">Beauty</span>
        </Link>
        <div className="flex shrink-0 items-center gap-2">
          <AdminPanel />
          <CartDrawer />
        </div>
      </div>
    </header>
  );
}
