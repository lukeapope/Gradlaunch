// Shared shape for a job pulled from any ingest source, before we tack on
// the source-specific "source" literal in each module. Keeping this
// separate avoids TypeScript intersection conflicts where two modules
// each try to narrow "source" to a different literal on the same type.
export interface NormalizedJobBase {
  externalId: string;
  title: string;
  description: string;
  location: string | null;
  remote: boolean;
  applyUrl: string;
  postedAt: Date | null;
  entryLevel: boolean;
  companyName: string;
}
