export type StockStatus = "in_stock" | "low_stock" | "out_of_stock";

export function availableInventory(onHand: number, reserved: number): number {
  if (onHand < 0 || reserved < 0) {
    throw new Error("Inventory values cannot be negative");
  }
  return Math.max(0, onHand - reserved);
}

export function stockStatus(
  available: number,
  lowStockThreshold: number,
): StockStatus {
  if (available <= 0) return "out_of_stock";
  if (available <= lowStockThreshold) return "low_stock";
  return "in_stock";
}

export function canFulfill(available: number, quantity: number): boolean {
  return Number.isInteger(quantity) && quantity > 0 && available >= quantity;
}

export function assertCanFulfill(available: number, quantity: number): void {
  if (!Number.isInteger(quantity) || quantity < 1) {
    throw new Error("Quantity must be a positive integer");
  }
  if (available < quantity) {
    throw new Error("Insufficient inventory");
  }
}

export function stockLabel(status: StockStatus): string {
  switch (status) {
    case "in_stock":
      return "In stock";
    case "low_stock":
      return "Low stock";
    case "out_of_stock":
      return "Out of stock";
  }
}
