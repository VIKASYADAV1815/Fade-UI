"use client";

import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronRight,
  Copy,
  File,
  FileCode,
  FileImage,
  FileJson,
  Folder,
  FolderOpen,
  GitBranch,
  Pencil,
  Plus,
} from "lucide-react";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

const SILK_EASE = [0.22, 1, 0.36, 1] as const;

type FileType = "folder" | "file";
type FileExt = "ts" | "tsx" | "css" | "json" | "png" | "svg" | "md";

interface FileNode {
  id: string;
  name: string;
  type: FileType;
  ext?: FileExt;
  snippet?: string;
  children?: FileNode[];
  isOpen?: boolean;
}

export interface InteractiveFileTreeProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
}

const INITIAL_FILES: FileNode[] = [
  {
    id: "1",
    name: "components",
    type: "folder",
    isOpen: true,
    children: [
      {
        id: "1-1",
        name: "Button.tsx",
        type: "file",
        ext: "tsx",
        snippet: "export function Button({ variant = 'primary' })",
      },
      {
        id: "1-2",
        name: "Input.tsx",
        type: "file",
        ext: "tsx",
        snippet: "export const Input = forwardRef<HTMLInputElement>(...)",
      },
      {
        id: "1-3",
        name: "Card.tsx",
        type: "file",
        ext: "tsx",
        snippet: "export function Card({ elevated = true, children })",
      },
    ],
  },
  {
    id: "2",
    name: "styles",
    type: "folder",
    isOpen: true,
    children: [
      {
        id: "2-1",
        name: "globals.css",
        type: "file",
        ext: "css",
        snippet: "@theme inline { --font-sans: 'Inter', sans-serif; }",
      },
    ],
  },
  {
    id: "3",
    name: "utils",
    type: "folder",
    isOpen: false,
    children: [
      {
        id: "3-1",
        name: "cn.ts",
        type: "file",
        ext: "ts",
        snippet: "export const cn = (...c: ClassValue[]) => twMerge(clsx(c))",
      },
      {
        id: "3-2",
        name: "spring.ts",
        type: "file",
        ext: "ts",
        snippet: "export const SPRING = { stiffness: 360, damping: 28 }",
      },
    ],
  },
  {
    id: "4",
    name: "package.json",
    type: "file",
    ext: "json",
    snippet: '{ "name": "fade-ui", "version": "2.4.0" }',
  },
  {
    id: "5",
    name: "README.md",
    type: "file",
    ext: "md",
    snippet: "# Fade UI · Fading-first React primitives",
  },
];

function FileIcon({ ext }: { ext?: FileExt }) {
  switch (ext) {
    case "tsx":
      return <FileCode className="size-3 text-[#3b82f6]" strokeWidth={1.9} />;
    case "ts":
      return <FileCode className="size-3 text-[#2563eb]" strokeWidth={1.9} />;
    case "css":
      return <FileCode className="size-3 text-[#0ea5e9]" strokeWidth={1.9} />;
    case "json":
      return <FileJson className="size-3 text-[#eab308]" strokeWidth={1.9} />;
    case "png":
    case "svg":
      return <FileImage className="size-3 text-[#8b5cf6]" strokeWidth={1.9} />;
    default:
      return (
        <File className="size-3 text-muted-foreground/75" strokeWidth={1.9} />
      );
  }
}

function FileTreeItem({
  node,
  depth = 0,
  treeId,
  activeId,
  hoveredId,
  renamingId,
  onHover,
  onToggle,
  onSelect,
  onStartRename,
  onCommitRename,
  onQuickAddFile,
  onCopyPath,
  parentPath,
}: {
  node: FileNode;
  depth?: number;
  treeId: string;
  activeId: string | null;
  hoveredId: string | null;
  renamingId: string | null;
  onHover: (id: string | null) => void;
  onToggle: (id: string) => void;
  onSelect: (id: string) => void;
  onStartRename: (id: string) => void;
  onCommitRename: (id: string, nextName: string) => void;
  onQuickAddFile: (folderId: string) => void;
  onCopyPath: (path: string) => void;
  parentPath: string;
}) {
  const [draftName, setDraftName] = useState(node.name);
  const isSelected = activeId === node.id;
  const isHovered = hoveredId === node.id;
  const isRenaming = renamingId === node.id;
  const fullPath = parentPath ? `${parentPath}/${node.name}` : node.name;

  useEffect(() => {
    setDraftName(node.name);
  }, [node.name, isRenaming]);

  return (
    <div className="relative">
      <div
        role="button"
        tabIndex={-1}
        onMouseEnter={() => onHover(node.id)}
        onClick={(e) => {
          e.stopPropagation();
          if (node.type === "folder") onToggle(node.id);
          onSelect(node.id);
        }}
        onDoubleClick={(e) => {
          e.stopPropagation();
          if (node.type === "file") onStartRename(node.id);
        }}
        style={{ paddingLeft: `${depth * 12 + 8}px` }}
        className={cn(
          "group relative flex h-[26px] cursor-pointer items-center gap-1.5 rounded-[6px] pr-1.5 text-[11.5px] transition-colors select-none",
          isSelected ? "text-foreground" : "text-muted-foreground hover:text-foreground"
        )}
      >
        {/* Magnetic Gliding Hover Spotlight */}
        {isHovered && !isSelected && (
          <motion.span
            layoutId={`${treeId}-hover`}
            transition={{ type: "spring", stiffness: 460, damping: 36 }}
            className="pointer-events-none absolute inset-0 rounded-[6px] bg-black/[0.03] dark:bg-white/[0.04]"
          />
        )}

        {/* Active Gliding Pill */}
        {isSelected && (
          <motion.span
            layoutId={`${treeId}-active`}
            transition={{ type: "spring", stiffness: 420, damping: 34 }}
            className="pointer-events-none absolute inset-0 rounded-[6px] bg-black/[0.055] dark:bg-white/[0.08]"
          />
        )}

        <span className="relative z-10 flex w-3 shrink-0 items-center justify-center opacity-65">
          {node.type === "folder" ? (
            <motion.span
              animate={{ rotate: node.isOpen ? 90 : 0 }}
              transition={{ type: "spring", stiffness: 360, damping: 26 }}
              className="inline-flex"
            >
              <ChevronRight className="size-2.5" strokeWidth={2.2} />
            </motion.span>
          ) : null}
        </span>

        <span className="relative z-10 shrink-0">
          {node.type === "folder" ? (
            node.isOpen ? (
              <FolderOpen className="size-3 text-[#3b82f6]" strokeWidth={1.9} />
            ) : (
              <Folder className="size-3 text-[#3b82f6]" strokeWidth={1.9} />
            )
          ) : (
            <FileIcon ext={node.ext} />
          )}
        </span>

        {isRenaming ? (
          <input
            autoFocus
            value={draftName}
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => setDraftName(e.target.value)}
            onBlur={() => onCommitRename(node.id, draftName)}
            onKeyDown={(e) => {
              if (e.key === "Enter") onCommitRename(node.id, draftName);
              if (e.key === "Escape") onCommitRename(node.id, node.name);
            }}
            className="relative z-10 h-5 flex-1 rounded-[4px] border border-[#2563eb]/50 bg-white px-1 text-[11.5px] font-medium text-foreground outline-none dark:bg-[#1a1a22]"
          />
        ) : (
          <span
            className={cn(
              "relative z-10 flex-1 truncate",
              isSelected ? "font-medium text-foreground" : "font-normal"
            )}
          >
            {node.name}
          </span>
        )}

        {!isRenaming && (
          <div className="relative z-10 flex items-center gap-0.5 opacity-0 transition-opacity duration-150 group-hover:opacity-100">
            {node.type === "folder" ? (
              <button
                type="button"
                title="Add file"
                onClick={(e) => {
                  e.stopPropagation();
                  onQuickAddFile(node.id);
                }}
                className="grid size-4.5 cursor-pointer place-items-center rounded-[4px] text-muted-foreground hover:bg-black/[0.06] hover:text-foreground dark:hover:bg-white/[0.1]"
              >
                <Plus className="size-2.5" />
              </button>
            ) : (
              <>
                <button
                  type="button"
                  title="Rename (or double-click)"
                  onClick={(e) => {
                    e.stopPropagation();
                    onStartRename(node.id);
                  }}
                  className="grid size-4.5 cursor-pointer place-items-center rounded-[4px] text-muted-foreground hover:bg-black/[0.06] hover:text-foreground dark:hover:bg-white/[0.1]"
                >
                  <Pencil className="size-2.5" />
                </button>
                <button
                  type="button"
                  title="Copy path"
                  onClick={(e) => {
                    e.stopPropagation();
                    onCopyPath(fullPath);
                  }}
                  className="grid size-4.5 cursor-pointer place-items-center rounded-[4px] text-muted-foreground hover:bg-black/[0.06] hover:text-foreground dark:hover:bg-white/[0.1]"
                >
                  <Copy className="size-2.5" />
                </button>
              </>
            )}
          </div>
        )}
      </div>

      <AnimatePresence initial={false}>
        {node.type === "folder" && node.isOpen && node.children && (
          <motion.div
            initial={{ height: 0, opacity: 0, filter: "blur(2px)" }}
            animate={{ height: "auto", opacity: 1, filter: "blur(0px)" }}
            exit={{ height: 0, opacity: 0, filter: "blur(2px)" }}
            transition={{ duration: 0.24, ease: SILK_EASE }}
            className="relative overflow-hidden"
          >
            <span
              aria-hidden="true"
              style={{ left: `${depth * 12 + 13}px` }}
              className="pointer-events-none absolute bottom-1 top-1 w-px bg-black/[0.065] dark:bg-white/[0.08]"
            />
            {node.children.map((child) => (
              <FileTreeItem
                key={child.id}
                node={child}
                depth={depth + 1}
                treeId={treeId}
                activeId={activeId}
                hoveredId={hoveredId}
                renamingId={renamingId}
                onHover={onHover}
                onToggle={onToggle}
                onSelect={onSelect}
                onStartRename={onStartRename}
                onCommitRename={onCommitRename}
                onQuickAddFile={onQuickAddFile}
                onCopyPath={onCopyPath}
                parentPath={fullPath}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function InteractiveFileTree({
  className,
  soundEnabled = true,
  interactive = true,
}: InteractiveFileTreeProps) {
  const treeId = useId();
  const [files, setFiles] = useState<FileNode[]>(INITIAL_FILES);
  const [activeId, setActiveId] = useState<string | null>("1-1");
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [copiedPath, setCopiedPath] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef(1);

  const toggleFolder = (id: string, nodes: FileNode[]): FileNode[] =>
    nodes.map((node) => {
      if (node.id === id) return { ...node, isOpen: !node.isOpen };
      if (node.children) {
        return { ...node, children: toggleFolder(id, node.children) };
      }
      return node;
    });

  const renameNode = (id: string, nextName: string, nodes: FileNode[]): FileNode[] =>
    nodes.map((node) => {
      if (node.id === id) return { ...node, name: nextName };
      if (node.children) {
        return { ...node, children: renameNode(id, nextName, node.children) };
      }
      return node;
    });

  const handleToggle = (id: string) => {
    if (soundEnabled) playSound("tick");
    setFiles((prev) => toggleFolder(id, prev));
  };

  const handleSelect = (id: string) => {
    if (soundEnabled) playSound("tick");
    setActiveId(id);
  };

  const handleCommitRename = (id: string, raw: string) => {
    const clean = raw.trim();
    if (clean) {
      if (soundEnabled) playSound("copy");
      setFiles((prev) => renameNode(id, clean, prev));
    }
    setRenamingId(null);
  };

  const handleQuickAddFile = (folderId: string) => {
    if (soundEnabled) playSound("copy");
    const n = counterRef.current++;
    const newId = `new-${Date.now()}`;
    const newFile: FileNode = {
      id: newId,
      name: `Module${n}.tsx`,
      type: "file",
      ext: "tsx",
      snippet: `export function Module${n}() { return null; }`,
    };

    const insert = (nodes: FileNode[]): FileNode[] =>
      nodes.map((node) => {
        if (node.id === folderId) {
          return {
            ...node,
            isOpen: true,
            children: [...(node.children ?? []), newFile],
          };
        }
        if (node.children) return { ...node, children: insert(node.children) };
        return node;
      });

    setFiles((prev) => insert(prev));
    setActiveId(newId);
    setRenamingId(newId);
  };

  const handleCopyPath = (path: string) => {
    if (soundEnabled) playSound("copy");
    navigator.clipboard?.writeText(path).catch(() => {});
    setCopiedPath(path);
    window.setTimeout(() => setCopiedPath(null), 1500);
  };

  const visibleNodes = useMemo(() => {
    const flatten = (
      nodes: FileNode[],
      parent = ""
    ): { node: FileNode; path: string }[] =>
      nodes.reduce(
        (acc, node) => {
          const path = parent ? `${parent}/${node.name}` : node.name;
          acc.push({ node, path });
          if (node.isOpen && node.children) {
            acc.push(...flatten(node.children, path));
          }
          return acc;
        },
        [] as { node: FileNode; path: string }[]
      );
    return flatten(files);
  }, [files]);

  useEffect(() => {
    if (!interactive) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (document.activeElement !== containerRef.current || renamingId) return;
      const idx = visibleNodes.findIndex((item) => item.node.id === activeId);

      if (e.key === "ArrowDown") {
        e.preventDefault();
        const next = visibleNodes[idx + 1];
        if (next) handleSelect(next.node.id);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        const prev = visibleNodes[idx - 1];
        if (prev) handleSelect(prev.node.id);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        const cur = visibleNodes[idx]?.node;
        if (cur?.type === "folder" && !cur.isOpen) handleToggle(cur.id);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        const cur = visibleNodes[idx]?.node;
        if (cur?.type === "folder" && cur.isOpen) handleToggle(cur.id);
      } else if (e.key === "Enter") {
        e.preventDefault();
        const cur = visibleNodes[idx]?.node;
        if (cur?.type === "folder") handleToggle(cur.id);
        else if (cur) setRenamingId(cur.id);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [interactive, activeId, visibleNodes, renamingId]);

  const activeEntry = visibleNodes.find((v) => v.node.id === activeId);

  return (
    /* Concentric Explorer Tray — Borderless #141416 Dark Surface */
    <div
      ref={containerRef}
      tabIndex={0}
      onMouseLeave={() => setHoveredId(null)}
      className={cn(
        "mx-auto flex w-full max-w-[290px] flex-col rounded-[14px] border border-black/[0.08] bg-[#f2f2f4] p-[3px] font-sans shadow-[0_1px_2px_rgba(15,23,42,0.03),0_12px_30px_-16px_rgba(15,23,42,0.09)] outline-none focus-visible:ring-2 focus-visible:ring-foreground/20 dark:border-transparent dark:bg-[#0e0e10] dark:shadow-none",
        className
      )}
    >
      {/* Top Strip */}
      <div className="flex items-center justify-between px-2.5 py-1.5">
        <div className="flex items-center gap-1.5">
          <span className="text-[11.5px] font-medium tracking-[-0.015em] text-foreground">
            Explorer
          </span>
          <span className="inline-flex items-center gap-0.5 rounded-[4px] bg-black/[0.05] px-1.5 py-[1px] text-[9.5px] font-medium text-muted-foreground dark:bg-white/[0.07]">
            <GitBranch className="size-2.5" />
            main
          </span>
        </div>
        <span className="text-[9.5px] text-muted-foreground/60">
          2× click rename
        </span>
      </div>

      {/* Elevated Inner Tree Card (#141416 borderless dark) */}
      <div className="overflow-hidden rounded-[11px] border border-black/[0.065] bg-white p-1.5 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_4px_14px_-6px_rgba(15,23,42,0.07)] dark:border-transparent dark:bg-[#141416] dark:shadow-none">
        {files.map((node) => (
          <FileTreeItem
            key={node.id}
            node={node}
            treeId={treeId}
            activeId={activeId}
            hoveredId={hoveredId}
            renamingId={renamingId}
            onHover={setHoveredId}
            onToggle={handleToggle}
            onSelect={handleSelect}
            onStartRename={(id) => {
              if (soundEnabled) playSound("tick");
              setRenamingId(id);
            }}
            onCommitRename={handleCommitRename}
            onQuickAddFile={handleQuickAddFile}
            onCopyPath={handleCopyPath}
            parentPath=""
          />
        ))}
      </div>

      {/* Live Morphing File Peek Footer */}
      <div className="px-2.5 py-1.5">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={copiedPath ?? activeEntry?.node.id ?? "idle"}
            initial={{ opacity: 0, y: 3, filter: "blur(2px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -3, filter: "blur(2px)" }}
            transition={{ duration: 0.18, ease: SILK_EASE }}
          >
            <div className="truncate text-[10px] font-medium text-foreground/85">
              {copiedPath ? `Copied ${copiedPath}` : activeEntry?.path}
            </div>
            {!copiedPath && activeEntry?.node.snippet && (
              <div className="mt-0.5 truncate text-[10px] text-muted-foreground/70">
                {activeEntry.node.snippet}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
