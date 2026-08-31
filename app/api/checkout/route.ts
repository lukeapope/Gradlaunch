import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { db } from "@/lib/db";
import { TIERS, type TierId } from "@/lib/pricing";

export async function POST(req: Request) {
  const { jobId, tier }: { jobId: string; tier: TierId } = await req.json();

  const job = await db.job.findUnique({ where: { id: jobId } });
  if (!job) {
    return NextResponse.json({ error: "Job not found." }, { status: 404 });
  }

  const selectedTier = TIERS[tier];
  if (!selectedTier) {
    return NextResponse.json({ error: "Invalid tier." }, { status: 400 });
  }

  const origin = req.headers.get("origin") ?? process.env.NEXT_PUBLIC_SITE_URL;

  // Using inline price_data keeps this scaffold runnable without first
  // creating Price objects in the Stripe Dashboard. Swap to
  // `price: process.env[selectedTier.stripePriceEnvVar]` once you've set
  // up real Prices (needed anyway for the recurring "subscription" tier).
  const session = await stripe.checkout.sessions.create({
    mode: selectedTier.id === "subscription" ? "subscription" : "payment",
    line_items: [
      {
        price_data: {
          currency: "usd",
          product_data: {
            name: `GradLaunch — ${selectedTier.name}`,
            description: `Job posting: ${job.title}`,
          },
          unit_amount: selectedTier.priceUsd * 100,
          ...(selectedTier.id === "subscription"
            ? { recurring: { interval: "month" } }
            : {}),
        },
        quantity: 1,
      },
    ],
    metadata: {
      jobId: job.id,
      tier: selectedTier.id,
    },
    success_url: `${origin}/post-a-job/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/post-a-job?cancelled=1`,
    customer_email: job.contactEmail ?? undefined,
  });

  await db.job.update({
    where: { id: job.id },
    data: { stripeSessionId: session.id },
  });

  return NextResponse.json({ url: session.url });
}
