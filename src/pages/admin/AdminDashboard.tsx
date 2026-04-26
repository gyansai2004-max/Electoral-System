import { useState, useEffect } from "react";
import GovLayout from "@/components/GovLayout";
import { useAuth } from "@/contexts/AuthContext";
import apiClient from "@/lib/apiClient";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  BarChart3, Users, Shield, FileText, Plus, Lock, Unlock,
  Activity, Clock, CheckCircle, AlertTriangle, Layers
} from "lucide-react";

interface Election {
  id: string;
  title: string;
  description: string;
  startTime: string;
  endTime: string;
  status: "active" | "upcoming" | "closed";
  isLocked: boolean;
  constituency?: string;
}

interface Candidate {
  id: string;
  _id?: string;
  name: string;
  party: string;
  symbol: string;
  constituency: string;
  electionId: any;
}

interface BLO {
  id: string;
  _id?: string;
  name: string;
  email: string;
  constituency: string;
  verified: boolean;
}

interface ConstituencyStats {
  constituency: string;
  totalVoters: number;
  votedCount: number;
}

interface AuditLog {
  id: string;
  _id?: string;
  action: string;
  userId: string;
  userName: string;
  role: string;
  timestamp: string;
  metadata: string;
}

export default function AdminDashboard() {
  const { user } = useAuth();
  const [elections, setElections] = useState<Election[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [blos, setBLOs] = useState<BLO[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [recentActivities, setRecentActivities] = useState<any[]>([]);
  const [constituencyStats, setConstituencyStats] = useState<ConstituencyStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNewElection, setShowNewElection] = useState(false);
  const [showNewCandidate, setShowNewCandidate] = useState(false);
  const [showNewBLO, setShowNewBLO] = useState(false);
  const [selectedActivityFilter, setSelectedActivityFilter] = useState("all");
  const [newElection, setNewElection] = useState({ title: "", startTime: "", endTime: "", description: "" });
  const [newCandidate, setNewCandidate] = useState({ name: "", party: "", symbol: "", constituency: "", electionId: "" });
  const [newBLO, setNewBLO] = useState({ name: "", email: "", password: "", constituency: "" });

  // Fetch all admin dashboard data
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [electionsRes, candidatesRes, bloRes, statsRes, logsRes, recentRes] = await Promise.all([
          apiClient.getAdminElections() as any,
          apiClient.getCandidates() as any,
          apiClient.getAllBLOs() as any,
          apiClient.getConstituencyStats(),
          apiClient.getAuditLogs(),
          apiClient.getRecentActivity(20),
        ]);

        if (electionsRes.success && electionsRes.elections) {
          setElections(electionsRes.elections as Election[]);
        }
        if (candidatesRes.success && candidatesRes.candidates) {
          setCandidates(candidatesRes.candidates as Candidate[]);
        }
        if (bloRes.success && bloRes.blos) {
          setBLOs(bloRes.blos as BLO[]);
        }
        if (statsRes.success && statsRes.stats) {
          setConstituencyStats(statsRes.stats as ConstituencyStats[]);
        }
        if (logsRes.success && logsRes.logs) {
          setAuditLogs(logsRes.logs as AuditLog[]);
        }
        if (recentRes.success && recentRes.recentLogs) {
          setRecentActivities(recentRes.recentLogs);
        }
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const toggleLock = async (id: string) => {
    try {
      const election = elections.find(e => e.id === id);
      if (!election) return;
      
      const response = await apiClient.updateElection(id, {
        isLocked: !election.isLocked
      });
      
      if (response.success) {
        setElections((prev) => prev.map((e) => e.id === id ? { ...e, isLocked: !e.isLocked } : e));
      }
    } catch (error) {
      console.error("Error toggling election lock:", error);
    }
  };

  const handleCreateElection = async () => {
    try {
      if (!newElection.title || !newElection.startTime || !newElection.endTime) {
        alert("Please fill in all required fields");
        return;
      }

      const response = await apiClient.createElection({
        title: newElection.title,
        description: newElection.description,
        startTime: newElection.startTime,
        endTime: newElection.endTime,
      });

      if (response.success) {
        setShowNewElection(false);
        setNewElection({ title: "", startTime: "", endTime: "", description: "" });
        // Refresh elections list
        const electionsRes = await apiClient.getElections();
        if (electionsRes.success && electionsRes.data) {
          setElections(electionsRes.data as Election[]);
        }
      }
    } catch (error) {
      console.error("Error creating election:", error);
      alert("Failed to create election");
    }
  };

  const handleDeleteElection = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this election? All candidates and stats will be removed.")) return;
    try {
      const response = await apiClient.deleteElection(id) as any;
      if (response.success) {
        setElections((prev) => prev.filter((e) => e.id !== id));
        alert("Election deleted successfully");
      }
    } catch (error) {
      console.error("Error deleting election:", error);
      alert("Failed to delete election");
    }
  };

  const handleCreateCandidate = async () => {
    try {
      if (!newCandidate.name || !newCandidate.party || !newCandidate.electionId) {
        alert("Please fill in all required fields");
        return;
      }

      const response = await apiClient.addCandidate(
        newCandidate.electionId,
        newCandidate.name,
        newCandidate.party,
        newCandidate.symbol,
        newCandidate.constituency
      );

      if (response.success) {
        setShowNewCandidate(false);
        setNewCandidate({ name: "", party: "", symbol: "", constituency: "", electionId: "" });
        // Refresh candidates list
        const candidatesRes = await apiClient.getCandidates();
        if (candidatesRes.success && candidatesRes.candidates) {
          setCandidates(candidatesRes.candidates as Candidate[]);
        }
      }
    } catch (error) {
      console.error("Error creating candidate:", error);
      alert("Failed to add candidate");
    }
  };

  const handleDeleteCandidate = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this candidate?")) return;
    try {
      const response = await apiClient.deleteCandidate(id) as any;
      if (response.success) {
        setCandidates((prev) => prev.filter((c) => (c._id || c.id) !== id));
        alert("Candidate deleted successfully");
      }
    } catch (error) {
      console.error("Error deleting candidate:", error);
      alert("Failed to delete candidate");
    }
  };

  const handleCreateBLO = async () => {
    try {
      if (!newBLO.name || !newBLO.email || !newBLO.password || !newBLO.constituency) {
        alert("Please fill in all required fields");
        return;
      }

      const response = await apiClient.createBLO(
        newBLO.name,
        newBLO.email,
        newBLO.password,
        newBLO.constituency
      );

      if (response.success) {
        setShowNewBLO(false);
        setNewBLO({ name: "", email: "", password: "", constituency: "" });
        // Refresh BLOs list
        const bloRes = await apiClient.getAllBLOs();
        if (bloRes.success && bloRes.blos) {
          setBLOs(bloRes.blos as BLO[]);
        }
        alert("BLO created successfully");
      } else {
        alert(response.message || "Failed to create BLO");
      }
    } catch (error) {
      console.error("Error creating BLO:", error);
      alert("Failed to create BLO");
    }
  };

  const handleDeleteBLO = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this BLO?")) return;
    try {
      const response = await apiClient.deleteBLO(id) as any;
      if (response.success) {
        setBLOs((prev) => prev.filter((b) => (b._id || b.id) !== id));
        alert("BLO deleted successfully");
      } else {
        alert(response.message || "Failed to delete BLO");
      }
    } catch (error) {
      console.error("Error deleting BLO:", error);
      alert("Failed to delete BLO");
    }
  };

  const statusColor = (status: string) => {
    switch (status) {
      case "active": return "bg-india-green text-primary-foreground";
      case "upcoming": return "bg-saffron text-primary-foreground";
      case "closed": return "bg-muted text-muted-foreground";
      default: return "";
    }
  };

  const getActivityBadgeColor = (action: string) => {
    if (action.includes("Login")) return "bg-blue-100 text-blue-800";
    if (action.includes("Vote")) return "bg-green-100 text-green-800";
    if (action.includes("Registration")) return "bg-purple-100 text-purple-800";
    if (action.includes("Verified")) return "bg-emerald-100 text-emerald-800";
    if (action.includes("Created") || action.includes("Added")) return "bg-orange-100 text-orange-800";
    return "bg-gray-100 text-gray-800";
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
          {loading ? (
            <div className="col-span-4 text-center text-muted-foreground">Loading statistics...</div>
          ) : (
            [
              { label: "Total Voters", value: constituencyStats.reduce((sum, s) => sum + s.totalVoters, 0).toLocaleString(), icon: Users, color: "text-navy" },
              { label: "Total Voted", value: constituencyStats.reduce((sum, s) => sum + s.votedCount, 0).toLocaleString(), icon: CheckCircle, color: "text-india-green" },
              { label: "Candidates", value: candidates.length.toString(), icon: BarChart3, color: "text-saffron" },
              { label: "BLO Managers", value: blos.length.toString(), icon: Layers, color: "text-navy" },
            ].map((s, i) => (
              <div key={i} className="gov-card p-4">
                <div className="flex items-center gap-2 mb-2">
                  <s.icon className={`h-4 w-4 ${s.color}`} />
                  <span className="text-xs text-muted-foreground">{s.label}</span>
                </div>
                <p className="text-2xl font-bold font-display">{s.value}</p>
              </div>
            ))
          )}
        </div>

        <Tabs defaultValue="elections" className="space-y-4">
          <TabsList className="flex-wrap">
            <TabsTrigger value="elections">Elections</TabsTrigger>
            <TabsTrigger value="candidates">Candidates</TabsTrigger>
            <TabsTrigger value="blos">BLO Managers</TabsTrigger>
            <TabsTrigger value="results">Results</TabsTrigger>
            <TabsTrigger value="activity">User Activity</TabsTrigger>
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
                  <Button size="sm" className="mt-3 bg-india-green hover:bg-india-green/90" onClick={handleCreateElection}>Create Election</Button>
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
                    <div className="flex items-center gap-2">
                      <Button size="sm" variant="outline" onClick={() => toggleLock(el.id)}>
                        {el.isLocked ? <><Unlock className="h-3 w-3 mr-1" /> Unlock</> : <><Lock className="h-3 w-3 mr-1" /> Lock</>}
                      </Button>
                      <Button size="sm" variant="destructive" onClick={() => handleDeleteElection(el.id)}>
                        Delete
                      </Button>
                    </div>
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
                    <div><Label>Election ID</Label><Input value={newCandidate.electionId} onChange={(e) => setNewCandidate({ ...newCandidate, electionId: e.target.value })} className="mt-1" /></div>
                  </div>
                  <Button size="sm" className="mt-3 bg-india-green hover:bg-india-green/90" onClick={handleCreateCandidate}>Add Candidate</Button>
                </div>
              )}

              <div className="divide-y">
                {candidates.map((c) => (
                  <div key={c._id || c.id} className="p-4 flex items-center gap-4">
                    <span className="text-2xl">{c.symbol}</span>
                    <div className="flex-1">
                      <p className="font-medium">{c.name}</p>
                      <p className="text-sm text-muted-foreground">{c.party} • {c.constituency}</p>
                      <p className="text-xs text-muted-foreground mt-1">{c.electionId?.title || 'Election'}</p>
                    </div>
                    <Button variant="destructive" size="sm" onClick={() => handleDeleteCandidate(c._id || c.id)}>
                      Delete
                    </Button>
                  </div>
                ))}
                {candidates.length === 0 && (
                  <div className="p-4 text-center text-muted-foreground">No candidates available</div>
                )}
              </div>
            </div>
          </TabsContent>

          {/* BLO Tab */}
          <TabsContent value="blos">
            <div className="gov-card">
              <div className="p-4 border-b flex items-center justify-between">
                <h2 className="font-semibold flex items-center gap-2">
                  <Layers className="h-4 w-4" /> Block Level Officers (BLO)
                </h2>
                <Button size="sm" onClick={() => setShowNewBLO(!showNewBLO)}>
                  <Plus className="h-3 w-3 mr-1" /> Add BLO
                </Button>
              </div>

              {showNewBLO && (
                <div className="p-4 border-b bg-muted/30">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div><Label>Name</Label><Input value={newBLO.name} onChange={(e) => setNewBLO({ ...newBLO, name: e.target.value })} placeholder="BLO Name" className="mt-1" /></div>
                    <div><Label>Email</Label><Input type="email" value={newBLO.email} onChange={(e) => setNewBLO({ ...newBLO, email: e.target.value })} placeholder="blo@gov.in" className="mt-1" /></div>
                    <div><Label>Password</Label><Input type="password" value={newBLO.password} onChange={(e) => setNewBLO({ ...newBLO, password: e.target.value })} placeholder="Temporary password" className="mt-1" /></div>
                    <div>
                      <Label>Constituency</Label>
                      <Select value={newBLO.constituency} onValueChange={(v) => setNewBLO({ ...newBLO, constituency: v })}>
                        <SelectTrigger className="mt-1">
                          <SelectValue placeholder="Select constituency" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Delhi North">Delhi North</SelectItem>
                          <SelectItem value="Mumbai Central">Mumbai Central</SelectItem>
                          <SelectItem value="Delhi South">Delhi South</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <Button size="sm" className="mt-3 bg-india-green hover:bg-india-green/90" onClick={handleCreateBLO}>Create BLO</Button>
                </div>
              )}

              <div className="divide-y">
                {blos.map((blo) => (
                  <div key={blo._id || blo.id} className="p-4 flex items-center justify-between">
                    <div className="flex-1">
                      <p className="font-medium">{blo.name}</p>
                      <p className="text-sm text-muted-foreground">{blo.email}</p>
                      <p className="text-xs text-muted-foreground mt-1">{blo.constituency}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge className={blo.verified ? "bg-india-green text-primary-foreground" : "bg-yellow-100 text-yellow-800"}>
                        {blo.verified ? "Verified" : "Pending"}
                      </Badge>
                      <Button variant="destructive" size="sm" onClick={() => handleDeleteBLO(blo._id || blo.id)}>
                        Delete
                      </Button>
                    </div>
                  </div>
                ))}
                {blos.length === 0 && (
                  <div className="p-4 text-center text-muted-foreground">No BLO managers assigned</div>
                )}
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

              {loading ? (
                <div className="text-center text-muted-foreground">Loading statistics...</div>
              ) : constituencyStats.length === 0 ? (
                <div className="text-center text-muted-foreground">No constituency data available</div>
              ) : (
                <div className="space-y-4">
                  {constituencyStats.map((cs) => (
                    <div key={cs.constituency} className="gov-card p-4">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-medium">{cs.constituency}</span>
                        <span className="text-sm text-muted-foreground">
                          {cs.totalVoters > 0 ? ((cs.votedCount / cs.totalVoters) * 100).toFixed(1) : 0}% turnout
                        </span>
                      </div>
                      <div className="h-3 bg-muted rounded-full overflow-hidden">
                        <div className="h-full bg-navy rounded-full" style={{ width: `${cs.totalVoters > 0 ? (cs.votedCount / cs.totalVoters) * 100 : 0}%` }} />
                      </div>
                      <div className="flex justify-between text-xs text-muted-foreground mt-1">
                        <span>{cs.votedCount.toLocaleString()} voted</span>
                        <span>{cs.totalVoters.toLocaleString()} registered</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>

          {/* Activity Tab */}
          <TabsContent value="activity">
            <div className="gov-card">
              <div className="p-4 border-b">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-semibold flex items-center gap-2">
                    <Activity className="h-4 w-4" /> User Activity Monitor
                  </h2>
                  <Select value={selectedActivityFilter} onValueChange={setSelectedActivityFilter}>
                    <SelectTrigger className="w-40">
                      <SelectValue placeholder="Filter by action" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Activities</SelectItem>
                      <SelectItem value="Login">Logins</SelectItem>
                      <SelectItem value="Vote Cast">Votes Cast</SelectItem>
                      <SelectItem value="User Registration">Registrations</SelectItem>
                      <SelectItem value="Voter Verified">Verifications</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="divide-y">
                {loading ? (
                  <div className="p-4 text-center text-muted-foreground">Loading user activities...</div>
                ) : recentActivities.length === 0 ? (
                  <div className="p-4 text-center text-muted-foreground">No user activities yet</div>
                ) : (
                  recentActivities
                    .filter(activity =>
                      selectedActivityFilter === "all" || activity.action === selectedActivityFilter
                    )
                    .map((activity) => (
                      <div key={activity._id || activity.id} className="p-4 hover:bg-muted/50 transition-colors">
                        <div className="flex flex-col md:flex-row md:items-start gap-3">
                          <div className="flex items-center gap-2 flex-shrink-0">
                            <Clock className="h-4 w-4 text-muted-foreground" />
                            <span className="text-xs text-muted-foreground whitespace-nowrap">
                              {new Date(activity.timestamp).toLocaleString()}
                            </span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <Badge className={getActivityBadgeColor(activity.action)}>
                                {activity.action}
                              </Badge>
                              <Badge variant="outline" className="text-xs">{activity.role}</Badge>
                            </div>
                            <p className="text-sm font-medium mt-1">{activity.userName}</p>
                            {activity.metadata && (
                              <p className="text-xs text-muted-foreground mt-1">
                                {activity.metadata}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                )}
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
                {loading ? (
                  <div className="p-4 text-center text-muted-foreground">Loading audit logs...</div>
                ) : auditLogs.length === 0 ? (
                  <div className="p-4 text-center text-muted-foreground">No audit logs available</div>
                ) : (
                  auditLogs.map((log) => (
                    <div key={log._id || log.id} className="p-4 flex flex-col md:flex-row md:items-center gap-3">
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
                  ))
                )}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </GovLayout>
  );
}
