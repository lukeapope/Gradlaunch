import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { TIERS, type TierId } from "@/lib/pricing";

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export async function POST(req: Request) {
  const body = await req.json();
  const {
    companyName,
    title,
    description,
    location,
    remote,
    applyUrl,
    contactEmail,
    tier,
  }: {
    companyName: string;
    title: string;
    description: string;
    location?: string;
    remote?: boolean;
    applyUrl: string;
    contactEmail: string;
    tier: TierId;
  } = body;

  if (!companyName || !title || !description || !applyUrl || !contactEmail) {
    return NextResponse.json(
      { error: "Missing required fields." },
      { status: 400 }
    );
  }

  if (!TIERS[tier]) {
    return NextResponse.json({ error: "Invalid tier." }, { status: 400 });
  }

  const slug = slugify(companyName);
  const company = await db.company.upsert({
    where: { slug },
    update: {},
    create: { name: companyName, slug },
  });

  // Job is created in "pending_payment" state — it does NOT show up in the
  // public feed (see feed query filters on status: "live") until the
  // Stripe webhook confirms payment and flips it.
  const job = await db.job.create({
    data: {
      externalId: `employer-${crypto.randomUUID()}`,
      source: "employer",
      title,
      description,
      location: location || null,
      remote: Boolean(remote),
      applyUrl,
      contactEmail,
      entryLevel: true, // employer postings are always entry-level by construction of this site
      status: "pending_payment",
      paid: false,
      featured: TIERS[tier].featured,
      companyId: company.id,
    },
  });

  return NextResponse.json({ jobId: job.id });
}
