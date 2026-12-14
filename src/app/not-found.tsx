import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center px-6 text-center">
      <p className="text-xs font-medium text-muted-foreground tabular-nums">404</p>
      <h1 className="mt-2 text-2xl font-medium tracking-tight">Page not found</h1>
      <p className="mt-2 text-[13px] text-muted-foreground">
        The component or route you are looking for does not exist.
      </p>
      <Link href="/" className="btn-primary mt-6">
        Back to studio
      </Link>
    </main>
  );
}
