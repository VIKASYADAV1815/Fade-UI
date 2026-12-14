"use client";

import { Code2, Compass, GitBranch, Globe, Shield, Terminal } from "lucide-react";
import { cn } from "@/lib/utils";
import type { AgentId } from "./types";

export function MatrixGlyph({ id, color }: { id: AgentId; color: string }) {
  const masks: Record<AgentId, number[]> = {
    architect: [1, 1, 0, 1, 1, 1, 0, 1, 0],
    indexer: [0, 1, 0, 1, 1, 1, 0, 1, 0],
    builder: [1, 0, 1, 1, 1, 1, 1, 0, 1],
    verifier: [0, 0, 1, 1, 0, 1, 0, 1, 0],
    auditor: [1, 1, 1, 1, 0, 1, 0, 1, 0],
    publisher: [0, 1, 1, 1, 1, 0, 1, 0, 1],
  };

  return (
    <span className="grid size-3.5 shrink-0 grid-cols-3 gap-[1.5px] p-[1px]">
      {masks[id].map((on, i) => (
        <span
          key={i}
          style={on ? { backgroundColor: color } : undefined}
          className={cn(
            "rounded-[1px]",
            !on && "bg-black/[0.08] dark:bg-white/[0.08]"
          )}
        />
      ))}
    </span>
  );
}

export function SpanToolIcon({ id }: { id: AgentId }) {
  const cls = "size-3 shrink-0 opacity-80";
  switch (id) {
    case "architect":
      return <Compass className={cls} strokeWidth={1.9} />;
    case "indexer":
      return <GitBranch className={cls} strokeWidth={1.9} />;
    case "builder":
      return <Code2 className={cls} strokeWidth={1.9} />;
    case "verifier":
      return <Terminal className={cls} strokeWidth={1.9} />;
    case "auditor":
      return <Shield className={cls} strokeWidth={1.9} />;
    case "publisher":
      return <Globe className={cls} strokeWidth={1.9} />;
  }
}
