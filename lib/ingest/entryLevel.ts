// Heuristic entry-level filter. None of the source APIs expose a reliable
// "experience level" field, so we filter on title + description signals.
// Tune these lists as you see false positives/negatives in production.

const POSITIVE_TITLE_SIGNALS = [
  "entry level",
  "entry-level",
  "new grad",
  "new graduate",
  "graduate program",
  "junior",
  "associate",
  "intern",
  "internship",
  "trainee",
  "apprentice",
  "campus",
  "early career",
  "early talent",
];

const NEGATIVE_TITLE_SIGNALS = [
  "senior",
  "sr.",
  "staff",
  "principal",
  "lead",
  "director",
  "vp",
  "vice president",
  "head of",
  "manager",
  "chief",
];

const NEGATIVE_DESCRIPTION_SIGNALS = [
  /\b(\d+)\+?\s*(?:to\s*\d+\s*)?years? of experience\b/i,
  /minimum of\s*\d+\s*years/i,
];

export function looksEntryLevel(title: string, description: string): boolean {
  const t = title.toLowerCase();

  if (NEGATIVE_TITLE_SIGNALS.some((s) => t.includes(s))) return false;

  if (POSITIVE_TITLE_SIGNALS.some((s) => t.includes(s))) return true;

  // Fall back to scanning the description for an explicit years-of-experience
  // requirement. If it demands 2+ years, it's not entry level regardless of
  // what the title says.
  const yearsMatch = description.match(/(\d+)\+?\s*years? of experience/i);
  if (yearsMatch) {
    const years = parseInt(yearsMatch[1], 10);
    return years <= 1;
  }

  // No signal either way — exclude by default. Better to under-include than
  // to fill the entry-level feed with senior roles.
  return false;
}
