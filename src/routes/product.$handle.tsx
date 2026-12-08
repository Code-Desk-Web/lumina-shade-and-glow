import { useState } from "react";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { Link, createFileRoute, notFound, type ErrorComponentProps } from "@tanstack/react-router";
import { ArrowLeft, Loader2 } from "lucide-react";
import { ShadeSwatches, useAddToCart, variantShade } from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { fetchProductByHandle, formatPrice } from "@/lib/shopify";

const productQueryOptions = (handle: string) =>
  queryOptions({
    queryKey: ["shopify-product", handle] as const,
    queryFn: async () => {
      const product = await fetchProductByHandle(handle);
      if (!product) throw notFound();
      return product;
    },
  });

export const Route = createFileRoute("/product/$handle")({
  loader: ({ context, params }) => context.queryClient.ensureQueryData(productQueryOptions(params.handle)),
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "Product — Lumina Beauty" }, { name: "robots", content: "noindex" }] };
    }
    const { title, description, images } = loaderData.node;
    const image = images.edges[0]?.node.url;
    return {
      meta: [
        { title: `${title} — Lumina Beauty` },
        { name: "description", content: description },
        { property: "og:title", content: `${title} — Lumina Beauty` },
        { property: "og:description", content: description },
        { property: "og:type", content: "product" },
        { name: "twitter:card", content: "summary_large_image" },
        ...(image
          ? [
              { property: "og:image", content: image },
              { name: "twitter:image", content: image },
            ]
          : []),
      ],
    };
  },
  component: ProductPage,
  errorComponent: ({ error }: ErrorComponentProps) => (
    <div className="px-4 py-24 text-center text-muted-foreground">
      We couldn't load this product. {error instanceof Error ? error.message : ""}
    </div>
  ),
  notFoundComponent: () => (
    <div className="px-4 py-24 text-center">
      <h1 className="text-4xl font-semibold">Product not found</h1>
      <Link to="/" className="mt-4 inline-block text-rose-gold-deep underline">
        Back to the shop
      </Link>
    </div>
  ),
});

function ProductPage() {
  const { handle } = Route.useParams();
  const { data: product } = useSuspenseQuery(productQueryOptions(handle));
  const { node } = product;
  const variants = node.variants.edges.map((e) => e.node);
  const [selectedId, setSelectedId] = useState(variants[0]?.id);
  const variant = variants.find((v) => v.id === selectedId) ?? variants[0];
  const { add, adding } = useAddToCart(product, variant);
  const image = node.images.edges[0]?.node;
  const price = variant?.price ?? node.priceRange.minVariantPrice;
  const shade = variant ? variantShade(variant) : null;

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> Back to shop
      </Link>
      <div className="mt-6 grid gap-8 md:grid-cols-2 md:gap-12">
        <div className="aspect-square overflow-hidden rounded-3xl bg-blush">
          {image && (
            <img
              src={image.url}
              alt={image.altText ?? node.title}
              fetchPriority="high"
              width={1024}
              height={1024}
              className="size-full object-cover"
            />
          )}
        </div>
        <div className="flex flex-col justify-center">
          <p className="text-xs tracking-[0.3em] text-rose-gold-deep uppercase">{node.productType}</p>
          <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">{node.title}</h1>
          <p className="mt-4 text-2xl font-semibold">{formatPrice(price.amount, price.currencyCode)}</p>
          <p className="mt-4 text-muted-foreground">{node.description}</p>
          {shade && (
            <div className="mt-6 space-y-2">
              <p className="text-sm">
                Shade: <span className="font-medium">{shade}</span>
              </p>
              <ShadeSwatches variants={variants} selectedId={variant?.id} onSelect={setSelectedId} size="lg" />
            </div>
          )}
          <Button
            size="lg"
            onClick={() => void add()}
            disabled={adding || !variant?.availableForSale}
            className="mt-8 w-full rounded-full transition-colors hover:bg-rose-gold hover:text-accent-foreground sm:w-64"
          >
            {adding ? (
              <Loader2 className="size-4 animate-spin" />
            ) : variant?.availableForSale ? (
              "Add to Cart"
            ) : (
              "Sold out"
            )}
          </Button>
          <p className="mt-6 text-sm text-muted-foreground">No reviews yet</p>
        </div>
      </div>
    </main>
  );
}
