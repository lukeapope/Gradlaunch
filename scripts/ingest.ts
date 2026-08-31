import { db } from "../lib/db";
import { fetchAllGreenhouseBoards } from "../lib/ingest/greenhouse";
import { fetchAdzunaJobs } from "../lib/ingest/adzuna";

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

async function upsertCompany(name: string) {
  const slug = slugify(name);
  return db.company.upsert({
    where: { slug },
    update: {},
    create: { name, slug },
  });
}

async function main() {
  console.log("Fetching Greenhouse boards...");
  const greenhouseJobs = await fetchAllGreenhouseBoards();
  console.log(`  -> ${greenhouseJobs.length} entry-level jobs found`);

  console.log("Fetching Adzuna listings...");
  const adzunaJobs = await fetchAdzunaJobs();
  console.log(`  -> ${adzunaJobs.length} entry-level jobs found`);

  const allJobs = [...greenhouseJobs, ...adzunaJobs];

  let created = 0;
  let updated = 0;

  for (const job of allJobs) {
    const company = await upsertCompany(job.companyName);

    const result = await db.job.upsert({
      where: {
        source_externalId: { source: job.source, externalId: job.externalId },
      },
      update: {
        title: job.title,
        description: job.description,
        location: job.location,
        remote: job.remote,
        applyUrl: job.applyUrl,
        postedAt: job.postedAt,
        entryLevel: job.entryLevel,
        ...("salaryMin" in job ? { salaryMin: job.salaryMin, salaryMax: job.salaryMax } : {}),
      },
      create: {
        externalId: job.externalId,
        source: job.source,
        title: job.title,
        description: job.description,
        location: job.location,
        remote: job.remote,
        applyUrl: job.applyUrl,
        postedAt: job.postedAt,
        entryLevel: job.entryLevel,
        status: "live", // aggregated jobs go live immediately, no payment step
        paid: false,
        featured: false,
        companyId: company.id,
        ...("salaryMin" in job ? { salaryMin: job.salaryMin, salaryMax: job.salaryMax } : {}),
      },
    });

    // Prisma upsert doesn't tell us created-vs-updated directly; cheap check:
    result.createdAt.getTime() === result.updatedAt.getTime() ? created++ : updated++;
  }

  console.log(`Done. ${created} new jobs, ${updated} refreshed.`);
  await db.$disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
