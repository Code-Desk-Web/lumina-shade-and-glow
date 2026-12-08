import { useEffect } from "react";
import { Loader2, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cartSubtotal, formatPrice } from "@/lib/shopify";
import { useCartStore } from "@/stores/cartStore";

export function CartDrawer() {
  const { items, isLoading, isSyncing, isOpen, setOpen, updateQuantity, removeItem, getCheckoutUrl, syncCart } =
    useCartStore();
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cartSubtotal(items);
  const currency = items[0]?.price.currencyCode ?? "EGP";

  useEffect(() => {
    if (isOpen) void syncCart();
  }, [isOpen, syncCart]);

  const handleCheckout = () => {
    const checkoutUrl = getCheckoutUrl();
    if (checkoutUrl) {
      window.open(checkoutUrl, "_blank");
      setOpen(false);
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" size="icon" className="relative rounded-full" aria-label="Open cart">
          <ShoppingBag className="size-5" />
          {totalItems > 0 && (
            <span className="absolute -top-1.5 -right-1.5 flex size-5 items-center justify-center rounded-full bg-rose-gold text-xs font-semibold text-accent-foreground">
              {totalItems}
            </span>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent className="flex h-full w-full flex-col sm:max-w-md">
        <SheetHeader className="shrink-0">
          <SheetTitle className="font-display text-2xl">Your Cart</SheetTitle>
          <SheetDescription>
            {totalItems === 0
              ? "Your cart is empty"
              : `${totalItems} item${totalItems !== 1 ? "s" : ""} in your cart`}
          </SheetDescription>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
            <ShoppingBag className="size-12 text-rose-gold" />
            <p className="text-muted-foreground">Add something lovely to get started.</p>
          </div>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col px-4 pb-4">
            <ul className="min-h-0 flex-1 space-y-4 overflow-y-auto pr-1">
              {items.map((item) => {
                const image = item.product.node.images.edges[0]?.node;
                const shade = item.selectedOptions
                  .filter((o) => o.value !== "Default Title")
                  .map((o) => o.value)
                  .join(" • ");
                return (
                  <li key={item.variantId} className="flex gap-3">
                    <div className="size-20 shrink-0 overflow-hidden rounded-lg bg-blush">
                      {image && (
                        <img src={image.url} alt={item.product.node.title} className="size-full object-cover" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className="truncate font-medium">{item.product.node.title}</h4>
                      {shade && <p className="text-sm text-muted-foreground">{shade}</p>}
                      <p className="mt-1 text-sm font-semibold">
                        {formatPrice(item.price.amount, item.price.currencyCode)}
                      </p>
                      <div className="mt-2 flex items-center gap-1">
                        <Button
                          variant="outline"
                          size="icon"
                          className="size-7 rounded-full"
                          disabled={isLoading}
                          aria-label={`Decrease quantity of ${item.product.node.title}`}
                          onClick={() => void updateQuantity(item.variantId, item.quantity - 1)}
                        >
                          <Minus className="size-3" />
                        </Button>
                        <span className="w-8 text-center text-sm" aria-label="Quantity">
                          {item.quantity}
                        </span>
                        <Button
                          variant="outline"
                          size="icon"
                          className="size-7 rounded-full"
                          disabled={isLoading}
                          aria-label={`Increase quantity of ${item.product.node.title}`}
                          onClick={() => void updateQuantity(item.variantId, item.quantity + 1)}
                        >
                          <Plus className="size-3" />
                        </Button>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-8 shrink-0 text-muted-foreground hover:text-destructive"
                      disabled={isLoading}
                      aria-label={`Remove ${item.product.node.title}`}
                      onClick={() => void removeItem(item.variantId)}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </li>
                );
              })}
            </ul>

            <div className="shrink-0 space-y-3 border-t border-border pt-4">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="text-xl font-semibold" data-testid="cart-subtotal">
                  {formatPrice(subtotal, currency)}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">
                Delivery details and payment are completed on the secure checkout page.
              </p>
              <Button
                onClick={handleCheckout}
                size="lg"
                className="w-full rounded-full"
                disabled={isLoading || isSyncing}
              >
                {isLoading || isSyncing ? <Loader2 className="size-4 animate-spin" /> : "Proceed to Checkout"}
              </Button>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
