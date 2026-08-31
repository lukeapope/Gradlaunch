"use client";

import { useState } from "react";
import { TIERS, type TierId } from "@/lib/pricing";

export default function PostAJobPage() {
  const [tier, setTier] = useState<TierId>("standard");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const form = new FormData(e.currentTarget);
    const payload = {
      companyName: form.get("companyName"),
      title: form.get("title"),
      description: form.get("description"),
      location: form.get("location"),
      remote: form.get("remote") === "on",
      applyUrl: form.get("applyUrl"),
      contactEmail: form.get("contactEmail"),
      tier,
    };

    try {
      const createRes = await fetch("/api/jobs/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const created = await createRes.json();
      if (!createRes.ok) throw new Error(created.error ?? "Something went wrong.");

      const checkoutRes = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId: created.jobId, tier }),
      });
      const checkout = await checkoutRes.json();
      if (!checkoutRes.ok) throw new Error(checkout.error ?? "Checkout failed.");

      window.location.href = checkout.url;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto max-w-2xl px-6 py-16">
      <h1 className="font-display text-4xl font-semibold text-ink">
        Post an entry-level job
      </h1>
      <p className="mt-3 text-ink/70">
        Your listing reaches job seekers actively looking for their first
        role — no senior-candidate noise to compete with.
      </p>

      {/* Pricing tiers */}
      <div className="mt-10 grid gap-4 sm:grid-cols-3">
        {Object.values(TIERS).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTier(t.id)}
            className={`text-left rounded-xl border p-4 transition-colors ${
              tier === t.id
                ? "border-cap bg-cap/10"
                : "border-ink/15 hover:border-ink/30"
            }`}
          >
            <p className="font-display text-lg font-semibold text-ink">
              {t.name}
            </p>
            <p className="mt-1 text-2xl font-semibold text-ink">
              ${t.priceUsd}
              {t.id === "subscription" && (
                <span className="text-sm font-normal text-ink/60">/mo</span>
              )}
            </p>
            <p className="mt-2 text-sm text-ink/60">{t.description}</p>
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="mt-10 space-y-5">
        <Field label="Company name" name="companyName" required />
        <Field label="Job title" name="title" required />
        <div>
          <label className="block text-sm font-medium text-ink mb-1">
            Job description
          </label>
          <textarea
            name="description"
            required
            rows={8}
            className="w-full rounded-lg border border-ink/20 px-3 py-2 text-ink focus-visible:outline-cap"
          />
        </div>
        <Field label="Location" name="location" />
        <label className="flex items-center gap-2 text-sm text-ink/80">
          <input type="checkbox" name="remote" className="rounded" />
          This role is remote
        </label>
        <Field
          label="Application URL"
          name="applyUrl"
          type="url"
          required
          placeholder="https://yourcompany.com/careers/role"
        />
        <Field
          label="Your email (for receipt + renewal reminders)"
          name="contactEmail"
          type="email"
          required
        />

        {error && <p className="text-sm text-clay">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="rounded-full bg-ink px-6 py-3 font-medium text-paper hover:bg-launch transition-colors disabled:opacity-50"
        >
          {submitting
            ? "Redirecting to checkout..."
            : `Continue to payment — $${TIERS[tier].priceUsd}${
                tier === "subscription" ? "/mo" : ""
              }`}
        </button>
      </form>
    </main>
  );
}

function Field({
  label,
  name,
  type = "text",
  required = false,
  placeholder,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-ink mb-1">
        {label}
      </label>
      <input
        type={type}
        name={name}
        required={required}
        placeholder={placeholder}
        className="w-full rounded-lg border border-ink/20 px-3 py-2 text-ink focus-visible:outline-cap"
      />
    </div>
  );
}
