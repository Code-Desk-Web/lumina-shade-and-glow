import { useQueryClient } from "@tanstack/react-query";
import { ExternalLink, RefreshCw, Settings2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { CATEGORIES } from "@/lib/shades";
import { SHOPIFY_ADMIN_URL, productsQueryOptions } from "@/lib/shopify";

export function AdminPanel() {
  const queryClient = useQueryClient();

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="rounded-full border-rose-gold text-xs sm:text-sm">
          <Settings2 className="size-4" />
          Admin Panel
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">Admin Panel</DialogTitle>
          <DialogDescription>
            Your products live in your Shopify store. Add one there and it shows up here.
          </DialogDescription>
        </DialogHeader>
        <ol className="list-decimal space-y-2 pl-5 text-sm text-foreground">
          <li>Open "Add a product" and fill in the name, price and photo.</li>
          <li>
            Set <span className="font-medium">Type</span> to one of: {CATEGORIES.join(", ")}.
          </li>
          <li>
            Under <span className="font-medium">Publishing</span>, turn on{" "}
            <span className="font-medium">Lovable</span>, then save.
          </li>
        </ol>
        <div className="flex flex-col gap-2 pt-2">
          <Button asChild className="rounded-full">
            <a href={`${SHOPIFY_ADMIN_URL}/products/new`} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="size-4" />
              Add a product
            </a>
          </Button>
          <Button
            variant="outline"
            className="rounded-full"
            onClick={() => void queryClient.invalidateQueries({ queryKey: productsQueryOptions.queryKey })}
          >
            <RefreshCw className="size-4" />
            Refresh products
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
