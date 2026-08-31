export default function PostAJobSuccessPage() {
  return (
    <main className="mx-auto max-w-xl px-6 py-24 text-center">
      <h1 className="font-display text-3xl font-semibold text-ink">
        You&apos;re live 🎓
      </h1>
      <p className="mt-3 text-ink/70">
        Your job is now posted. It can take a minute for payment
        confirmation to process — refresh the homepage shortly if you don't
        see it yet.
      </p>
      <a
        href="/"
        className="mt-8 inline-block rounded-full bg-ink px-6 py-3 font-medium text-paper hover:bg-launch transition-colors"
      >
        View the job feed
      </a>
    </main>
  );
}
