import { looksEntryLevel } from "./entryLevel";
import type { NormalizedJobBase } from "./types";

// Adzuna's public API is built for exactly this use case (third-party job
// aggregators). Free tier: 250 calls/month at time of writing — plenty for
// a daily cron ingest job. Sign up at https://developer.adzuna.com/ for
// ADZUNA_APP_ID and ADZUNA_APP_KEY.
const ADZUNA_APP_ID = process.env.ADZUNA_APP_ID;
const ADZUNA_APP_KEY = process.env.ADZUNA_APP_KEY;

interface RawAdzunaJob {
  id: string;
  title: string;
  description: string;
  redirect_url: string;
  location: { display_name: string };
  company: { display_name: string };
  created: string;
  salary_min?: number;
  salary_max?: number;
}

export interface NormalizedJob extends NormalizedJobBase {
  source: "adzuna";
  salaryMin: number | null;
  salaryMax: number | null;
}

// what=... narrows results server-side; we still re-check with looksEntryLevel
// since Adzuna's keyword match is loose.
const SEARCH_TERMS = ["entry level", "new grad", "junior", "graduate program"];

export async function fetchAdzunaJobs(
  country = "us",
  page = 1
): Promise<NormalizedJob[]> {
  if (!ADZUNA_APP_ID || !ADZUNA_APP_KEY) {
    console.warn("Adzuna credentials not set — skipping Adzuna ingest.");
    return [];
  }

  const results: NormalizedJob[] = [];

  for (const term of SEARCH_TERMS) {
    const url = new URL(
      `https://api.adzuna.com/v1/api/jobs/${country}/search/${page}`
    );
    url.searchParams.set("app_id", ADZUNA_APP_ID);
    url.searchParams.set("app_key", ADZUNA_APP_KEY);
    url.searchParams.set("what", term);
    url.searchParams.set("results_per_page", "50");
    url.searchParams.set("content-type", "application/json");

    const res = await fetch(url.toString());
    if (!res.ok) {
      console.warn(`Adzuna fetch failed for "${term}": ${res.status}`);
      continue;
    }

    const data = (await res.json()) as { results: RawAdzunaJob[] };

    for (const job of data.results) {
      if (!looksEntryLevel(job.title, job.description)) continue;

      results.push({
        externalId: job.id,
        source: "adzuna",
        title: job.title,
        description: job.description,
        location: job.location?.display_name ?? null,
        remote: /remote/i.test(job.location?.display_name ?? ""),
        applyUrl: job.redirect_url,
        postedAt: job.created ? new Date(job.created) : null,
        entryLevel: true,
        companyName: job.company?.display_name ?? "Unknown",
        salaryMin: job.salary_min ?? null,
        salaryMax: job.salary_max ?? null,
      });
    }
  }

  // De-dupe across search terms (a job can match "junior" and "new grad" both)
  const seen = new Set<string>();
  return results.filter((j) => {
    if (seen.has(j.externalId)) return false;
    seen.add(j.externalId);
    return true;
  });
}
