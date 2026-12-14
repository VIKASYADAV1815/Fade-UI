"use client";

import { AlertTriangle, Compass, FileCode2, Rocket, ShieldCheck, Terminal, Wrench } from "lucide-react";
import type { StateNodeId } from "./types";

export function StateGlyph({
  id,
  color,
  isHealing,
  isError,
}: {
  id: StateNodeId;
  color: string;
  isHealing?: boolean;
  isError?: boolean;
}) {
  const activeCol = isError || isHealing ? "#e11d48" : color;
  const cls = "size-3 shrink-0";
  if (isError) {
    return <AlertTriangle className={cls} style={{ color: activeCol }} strokeWidth={2.1} />;
  }
  if (isHealing) {
    return <Wrench className={cls} style={{ color: activeCol }} strokeWidth={2} />;
  }
  switch (id) {
    case "index":
      return <FileCode2 className={cls} style={{ color: activeCol }} strokeWidth={1.9} />;
    case "plan":
      return <Compass className={cls} style={{ color: activeCol }} strokeWidth={1.9} />;
    case "patch":
      return <Terminal className={cls} style={{ color: activeCol }} strokeWidth={1.9} />;
    case "verify":
      return <ShieldCheck className={cls} style={{ color: activeCol }} strokeWidth={1.9} />;
    case "promote":
      return <Rocket className={cls} style={{ color: activeCol }} strokeWidth={1.9} />;
  }
}
