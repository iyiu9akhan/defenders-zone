"use client"

import Link from "next/link"

interface ErrorPageProps {
  reset: () => void
}

// Minimal friendly error boundary for unexpected API or runtime errors
export default function ErrorPage({ reset }: ErrorPageProps) {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center justify-center px-4 py-20 text-center">
      <span className="rounded-full bg-brand-soft px-3 py-1 text-xs font-bold text-brand uppercase">
        Error
      </span>
      <h1 className="mt-3 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
        Something went wrong
      </h1>
      <p className="font-secondary mt-2 text-sm text-muted-foreground">
        We could not load this page right now. Please try again.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="inline-flex min-h-11 items-center justify-center rounded-xl bg-brand px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark"
        >
          Try again
        </button>
        <Link
          href="/"
          className="inline-flex min-h-11 items-center justify-center rounded-xl border border-border bg-white px-6 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-ink/40"
        >
          Go home
        </Link>
      </div>
    </div>
  )
}
