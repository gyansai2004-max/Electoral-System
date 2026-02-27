// Types for the Government Online Voting System

export type UserRole = "voter" | "blo" | "admin";

export type ElectionStatus = "upcoming" | "active" | "closed";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  verified: boolean;
  constituency: string;
  hasVoted: boolean;
  createdAt: string;
  voterId?: string;
  phone?: string;
  aadhaarLast4?: string;
}

export interface Election {
  id: string;
  title: string;
  startTime: string;
  endTime: string;
  status: ElectionStatus;
  description?: string;
  constituencies: string[];
  isLocked: boolean;
}

export interface Candidate {
  id: string;
  name: string;
  party: string;
  symbol: string;
  constituency: string;
  electionId: string;
  photoUrl?: string;
}

export interface Vote {
  id: string;
  encryptedVoteData: string;
  electionId: string;
  constituency: string;
  timestamp: string;
}

export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  action: string;
  timestamp: string;
  metadata: string;
  role: UserRole;
}

export interface VoterRegistration {
  id: string;
  name: string;
  email: string;
  constituency: string;
  status: "pending" | "approved" | "rejected";
  submittedAt: string;
  documentType: string;
}

export interface ConstituencyStats {
  constituency: string;
  totalVoters: number;
  votedCount: number;
  pendingVerification: number;
}
