import { describe, expect, it } from "vitest";
import { cartSubtotal, formatPrice } from "@/lib/shopify";

describe("prices", () => {
  it("shows prices in EGP without decimals for whole amounts", () => {
    expect(formatPrice("450.0", "EGP")).toBe("450 EGP");
  });

  it("subtotal is the sum of price times quantity", () => {
    const egp = (amount: string) => ({ amount, currencyCode: "EGP" });
    expect(
      cartSubtotal([
        { price: egp("450.0"), quantity: 2 },
        { price: egp("320.0"), quantity: 1 },
      ]),
    ).toBe(1220);
  });
});
