type JobCardProps = {
  id: string;
  title: string;
  companyName: string;
  location: string | null;
  remote: boolean;
  postedAt: Date | null;
  avgRating: number;
  featured?: boolean;
};

function timeAgo(date: Date | null): string {
  if (!date) return "";
  const days = Math.floor((Date.now() - date.getTime()) / 86_400_000);
  if (days <= 0) return "today";
  if (days === 1) return "1 day ago";
  return `${days} days ago`;
}

export function JobCard({
  id,
  title,
  companyName,
  location,
  remote,
  postedAt,
  avgRating,
  featured = false,
}: JobCardProps) {
  return (
    <a
      href={`/jobs/${id}`}
      className={`group flex flex-col gap-2 border-b border-ink/10 py-6 first:pt-0 hover:bg-ink/[0.02] px-3 -mx-3 rounded-lg transition-colors ${
        featured ? "bg-cap/[0.06] border-cap/20" : ""
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          {featured && (
            <span className="mb-1 inline-block text-xs font-medium text-cap">
              Featured
            </span>
          )}
          <h3 className="font-display text-xl font-semibold text-ink group-hover:text-launch">
            {title}
          </h3>
          <p className="mt-1 text-sm text-ink/70">
            {companyName}
            {location ? ` · ${location}` : ""}
            {remote ? " · Remote" : ""}
          </p>
        </div>
        {avgRating > 0 && (
          <span className="shrink-0 rounded-full bg-sprout/10 px-2.5 py-1 text-xs font-medium text-sprout">
            {avgRating.toFixed(1)} ★ from new hires
          </span>
        )}
      </div>
      <div className="flex items-center gap-3 text-xs text-ink/50">
        <span className="rounded-full bg-cap/15 px-2 py-0.5 font-medium text-ink/80">
          Entry level
        </span>
        <span>{timeAgo(postedAt)}</span>
      </div>
    </a>
  );
}
