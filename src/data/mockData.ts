import { User, Election, Candidate, AuditLog, VoterRegistration, ConstituencyStats } from "@/types";

export const mockUsers: User[] = [
  {
    id: "v1",
    name: "Rajesh Kumar",
    email: "rajesh@example.com",
    role: "voter",
    verified: true,
    constituency: "Delhi-Central",
    hasVoted: false,
    createdAt: "2026-01-15",
    voterId: "DL/01/234/567890",
    phone: "9876543210",
  },
  {
    id: "v2",
    name: "Priya Sharma",
    email: "priya@example.com",
    role: "voter",
    verified: true,
    constituency: "Mumbai-South",
    hasVoted: true,
    createdAt: "2026-01-10",
    voterId: "MH/02/345/678901",
  },
  {
    id: "b1",
    name: "Anil Verma",
    email: "anil.blo@gov.in",
    role: "blo",
    verified: true,
    constituency: "Delhi-Central",
    hasVoted: false,
    createdAt: "2025-12-01",
  },
  {
    id: "a1",
    name: "Dr. Sunita Rao",
    email: "admin@eci.gov.in",
    role: "admin",
    verified: true,
    constituency: "National",
    hasVoted: false,
    createdAt: "2025-11-01",
  },
];

export const mockElections: Election[] = [
  {
    id: "e1",
    title: "General Election 2026",
    startTime: "2026-03-01T08:00:00",
    endTime: "2026-03-01T18:00:00",
    status: "active",
    description: "18th Lok Sabha General Elections",
    constituencies: ["Delhi-Central", "Mumbai-South", "Chennai-North", "Kolkata-East"],
    isLocked: false,
  },
  {
    id: "e2",
    title: "State Assembly Elections - Maharashtra",
    startTime: "2026-04-15T08:00:00",
    endTime: "2026-04-15T18:00:00",
    status: "upcoming",
    description: "Maharashtra Vidhan Sabha Elections",
    constituencies: ["Mumbai-South", "Pune-West", "Nagpur-Central"],
    isLocked: false,
  },
  {
    id: "e3",
    title: "Municipal Corporation Elections - Delhi",
    startTime: "2025-12-01T08:00:00",
    endTime: "2025-12-01T18:00:00",
    status: "closed",
    description: "Delhi MCD Elections 2025",
    constituencies: ["Delhi-Central", "Delhi-South", "Delhi-North"],
    isLocked: true,
  },
];

export const mockCandidates: Candidate[] = [
  { id: "c1", name: "Amit Singh", party: "National Democratic Party", symbol: "🪷", constituency: "Delhi-Central", electionId: "e1" },
  { id: "c2", name: "Neha Gupta", party: "Progressive Alliance", symbol: "✋", constituency: "Delhi-Central", electionId: "e1" },
  { id: "c3", name: "Vikram Patel", party: "People's Front", symbol: "🌾", constituency: "Delhi-Central", electionId: "e1" },
  { id: "c4", name: "Sunita Devi", party: "Independent", symbol: "⭐", constituency: "Delhi-Central", electionId: "e1" },
  { id: "c5", name: "Rahul Mehta", party: "National Democratic Party", symbol: "🪷", constituency: "Mumbai-South", electionId: "e1" },
  { id: "c6", name: "Fatima Khan", party: "Progressive Alliance", symbol: "✋", constituency: "Mumbai-South", electionId: "e1" },
];

export const mockAuditLogs: AuditLog[] = [
  { id: "al1", userId: "a1", userName: "Dr. Sunita Rao", action: "Election Created", timestamp: "2026-02-20T10:30:00", metadata: "General Election 2026", role: "admin" },
  { id: "al2", userId: "b1", userName: "Anil Verma", action: "Voter Verified", timestamp: "2026-02-22T14:15:00", metadata: "Voter: Rajesh Kumar", role: "blo" },
  { id: "al3", userId: "v2", userName: "Priya Sharma", action: "Vote Cast", timestamp: "2026-02-27T09:45:00", metadata: "Election: General Election 2026", role: "voter" },
  { id: "al4", userId: "a1", userName: "Dr. Sunita Rao", action: "Candidate Added", timestamp: "2026-02-21T11:00:00", metadata: "Amit Singh - Delhi-Central", role: "admin" },
  { id: "al5", userId: "b1", userName: "Anil Verma", action: "Voter Registration Approved", timestamp: "2026-02-23T09:30:00", metadata: "3 voters approved", role: "blo" },
];

export const mockVoterRegistrations: VoterRegistration[] = [
  { id: "vr1", name: "Suresh Yadav", email: "suresh@example.com", constituency: "Delhi-Central", status: "pending", submittedAt: "2026-02-25T10:00:00", documentType: "Aadhaar Card" },
  { id: "vr2", name: "Meena Kumari", email: "meena@example.com", constituency: "Delhi-Central", status: "pending", submittedAt: "2026-02-24T15:30:00", documentType: "Voter ID" },
  { id: "vr3", name: "Ravi Shankar", email: "ravi@example.com", constituency: "Delhi-Central", status: "approved", submittedAt: "2026-02-20T12:00:00", documentType: "Passport" },
];

export const mockConstituencyStats: ConstituencyStats[] = [
  { constituency: "Delhi-Central", totalVoters: 45230, votedCount: 28912, pendingVerification: 12 },
  { constituency: "Mumbai-South", totalVoters: 52100, votedCount: 31580, pendingVerification: 8 },
  { constituency: "Chennai-North", totalVoters: 38900, votedCount: 22340, pendingVerification: 5 },
  { constituency: "Kolkata-East", totalVoters: 41200, votedCount: 25800, pendingVerification: 15 },
];

// Demo credentials for testing
export const demoCredentials = {
  voter: { email: "rajesh@example.com", password: "voter123" },
  blo: { email: "anil.blo@gov.in", password: "blo123" },
  admin: { email: "admin@eci.gov.in", password: "admin123" },
};
