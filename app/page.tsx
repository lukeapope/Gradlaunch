import { db } from "@/lib/db";
import { JobCard } from "@/components/JobCard";

export const revalidate = 3600; // regenerate hourly — jobs don't change minute to minute

export default async function HomePage() {
  const jobs = await db.job.findMany({
    where: { entryLevel: true, status: "live" },
    include: { company: true },
    // Featured (paid) listings first, then everything else by recency —
    // this ordering is the actual product being sold on /post-a-job.
    orderBy: [{ featured: "desc" }, { postedAt: "desc" }],
    take: 40,
  });

  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      {/* Hero: asymmetric, left-aligned, content-first rather than a
          centered stock-photo treatment. */}
      <header className="mb-16">
        <p className="font-sans text-sm font-medium uppercase tracking-wide text-launch">
          {jobs.length} open roles today
        </p>
        <h1 className="mt-3 max-w-xl font-display text-5xl font-semibold leading-[1.05] text-ink">
          Your first job shouldn&apos;t require three years of experience.
        </h1>
        <p className="mt-5 max-w-md text-lg text-ink/70">
          Every listing on GradLaunch is filtered for entry-level and
          new-grad hiring — pulled straight from company career pages, not
          scraped from anywhere it shouldn&apos;t be.
        </p>
        <a
          href="/post-a-job"
          className="mt-6 inline-block rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-paper hover:bg-launch transition-colors"
        >
          Hiring? Post a job
        </a>
      </header>

      <section aria-label="Job listings">
        {jobs.length === 0 ? (
          <p className="text-ink/60">
            No listings yet — run <code>npm run ingest</code> to pull the
            first batch.
          </p>
        ) : (
          jobs.map((job) => (
            <JobCard
              key={job.id}
              id={job.id}
              title={job.title}
              companyName={job.company.name}
              location={job.location}
              remote={job.remote}
              postedAt={job.postedAt}
              avgRating={job.company.avgRating}
              featured={job.featured}
            />
          ))
        )}
      </section>
    </main>
  );
}
