"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="flex min-h-screen items-center justify-center bg-[#f6f6f8] px-6 text-[#141416] antialiased dark:bg-[#101012] dark:text-[#f4f4f6]">
        <div className="max-w-md text-center">
          <p className="text-xs opacity-60 tabular-nums">500</p>
          <h1 className="mt-2 text-2xl font-medium tracking-tight">Something went wrong</h1>
          <button type="button" onClick={reset} className="btn-primary mt-5">
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
