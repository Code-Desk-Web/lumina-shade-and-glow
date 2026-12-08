import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { shadeColor } from "@/lib/shades";
import { formatPrice, type ShopifyProduct, type ShopifyVariant } from "@/lib/shopify";
import { cn } from "@/lib/utils";
import { useCartStore } from "@/stores/cartStore";

export function variantShade(variant: ShopifyVariant): string | null {
  const shade = variant.selectedOptions.find((o) => o.name === "Shade" || o.name === "Color");
  return shade ? shade.value : null;
}

export function ShadeSwatches({
  variants,
  selectedId,
  onSelect,
  size = "sm",
}: {
  variants: ShopifyVariant[];
  selectedId: string | undefined;
  onSelect: (id: string) => void;
  size?: "sm" | "lg";
}) {
  const shaded = variants.filter((v) => variantShade(v));
  if (shaded.length === 0) return null;
  return (
    <div className="flex flex-wrap items-center gap-2" role="radiogroup" aria-label="Shade">
      {shaded.map((v) => {
        const name = variantShade(v) ?? "";
        const active = v.id === selectedId;
        return (
          <button
            key={v.id}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={name}
            title={name}
            onClick={() => onSelect(v.id)}
            className={cn(
              "rounded-full border border-border ring-offset-2 ring-offset-background transition-transform duration-200 hover:scale-110 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden",
              size === "sm" ? "size-5" : "size-8",
              active && "ring-2 ring-rose-gold",
            )}
            style={{ backgroundColor: shadeColor(name) }}
          />
        );
      })}
    </div>
  );
}

export function useAddToCart(product: ShopifyProduct, variant: ShopifyVariant | undefined) {
  const addItem = useCartStore((s) => s.addItem);
  const setOpen = useCartStore((s) => s.setOpen);
  const [adding, setAdding] = useState(false);

  const add = async () => {
    if (!variant) return;
    setAdding(true);
    const ok = await addItem({
      product,
      variantId: variant.id,
      variantTitle: variant.title,
      price: variant.price,
      quantity: 1,
      selectedOptions: variant.selectedOptions,
    });
    setAdding(false);
    if (ok) {
      toast.success(`${product.node.title} added to cart`, {
        action: { label: "View cart", onClick: () => setOpen(true) },
      });
    } else {
      toast.error("Couldn't add this item. Please try again.");
    }
  };

  return { add, adding };
}

export function ProductCard({ product }: { product: ShopifyProduct }) {
  const { node } = product;
  const variants = node.variants.edges.map((e) => e.node);
  const [selectedId, setSelectedId] = useState(variants[0]?.id);
  const variant = variants.find((v) => v.id === selectedId) ?? variants[0];
  const image = node.images.edges[0]?.node;
  const { add, adding } = useAddToCart(product, variant);
  const price = variant?.price ?? node.priceRange.minVariantPrice;
  const shade = variant ? variantShade(variant) : null;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all duration-300 hover:-translate-y-1 hover:shadow-soft">
      <Link
        to="/product/$handle"
        params={{ handle: node.handle }}
        className="block aspect-square overflow-hidden bg-blush"
        aria-label={node.title}
      >
        {image && (
          <img
            src={image.url}
            alt={image.altText ?? node.title}
            loading="lazy"
            width={600}
            height={600}
            className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-3 sm:p-4">
        <p className="text-xs tracking-widest text-rose-gold-deep uppercase">{node.productType}</p>
        <h3 className="text-lg leading-tight font-semibold sm:text-xl">
          <Link to="/product/$handle" params={{ handle: node.handle }} className="hover:text-rose-gold-deep">
            {node.title}
          </Link>
        </h3>
        <p className="line-clamp-2 text-sm text-muted-foreground">{node.description}</p>
        <div className="flex min-h-5 items-center gap-2">
          <ShadeSwatches variants={variants} selectedId={variant?.id} onSelect={setSelectedId} />
          {shade && <span className="hidden text-xs text-muted-foreground sm:inline">{shade}</span>}
        </div>
        <div className="mt-auto flex flex-col gap-2 pt-2">
          <p className="font-semibold">{formatPrice(price.amount, price.currencyCode)}</p>
          <Button
            onClick={() => void add()}
            disabled={adding || !variant?.availableForSale}
            className="w-full rounded-full transition-colors hover:bg-rose-gold hover:text-accent-foreground"
          >
            {adding ? (
              <Loader2 className="size-4 animate-spin" />
            ) : variant?.availableForSale ? (
              "Add to Cart"
            ) : (
              "Sold out"
            )}
          </Button>
        </div>
      </div>
    </article>
  );
}
