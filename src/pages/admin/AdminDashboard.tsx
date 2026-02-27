import { useState } from "react";
import GovLayout from "@/components/GovLayout";
import { useAuth } from "@/contexts/AuthContext";
import { mockElections, mockCandidates, mockAuditLogs, mockConstituencyStats } from "@/data/mockData";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  BarChart3, Users, Shield, FileText, Plus, Lock, Unlock,
  Activity, Clock, CheckCircle, AlertTriangle
} from "lucide-react";

export default function AdminDashboard() {
  const { user } = useAuth();
  const [elections, setElections] = useState(mockElections);
  const [candidates] = useState(mockCandidates);
  const [showNewElection, setShowNewElection] = useState(false);
  const [showNewCandidate, setShowNewCandidate] = useState(false);
  const [newElection, setNewElection] = useState({ title: "", startTime: "", endTime: "", description: "" });
  const [newCandidate, setNewCandidate] = useState({ name: "", party: "", symbol: "", constituency: "", electionId: "" });

  const totalVoters = mockConstituencyStats.reduce((sum, s) => sum + s.totalVoters, 0);
  const totalVoted = mockConstituencyStats.reduce((sum, s) => sum + s.votedCount, 0);

  const toggleLock = (id: string) => {
    setElections((prev) => prev.map((e) => e.id === id ? { ...e, isLocked: !e.isLocked } : e));
  };

  const statusColor = (status: string) => {
    switch (status) {
      case "active": return "bg-india-green text-primary-foreground";
      case "upcoming": return "bg-saffron text-primary-foreground";
      case "closed": return "bg-muted text-muted-foreground";
      default: return "";
    }
  };

  return (
    <GovLayout>
      <div className="container mx-auto px-4 py-8">
        <div className="gov-card p-6 mb-6 saffron-accent-border">
          <h1 className="text-2xl font-display font-bold">Admin Control Panel</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Administrator: {user?.name} • System Management Dashboard
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {[
            { label: "Total Voters", value: totalVoters.toLocaleString(), icon: Users, color: "text-navy" },
            { label: "Total Voted", value: totalVoted.toLocaleString(), icon: CheckCircle, color: "text-india-green" },
            { label: "Elections", value: elections.length.toString(), icon: BarChart3, color: "text-saffron" },
            { label: "Candidates", value: candidates.length.toString(), icon: Activity, color: "text-navy" },
          ].map((s, i) => (
            <div key={i} className="gov-card p-4">
              <div className="flex items-center gap-2 mb-2">
                <s.icon className={`h-4 w-4 ${s.color}`} />
                <span className="text-xs text-muted-foreground">{s.label}</span>
              </div>
              <p className="text-2xl font-bold font-display">{s.value}</p>
            </div>
          ))}
        </div>

        <Tabs defaultValue="elections" className="space-y-4">
          <TabsList className="flex-wrap">
            <TabsTrigger value="elections">Elections</TabsTrigger>
            <TabsTrigger value="candidates">Candidates</TabsTrigger>
            <TabsTrigger value="results">Results</TabsTrigger>
            <TabsTrigger value="audit">Audit Logs</TabsTrigger>
          </TabsList>

          {/* Elections Tab */}
          <TabsContent value="elections">
            <div className="gov-card">
              <div className="p-4 border-b flex items-center justify-between">
                <h2 className="font-semibold">Election Management</h2>
                <Button size="sm" onClick={() => setShowNewElection(!showNewElection)}>
                  <Plus className="h-3 w-3 mr-1" /> New Election
                </Button>
              </div>

              {showNewElection && (
                <div className="p-4 border-b bg-muted/30">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div><Label>Title</Label><Input value={newElection.title} onChange={(e) => setNewElection({ ...newElection, title: e.target.value })} className="mt-1" /></div>
                    <div><Label>Description</Label><Input value={newElection.description} onChange={(e) => setNewElection({ ...newElection, description: e.target.value })} className="mt-1" /></div>
                    <div><Label>Start Time</Label><Input type="datetime-local" value={newElection.startTime} onChange={(e) => setNewElection({ ...newElection, startTime: e.target.value })} className="mt-1" /></div>
                    <div><Label>End Time</Label><Input type="datetime-local" value={newElection.endTime} onChange={(e) => setNewElection({ ...newElection, endTime: e.target.value })} className="mt-1" /></div>
                  </div>
                  <Button size="sm" className="mt-3 bg-india-green hover:bg-india-green/90" onClick={() => setShowNewElection(false)}>Create Election</Button>
                </div>
              )}

              <div className="divide-y">
                {elections.map((el) => (
                  <div key={el.id} className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-medium">{el.title}</p>
                        <Badge className={statusColor(el.status)}>{el.status}</Badge>
                        {el.isLocked && <Lock className="h-3 w-3 text-destructive" />}
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {new Date(el.startTime).toLocaleString()} — {new Date(el.endTime).toLocaleString()}
                      </p>
                    </div>
                    <Button size="sm" variant="outline" onClick={() => toggleLock(el.id)}>
                      {el.isLocked ? <><Unlock className="h-3 w-3 mr-1" /> Unlock</> : <><Lock className="h-3 w-3 mr-1" /> Lock</>}
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>

          {/* Candidates Tab */}
          <TabsContent value="candidates">
            <div className="gov-card">
              <div className="p-4 border-b flex items-center justify-between">
                <h2 className="font-semibold">Candidate Management</h2>
                <Button size="sm" onClick={() => setShowNewCandidate(!showNewCandidate)}>
                  <Plus className="h-3 w-3 mr-1" /> Add Candidate
                </Button>
              </div>

              {showNewCandidate && (
                <div className="p-4 border-b bg-muted/30">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div><Label>Name</Label><Input value={newCandidate.name} onChange={(e) => setNewCandidate({ ...newCandidate, name: e.target.value })} className="mt-1" /></div>
                    <div><Label>Party</Label><Input value={newCandidate.party} onChange={(e) => setNewCandidate({ ...newCandidate, party: e.target.value })} className="mt-1" /></div>
                    <div><Label>Symbol (emoji)</Label><Input value={newCandidate.symbol} onChange={(e) => setNewCandidate({ ...newCandidate, symbol: e.target.value })} className="mt-1" /></div>
                    <div><Label>Constituency</Label><Input value={newCandidate.constituency} onChange={(e) => setNewCandidate({ ...newCandidate, constituency: e.target.value })} className="mt-1" /></div>
                  </div>
                  <Button size="sm" className="mt-3 bg-india-green hover:bg-india-green/90" onClick={() => setShowNewCandidate(false)}>Add Candidate</Button>
                </div>
              )}

              <div className="divide-y">
                {candidates.map((c) => (
                  <div key={c.id} className="p-4 flex items-center gap-4">
                    <span className="text-2xl">{c.symbol}</span>
                    <div className="flex-1">
                      <p className="font-medium">{c.name}</p>
                      <p className="text-sm text-muted-foreground">{c.party} • {c.constituency}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>

          {/* Results Tab */}
          <TabsContent value="results">
            <div className="gov-card p-6">
              <div className="flex items-center gap-2 mb-4">
                <Shield className="h-5 w-5 text-navy" />
                <h2 className="font-semibold">Encrypted Vote Statistics</h2>
              </div>
              <p className="text-sm text-muted-foreground mb-6">
                Individual votes are encrypted. Only aggregated results for closed elections can be decrypted.
              </p>

              <div className="space-y-4">
                {mockConstituencyStats.map((cs) => (
                  <div key={cs.constituency} className="gov-card p-4">
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-medium">{cs.constituency}</span>
                      <span className="text-sm text-muted-foreground">
                        {((cs.votedCount / cs.totalVoters) * 100).toFixed(1)}% turnout
                      </span>
                    </div>
                    <div className="h-3 bg-muted rounded-full overflow-hidden">
                      <div className="h-full bg-navy rounded-full" style={{ width: `${(cs.votedCount / cs.totalVoters) * 100}%` }} />
                    </div>
                    <div className="flex justify-between text-xs text-muted-foreground mt-1">
                      <span>{cs.votedCount.toLocaleString()} voted</span>
                      <span>{cs.totalVoters.toLocaleString()} registered</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>

          {/* Audit Logs Tab */}
          <TabsContent value="audit">
            <div className="gov-card">
              <div className="p-4 border-b">
                <h2 className="font-semibold flex items-center gap-2">
                  <FileText className="h-4 w-4" /> System Audit Logs
                </h2>
              </div>
              <div className="divide-y">
                {mockAuditLogs.map((log) => (
                  <div key={log.id} className="p-4 flex flex-col md:flex-row md:items-center gap-3">
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground whitespace-nowrap">
                        {new Date(log.timestamp).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sm">{log.action}</span>
                        <Badge variant="outline" className="text-xs">{log.role}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">{log.userName} — {log.metadata}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </GovLayout>
  );
}
