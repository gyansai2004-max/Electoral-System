import { useState } from "react";
import { useNavigate } from "react-router-dom";
import GovLayout from "@/components/GovLayout";
import { useAuth } from "@/contexts/AuthContext";
import { mockElections, mockCandidates } from "@/data/mockData";
import { Button } from "@/components/ui/button";
import { AlertCircle, ShieldCheck } from "lucide-react";

export default function VotePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [selectedCandidate, setSelectedCandidate] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const activeElection = mockElections.find((e) => e.status === "active");
  const candidates = activeElection
    ? mockCandidates.filter((c) => c.electionId === activeElection.id && c.constituency === user?.constituency)
    : [];

  if (!activeElection || user?.hasVoted || !user?.verified) {
    return (
      <GovLayout>
        <div className="container mx-auto px-4 py-12 text-center">
          <AlertCircle className="h-12 w-12 text-saffron mx-auto mb-4" />
          <h1 className="text-2xl font-display font-bold mb-2">Cannot Vote</h1>
          <p className="text-muted-foreground">
            {user?.hasVoted ? "You have already cast your vote." : !user?.verified ? "Your identity is not yet verified." : "No active election."}
          </p>
          <Button className="mt-4" variant="outline" onClick={() => navigate("/voter")}>Return to Dashboard</Button>
        </div>
      </GovLayout>
    );
  }

  const handleSubmit = () => {
    if (!selectedCandidate || !confirmed) return;
    setSubmitting(true);
    // Simulate vote encryption and submission
    setTimeout(() => {
      // Update local user state
      if (user) {
        const updated = { ...user, hasVoted: true };
        localStorage.setItem("gov_vote_user", JSON.stringify(updated));
      }
      navigate("/voter/confirmation");
    }, 2000);
  };

  return (
    <GovLayout>
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <div className="gov-card p-6 mb-6">
            <div className="flex items-center gap-3 mb-4">
              <ShieldCheck className="h-6 w-6 text-india-green" />
              <div>
                <h1 className="text-2xl font-display font-bold">{activeElection.title}</h1>
                <p className="text-sm text-muted-foreground">Constituency: {user.constituency}</p>
              </div>
            </div>
            <div className="tricolor-bar rounded mb-6" />

            <div className="bg-accent/50 rounded-md p-4 mb-6 text-sm text-accent-foreground">
              <strong>Important:</strong> Your vote is final and cannot be changed once submitted. 
              It will be encrypted using AES-256 before storage. No one can trace your vote back to you.
            </div>

            <h2 className="font-semibold mb-4">Select Your Candidate:</h2>
            <div className="space-y-3">
              {candidates.map((candidate) => (
                <button
                  key={candidate.id}
                  onClick={() => setSelectedCandidate(candidate.id)}
                  className={`w-full flex items-center gap-4 p-4 rounded-md border-2 text-left transition-all ${
                    selectedCandidate === candidate.id
                      ? "border-india-green bg-india-green/5"
                      : "border-border hover:border-muted-foreground/30"
                  }`}
                >
                  <span className="text-3xl">{candidate.symbol}</span>
                  <div className="flex-1">
                    <p className="font-semibold">{candidate.name}</p>
                    <p className="text-sm text-muted-foreground">{candidate.party}</p>
                  </div>
                  <div className={`h-5 w-5 rounded-full border-2 flex items-center justify-center ${
                    selectedCandidate === candidate.id ? "border-india-green bg-india-green" : "border-muted-foreground/30"
                  }`}>
                    {selectedCandidate === candidate.id && (
                      <div className="h-2 w-2 rounded-full bg-primary-foreground" />
                    )}
                  </div>
                </button>
              ))}
            </div>

            {selectedCandidate && (
              <div className="mt-6 p-4 bg-muted/50 rounded-md">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={confirmed}
                    onChange={(e) => setConfirmed(e.target.checked)}
                    className="mt-1"
                  />
                  <span className="text-sm text-muted-foreground">
                    I confirm that I am casting my vote voluntarily and understand that this action is 
                    irreversible. I declare that I am the authorized voter for this constituency.
                  </span>
                </label>
              </div>
            )}

            <div className="flex gap-3 mt-6">
              <Button variant="outline" onClick={() => navigate("/voter")} className="flex-1">
                Cancel
              </Button>
              <Button
                className="flex-1 bg-india-green hover:bg-india-green/90"
                disabled={!selectedCandidate || !confirmed || submitting}
                onClick={handleSubmit}
              >
                {submitting ? "Encrypting & Submitting..." : "Cast Vote"}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </GovLayout>
  );
}
