export interface Reaction {
  emoji: string;
  count: number;
  reacted: boolean;
}

export interface CommentNode {
  id: string;
  author: string;
  role?: string;
  avatar: string;
  content: string;
  time: string;
  reactions: Reaction[];
  isFresh?: boolean;
  replies?: CommentNode[];
}

export interface CommentThreadProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
}
