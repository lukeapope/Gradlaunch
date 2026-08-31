import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { db } from "@/lib/db";
import { TIERS, type TierId } from "@/lib/pricing";
import Stripe from "stripe";

// Stripe requires the raw request body to verify the webhook signature —
// don't let Next.js parse it as JSON first.
export const runtime = "nodejs";

export async function POST(req: Request) {
  const body = await req.text();
  const signature = req.headers.get("stripe-signature");

  if (!signature || !process.env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json(
      { error: "Missing signature or webhook secret." },
      { status: 400 }
    );
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.error("Webhook signature verification failed:", err);
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const jobId = session.metadata?.jobId;
    const tier = session.metadata?.tier as TierId | undefined;

    if (jobId && tier && TIERS[tier]) {
      const durationDays = TIERS[tier].durationDays ?? 30; // subscription renews monthly; treat listing as 30-day rolling
      const expiresAt = new Date(Date.now() + durationDays * 86_400_000);

      await db.job.update({
        where: { id: jobId },
        data: {
          paid: true,
          status: "live",
          featured: TIERS[tier].featured,
          postedAt: new Date(),
          expiresAt,
        },
      });
    }
  }

  // Subscription renewals: extend expiresAt each month so subscribers'
  // listings don't silently expire while they're still paying.
  if (event.type === "invoice.paid") {
    const invoice = event.data.object as Stripe.Invoice;
    const jobId = invoice.subscription_details?.metadata?.jobId;
    if (jobId) {
      await db.job.update({
        where: { id: jobId },
        data: { expiresAt: new Date(Date.now() + 30 * 86_400_000) },
      });
    }
  }

  return NextResponse.json({ received: true });
}
