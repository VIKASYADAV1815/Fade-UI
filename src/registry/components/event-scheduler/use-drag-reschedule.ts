"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Pointer-based drag and drop for event pills (mouse, pen and touch).
 * Drop targets are elements with `data-drop-day` inside a `data-drop-root`.
 */
export function useDragReschedule(onMove: (eventId: string, targetDate: Date) => void) {
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [overKey, setOverKey] = useState<string | null>(null);
  const cancel = useRef<(() => void) | null>(null);
  const move = useRef(onMove);
  move.current = onMove;

  useEffect(() => () => cancel.current?.(), []);

  const startDrag = (e: React.PointerEvent<HTMLElement>, eventId: string, label: string) => {
    if (e.button !== 0 || cancel.current) return;
    const root = e.currentTarget.closest("[data-drop-root]");
    const { pointerId, clientX: startX, clientY: startY } = e;
    let ghost: HTMLDivElement | null = null;
    let target: string | null = null;

    const onPointerMove = (ev: PointerEvent) => {
      if (ev.pointerId !== pointerId) return;
      if (!ghost) {
        if (Math.hypot(ev.clientX - startX, ev.clientY - startY) < 5) return;
        ghost = document.createElement("div");
        ghost.textContent = label;
        ghost.className =
          "pointer-events-none fixed left-0 top-0 z-[9999] max-w-[180px] truncate rounded-[7px] bg-neutral-900 px-2.5 py-1.5 text-[11px] font-medium text-white shadow-lg dark:bg-white dark:text-neutral-900";
        document.body.appendChild(ghost);
        document.body.style.userSelect = "none";
        setDraggingId(eventId);
      }
      ghost.style.transform = `translate(${ev.clientX + 10}px, ${ev.clientY + 8}px)`;
      const cell = document
        .elementFromPoint(ev.clientX, ev.clientY)
        ?.closest<HTMLElement>("[data-drop-day]");
      target = cell && root?.contains(cell) ? (cell.dataset.dropDay ?? null) : null;
      setOverKey(target);
    };

    const finish = () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerEnd);
      window.removeEventListener("pointercancel", onPointerEnd);
      ghost?.remove();
      document.body.style.userSelect = "";
      cancel.current = null;
      setDraggingId(null);
      setOverKey(null);
    };

    const onPointerEnd = (ev: PointerEvent) => {
      if (ev.pointerId !== pointerId) return;
      const dragged = ghost !== null;
      const dropped = ev.type === "pointerup" ? target : null;
      finish();
      if (!dragged) return;
      // the click that follows a drag must not open the event or the day
      const swallow = (click: MouseEvent) => {
        click.stopPropagation();
        click.preventDefault();
      };
      window.addEventListener("click", swallow, true);
      window.setTimeout(() => window.removeEventListener("click", swallow, true), 50);
      if (dropped) move.current(eventId, new Date(dropped));
    };

    cancel.current = finish;
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerEnd);
    window.addEventListener("pointercancel", onPointerEnd);
  };

  return { draggingId, overKey, startDrag };
}
