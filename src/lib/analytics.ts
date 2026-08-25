export type AnalyticsEvent =
  | "page_view"
  | "product_view"
  | "search"
  | "add_to_cart"
  | "remove_from_cart"
  | "begin_checkout"
  | "purchase"
  | "wishlist_add"
  | "signup";

export type AnalyticsPayload = {
  event: AnalyticsEvent;
  properties?: Record<string, string | number | boolean | null>;
};

type AnalyticsProvider = {
  track: (payload: AnalyticsPayload) => void;
};

const noopProvider: AnalyticsProvider = {
  track: () => undefined,
};

let provider: AnalyticsProvider = noopProvider;

export function setAnalyticsProvider(next: AnalyticsProvider): void {
  provider = next;
}

export function track(payload: AnalyticsPayload): void {
  provider.track(payload);
}
