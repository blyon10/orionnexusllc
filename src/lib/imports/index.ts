import { UnauthorizedSourceError, type ProductSource } from "./types";
import { csvSource, jsonSource } from "./sources";

export const etsyAuthorizedSource: ProductSource = {
  id: "etsy-authorized",
  label: "Etsy (authorized API only)",
  async import() {
    if (!process.env.ETSY_API_KEY || !process.env.ETSY_SHOP_ID) {
      throw new UnauthorizedSourceError(
        "Etsy import is disabled until authorized API credentials are provided. Scraping listings or images is not supported.",
      );
    }
    throw new UnauthorizedSourceError(
      "Etsy authorized import is scaffolded and waiting for shop credentials and image licensing confirmation.",
    );
  },
};

export const productSources: ProductSource[] = [
  csvSource,
  jsonSource,
  etsyAuthorizedSource,
];

export function getProductSource(id: string): ProductSource {
  const source = productSources.find((item) => item.id === id);
  if (!source) {
    throw new Error(`Unknown product source: ${id}`);
  }
  return source;
}
