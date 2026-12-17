import { AiCodeReviewer } from "@/registry/blocks/ai-code-reviewer/ai-code-reviewer";

export default function AiCodeReviewerPage() {
  return (
    <div className="min-h-screen bg-[var(--background)] py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-medium tracking-[-0.028em] mb-3">
            AI Code Reviewer
          </h1>
          <p className="text-[15px] text-[var(--muted-foreground)] leading-relaxed max-w-2xl mx-auto">
            Real-time code quality analysis with shimmer effects, pixel dispersion, 
            and interactive suggestions powered by AI.
          </p>
        </div>

        <AiCodeReviewer />

        <div className="mt-12 pt-8 border-t border-[var(--border)]">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
            <div>
              <div className="text-2xl font-medium mb-1">4 Categories</div>
              <div className="text-[13px] text-[var(--muted-foreground)]">
                Security, Performance, Bugs & Style
              </div>
            </div>
            <div>
              <div className="text-2xl font-medium mb-1">Real-time</div>
              <div className="text-[13px] text-[var(--muted-foreground)]">
                Instant analysis with progressive reveal
              </div>
            </div>
            <div>
              <div className="text-2xl font-medium mb-1">Interactive</div>
              <div className="text-[13px] text-[var(--muted-foreground)]">
                Click to view fixes & dismiss issues
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
