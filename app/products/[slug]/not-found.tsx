import Link from "next/link"

export default function ProductNotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center justify-center px-4 py-20 text-center">
      <span className="rounded-full bg-brand-soft px-3 py-1 text-xs font-bold text-brand uppercase">
        404
      </span>
      <h1 className="mt-3 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
        Sock not found
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        The product you&apos;re looking for isn&apos;t available or may have moved.
      </p>
      <Link
        href="/#products"
        className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl bg-brand px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark"
      >
        Browse all socks
      </Link>
    </div>
  )
}
