// Single source of truth for pricing — referenced by the posting form,
// the checkout API route, and the success page. Change prices here only.

export type TierId = "standard" | "featured" | "subscription";

export interface Tier {
  id: TierId;
  name: string;
  priceUsd: number;
  durationDays: number | null; // null = recurring subscription, not a fixed run
  featured: boolean;
  description: string;
  stripePriceEnvVar: string; // which env var holds the Stripe Price ID
}

export const TIERS: Record<TierId, Tier> = {
  standard: {
    id: "standard",
    name: "Standard listing",
    priceUsd: 79,
    durationDays: 30,
    featured: false,
    description: "Live in the entry-level feed for 30 days.",
    stripePriceEnvVar: "STRIPE_PRICE_STANDARD",
  },
  featured: {
    id: "featured",
    name: "Featured listing",
    priceUsd: 199,
    durationDays: 30,
    featured: true,
    description:
      "Pinned above organic listings for 30 days, with highlighted styling and your logo.",
    stripePriceEnvVar: "STRIPE_PRICE_FEATURED",
  },
  subscription: {
    id: "subscription",
    name: "Unlimited postings",
    priceUsd: 399,
    durationDays: null,
    featured: false,
    description:
      "Monthly subscription — unlimited standard postings, for teams hiring at volume.",
    stripePriceEnvVar: "STRIPE_PRICE_SUBSCRIPTION",
  },
};
