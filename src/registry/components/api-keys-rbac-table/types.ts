export type KeyEnvironment = "production" | "staging" | "ci";

export type RbacRole = "Admin" | "Developer" | "Read-Only" | "Deploy";

export type ScopePermission = "read" | "write" | "billing" | "webhooks" | "deploy";

export type AccessTabId = "tokens" | "rbac";

export interface ApiTokenRow {
  id: string;
  name: string;
  prefix: string;
  secretTail: string;
  fullToken: string;
  env: KeyEnvironment;
  role: RbacRole;
  scopes: ScopePermission[];
  lastUsed: string;
  expiresLabel: string;
  requests24h: string;
  quotaPct: number;
  quotaLimitLabel: string;
  regionTag: string;
  ownerName: string;
  ownerInitials: string;
  ownerAvatarUrl?: string;
  ownerColor: string;
  ipWhitelist: string;
}

export interface RbacMemberRow {
  id: string;
  name: string;
  email: string;
  title: string;
  initials: string;
  avatarUrl?: string;
  avatarColor: string;
  role: RbacRole;
  ssoVerified: boolean;
  mfaEnabled: boolean;
  lastActive: string;
  keysOwned: number;
}

export interface ApiKeysRbacTableProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  compact?: boolean;
}
