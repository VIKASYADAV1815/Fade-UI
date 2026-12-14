import type { CommentNode } from "./types";

export const SILK_EASE = [0.22, 1, 0.36, 1] as const;

export const USER_AVATAR =
  "https://i.postimg.cc/3xgQH76g/Whats-App-Image-2026-02-19-at-8-23-43-PM.jpg";

export const ALEX_AVATAR =
  "https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=120&auto=format&fit=crop&crop=faces";

export const QUICK_EMOJIS = ["❤️", "🔥", "👍", "🚀"] as const;

export const LIVE_REPLIES = [
  "Love that call — pushing the tweak right now.",
  "Just checked on dark mode, looks super clean.",
  "Agreed, shipping this in the next build.",
];

export const INITIAL_COMMENTS: CommentNode[] = [
  {
    id: "c-1",
    author: "Sarah Chen",
    role: "Design",
    avatar:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&auto=format&fit=crop&crop=faces",
    content: "Tighter vertical rhythm feels way sharper. Love the contrast.",
    time: "2h",
    reactions: [
      { emoji: "❤️", count: 14, reacted: false },
      { emoji: "🔥", count: 4, reacted: true },
    ],
    replies: [
      {
        id: "c-2",
        author: "Alex Morgan",
        role: "Eng",
        avatar: ALEX_AVATAR,
        content: "Spring timing on nested replies feels instant.",
        time: "1h",
        reactions: [{ emoji: "👍", count: 5, reacted: false }],
      },
    ],
  },
  {
    id: "c-3",
    author: "James Wilson",
    avatar:
      "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120&auto=format&fit=crop&crop=faces",
    content: "Ready to ship v2.4 once the keyboard ripple merges.",
    time: "38m",
    reactions: [{ emoji: "🚀", count: 6, reacted: false }],
  },
];
