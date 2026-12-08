import { useSuspenseQuery } from "@tanstack/react-query";
import { Link, createFileRoute, type ErrorComponentProps } from "@tanstack/react-router";
import heroImage from "@/assets/hero-beauty.jpg";
import { ProductCard } from "@/components/ProductCard";
import { CATEGORIES } from "@/lib/shades";
import { productsQueryOptions } from "@/lib/shopify";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): { category?: string } => {
    const category = search["category"];
    return typeof category === "string" && category ? { category } : {};
  },
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQueryOptions),
  head: () => ({
    meta: [
      { title: "Lumina Beauty — Reveal Your Natural Glow" },
      {
        name: "description",
        content:
          "Shop Lumina Beauty best sellers: luxury lipsticks, foundations, skincare and eye makeup. Prices in EGP, delivery across Egypt.",
      },
      { property: "og:title", content: "Lumina Beauty — Reveal Your Natural Glow" },
      {
        property: "og:description",
        content: "Luxury lipsticks, foundations, skincare and eye makeup, delivered across Egypt.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
  errorComponent: ({ error }: ErrorComponentProps) => (
    <div className="px-4 py-24 text-center text-muted-foreground">
      We couldn't load the products right now. {error instanceof Error ? error.message : ""}
    </div>
  ),
  notFoundComponent: () => <div className="px-4 py-24 text-center">Page not found</div>,
});

function Index() {
  const { category } = Route.useSearch();
  const { data: products } = useSuspenseQuery(productsQueryOptions);
  const active = CATEGORIES.find((c) => c === category);
  const visible = active ? products.filter((p) => p.node.productType === active) : products;

  return (
    <main>
      <section className="relative isolate overflow-hidden bg-blush">
        <img
          src={heroImage}
          alt="Woman with glowing skin beside rose gold makeup"
          fetchPriority="high"
          width={1792}
          height={1008}
          className="h-64 w-full object-cover object-[78%_center] sm:h-80 md:absolute md:inset-0 md:-z-10 md:h-full"
        />
        <div className="hidden md:absolute md:inset-0 md:-z-10 md:block md:bg-linear-to-r md:from-blush md:via-blush/70 md:to-transparent" />
        <div className="mx-auto flex max-w-6xl flex-col items-start px-4 py-10 sm:px-6 md:min-h-[560px] md:justify-center md:py-20">
          <p className="text-xs tracking-[0.3em] text-rose-gold-deep uppercase">New season edit</p>
          <h1 className="mt-3 max-w-xl text-5xl leading-[1.05] font-semibold sm:text-6xl md:text-7xl">
            Reveal Your <span className="text-rose-gold-deep italic">Natural Glow</span>
          </h1>
          <p className="mt-4 max-w-md text-base text-muted-foreground sm:text-lg">
            Luxurious makeup and skincare, made to feel weightless and look like you — only more radiant.
          </p>
          <a
            href="#best-sellers"
            className="mt-7 inline-flex items-center justify-center rounded-full bg-primary px-8 py-3 text-sm font-medium tracking-wide text-primary-foreground uppercase transition-all duration-300 hover:-translate-y-0.5 hover:bg-rose-gold hover:text-accent-foreground hover:shadow-soft"
          >
            Shop Now
          </a>
        </div>
      </section>

      <section id="best-sellers" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-12 sm:px-6 sm:py-16">
        <div className="text-center">
          <h2 className="text-4xl font-semibold sm:text-5xl">Best Sellers</h2>
          <p className="mt-2 text-muted-foreground">The pieces our customers reach for every day.</p>
        </div>

        <nav aria-label="Categories" className="mt-8 flex flex-wrap justify-center gap-2">
          {(["All", ...CATEGORIES] as const).map((name) => {
            const isActive = name === "All" ? !active : active === name;
            return (
              <Link
                key={name}
                to="/"
                search={name === "All" ? {} : { category: name }}
                resetScroll={false}
                aria-current={isActive ? "true" : undefined}
                className={cn(
                  "rounded-full border px-4 py-2 text-sm transition-all duration-200",
                  isActive
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-blush text-foreground hover:border-rose-gold hover:bg-blush-deep",
                )}
              >
                {name}
              </Link>
            );
          })}
        </nav>

        {visible.length === 0 ? (
          <p className="py-20 text-center text-muted-foreground">No products found</p>
        ) : (
          <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
            {visible.map((product) => (
              <ProductCard key={product.node.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
