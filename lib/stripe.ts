import Stripe from "stripe";

if (!process.env.STRIPE_SECRET_KEY) {
  // Don't throw at import time in dev if the key is missing — routes that
  // need it will fail loudly and obviously instead of crashing the build.
  console.warn("STRIPE_SECRET_KEY is not set — checkout routes will fail.");
}

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY ?? "", {
  apiVersion: "2024-06-20",
});
