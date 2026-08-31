import { looksEntryLevel } from "./entryLevel";
import type { NormalizedJobBase } from "./types";

// Greenhouse exposes a free, unauthenticated public API per company board:
//   https://boards-api.greenhouse.io/v1/boards/{board_token}/jobs?content=true
// The board_token is whatever slug the company uses in their careers URL,
// e.g. careers.gohandshake.com uses "handshake".
//
// Add board tokens for companies known to hire new grads. Start small and
// expand this list — it's the cheapest, most reliable data source you have
// since it's first-party (no ToS risk, no rate-limit surprises).
export const GREENHOUSE_BOARD_TOKENS = [
  "stripe",
  "airbnb",
  "doordash",
  "robinhood",
  "asana",
  "figma",
  "gitlab",
  "notion",
  "dropbox",
];

export interface RawGreenhouseJob {
  id: number;
  title: string;
  absolute_url: string;
  location: { name: string };
  content: string; // HTML job description
  updated_at: string;
}

export interface NormalizedJob extends NormalizedJobBase {
  source: "greenhouse";
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

export async function fetchGreenhouseBoard(
  boardToken: string
): Promise<NormalizedJob[]> {
  const url = `https://boards-api.greenhouse.io/v1/boards/${boardToken}/jobs?content=true`;
  const res = await fetch(url);

  if (!res.ok) {
    console.warn(`Greenhouse fetch failed for ${boardToken}: ${res.status}`);
    return [];
  }

  const data = (await res.json()) as { jobs: RawGreenhouseJob[] };

  return data.jobs
    .map((job): NormalizedJob => {
      const description = stripHtml(job.content);
      return {
        externalId: String(job.id),
        source: "greenhouse",
        title: job.title,
        description,
        location: job.location?.name ?? null,
        remote: /remote/i.test(job.location?.name ?? ""),
        applyUrl: job.absolute_url,
        postedAt: job.updated_at ? new Date(job.updated_at) : null,
        entryLevel: looksEntryLevel(job.title, description),
        companyName: boardToken,
      };
    })
    .filter((job) => job.entryLevel);
}

export async function fetchAllGreenhouseBoards(): Promise<NormalizedJob[]> {
  const results = await Promise.allSettled(
    GREENHOUSE_BOARD_TOKENS.map(fetchGreenhouseBoard)
  );

  return results
    .filter((r): r is PromiseFulfilledResult<NormalizedJob[]> => r.status === "fulfilled")
    .flatMap((r) => r.value);
}
