import { notFound } from "next/navigation";
import { db } from "@/lib/db";

export default async function JobDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const job = await db.job.findUnique({
    where: { id: params.id },
    include: { company: { include: { reviews: { take: 5, orderBy: { createdAt: "desc" } } } } },
  });

  if (!job) notFound();

  return (
    <main className="mx-auto max-w-2xl px-6 py-16">
      <a href="/" className="text-sm text-launch hover:underline">
        ← All jobs
      </a>

      <h1 className="mt-4 font-display text-4xl font-semibold text-ink">
        {job.title}
      </h1>
      <p className="mt-2 text-ink/70">
        {job.company.name}
        {job.location ? ` · ${job.location}` : ""}
        {job.remote ? " · Remote" : ""}
      </p>

      <a
        href={job.applyUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-6 inline-block rounded-full bg-ink px-6 py-3 font-medium text-paper hover:bg-launch transition-colors"
      >
        Apply on {job.company.name}&apos;s site
      </a>

      <section className="prose prose-slate mt-10 max-w-none whitespace-pre-line text-ink/90">
        {job.description}
      </section>

      <section className="mt-16 border-t border-ink/10 pt-8">
        <h2 className="font-display text-2xl font-semibold text-ink">
          What new hires say about {job.company.name}
        </h2>
        {job.company.reviews.length === 0 ? (
          <p className="mt-3 text-ink/60">
            No reviews yet. Applied and started here? Be the first to leave
            one.
          </p>
        ) : (
          <ul className="mt-6 space-y-6">
            {job.company.reviews.map((review) => (
              <li key={review.id} className="border-b border-ink/10 pb-6">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-cap">
                    {"★".repeat(review.rating)}
                    {"☆".repeat(5 - review.rating)}
                  </span>
                  <span className="font-medium text-ink">{review.title}</span>
                </div>
                <p className="mt-1 text-sm text-ink/70">{review.body}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
