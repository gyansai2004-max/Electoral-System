import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import GovLayout from "@/components/GovLayout";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { CheckCircle, Clock, AlertTriangle, Vote, User, FileText, Timer } from "lucide-react";
import apiClient from "@/lib/apiClient";
import { Election, Candidate } from "@/types";

function useCountdown(targetDate: string) {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0, expired: false, progress: 0 });

  useEffect(() => {
    const end = new Date(targetDate).getTime();
    const update = () => {
      const now = Date.now();
      const diff = end - now;
      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, expired: true, progress: 100 });
        return;
      }
      setTimeLeft({
        days: Math.floor(diff / 86400000),
        hours: Math.floor((diff % 86400000) / 3600000),
        minutes: Math.floor((diff % 3600000) / 60000),
        seconds: Math.floor((diff % 60000) / 1000),
        expired: false,
        progress: 0,
      });
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [targetDate]);

  return timeLeft;
}

export default function VoterDashboard() {
  const { user } = useAuth();
  const [activeElection, setActiveElection] = useState<Election | null>(null);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const countdown = useCountdown(activeElection?.endTime || "");

  useEffect(() => {
    const fetchData = async () => {
      if (!user?.constituency) return;
      try {
        setLoading(true);
        // Fetch active election for user's constituency
        const electionResponse = await apiClient.getActiveElection(user.constituency);
        if (electionResponse.election) {
          setActiveElection(electionResponse.election);
          // Fetch candidates for this election
          const candidatesResponse = await apiClient.getCandidates(
            electionResponse.election._id || electionResponse.election.id,
            user.constituency
          );
          setCandidates(candidatesResponse.candidates || []);
        }
      } catch (error) {
        console.error("Failed to fetch election data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user?.constituency]);

  return (
    <GovLayout>
      <div className="container mx-auto px-4 py-8">
        {/* Welcome Banner */}
        <div className="gov-card p-6 mb-6 saffron-accent-border">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-display font-bold">Welcome, {user?.name}</h1>
              <p className="text-sm text-muted-foreground mt-1">
                Voter ID: {user?.voterId || "Pending"} • Constituency: {user?.constituency}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {user?.verified ? (
                <Badge className="bg-india-green text-primary-foreground"><CheckCircle className="h-3 w-3 mr-1" /> Verified</Badge>
              ) : (
                <Badge variant="outline" className="border-saffron text-saffron"><Clock className="h-3 w-3 mr-1" /> Pending Verification</Badge>
              )}
            </div>
          </div>
        </div>

        {/* Countdown Timer */}
        {activeElection && !user?.hasVoted && !countdown.expired && (
          <div className="gov-card p-6 mb-6 green-accent-border">
            <div className="flex items-center gap-2 mb-4">
              <Timer className="h-5 w-5 text-india-green" />
              <h2 className="text-lg font-display font-bold">Time Remaining to Vote</h2>
            </div>
            <div className="grid grid-cols-4 gap-3 mb-4">
              {[
                { label: "Days", value: countdown.days },
                { label: "Hours", value: countdown.hours },
                { label: "Minutes", value: countdown.minutes },
                { label: "Seconds", value: countdown.seconds },
              ].map((unit) => (
                <div key={unit.label} className="bg-muted rounded-lg p-3 text-center">
                  <p className="text-2xl md:text-3xl font-mono font-bold text-foreground">{String(unit.value).padStart(2, "0")}</p>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide mt-1">{unit.label}</p>
                </div>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">
              Voting ends: {new Date(activeElection.endTime).toLocaleString("en-IN", { dateStyle: "full", timeStyle: "short" })}
            </p>
          </div>
        )}

        {/* Status Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="gov-card p-5">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-accent flex items-center justify-center">
                <User className="h-5 w-5 text-accent-foreground" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Verification Status</p>
                <p className="font-semibold">{user?.verified ? "Verified" : "Pending"}</p>
              </div>
            </div>
          </div>
          <div className="gov-card p-5">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-accent flex items-center justify-center">
                <Vote className="h-5 w-5 text-accent-foreground" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Vote Status</p>
                <p className="font-semibold">{user?.hasVoted ? "Vote Cast" : "Not Yet Voted"}</p>
              </div>
            </div>
          </div>
          <div className="gov-card p-5">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-accent flex items-center justify-center">
                <FileText className="h-5 w-5 text-accent-foreground" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Active Elections</p>
                <p className="font-semibold">{activeElection ? "1 Active" : "None"}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Active Election */}
        {activeElection && !user?.hasVoted && user?.verified && (
          <div className="gov-card p-6 green-accent-border mb-8">
            <h2 className="text-xl font-display font-bold mb-2">{activeElection.title}</h2>
            <p className="text-sm text-muted-foreground mb-4">{activeElection.description}</p>
            <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mb-4">
              <span>🕐 Start: {new Date(activeElection.startTime).toLocaleString()}</span>
              <span>🕕 End: {new Date(activeElection.endTime).toLocaleString()}</span>
            </div>

            {candidates.length > 0 && (
              <>
                <h3 className="font-semibold mb-3">Candidates in {user?.constituency}:</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                  {candidates.map((c) => (
                    <div key={c._id || (c as any).id} className="flex items-center gap-3 bg-muted/50 rounded-md p-3">
                      <span className="text-2xl">{c.symbol}</span>
                      <div>
                        <p className="font-medium text-sm">{c.name}</p>
                        <p className="text-xs text-muted-foreground">{c.party}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            <Button className="bg-india-green hover:bg-india-green/90" asChild>
              <Link to="/voter/vote">Cast Your Vote →</Link>
            </Button>
          </div>
        )}

        {user?.hasVoted && (
          <div className="gov-card p-6 text-center">
            <CheckCircle className="h-12 w-12 text-india-green mx-auto mb-3" />
            <h2 className="text-xl font-display font-bold mb-2">Vote Successfully Cast</h2>
            <p className="text-sm text-muted-foreground">Your encrypted vote has been recorded. Thank you for participating in the democratic process.</p>
            <Link to="/voter/confirmation" className="text-sm text-secondary hover:underline mt-3 inline-block">View Confirmation →</Link>
          </div>
        )}

        {!user?.verified && (
          <div className="gov-card p-6 saffron-accent-border">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-saffron shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold mb-1">Verification Pending</h3>
                <p className="text-sm text-muted-foreground">
                  Your identity verification is being processed by your Block Level Officer. 
                  You will be able to vote once verification is complete.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </GovLayout>
  );
}
