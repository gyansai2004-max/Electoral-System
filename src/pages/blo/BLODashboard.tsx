import { useState, useEffect } from "react";
import GovLayout from "@/components/GovLayout";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CheckCircle, XCircle, Users, BarChart3, FileText, Clock, Activity } from "lucide-react";
import apiClient from "@/lib/apiClient";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface VoterRegistration {
  id: string;
  name: string;
  email: string;
  constituency: string;
  status: "pending" | "approved" | "rejected";
  submittedAt: string;
  documentType: string;
}

interface ConstituencyStats {
  constituency: string;
  totalVoters: number;
  votedCount: number;
  pendingVerification: number;
}

export default function BLODashboard() {
  const { user } = useAuth();
  const [registrations, setRegistrations] = useState<VoterRegistration[]>([]);
  const [stats, setStats] = useState<ConstituencyStats | null>(null);
  const [activityLogs, setActivityLogs] = useState<any[]>([]);
  const [activitySummary, setActivitySummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedActivityFilter, setSelectedActivityFilter] = useState("all");

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // Fetch pending registrations
        const regsResponse = await apiClient.getPendingRegistrations() as any;
        setRegistrations(regsResponse.registrations || []);

        // Fetch BLO stats for their constituency
        const statsResponse = await apiClient.getBLOVoteStats() as any;
        if (statsResponse.stats && statsResponse.stats.length > 0) {
          // Get the first stat (should be for their constituency)
          setStats({
            constituency: user?.constituency || "",
            totalVoters: 0,
            votedCount: statsResponse.stats[0]?.votedCount || 0,
            pendingVerification: regsResponse.registrations?.filter((r: any) => r.status === "pending").length || 0,
          });
        }

        // Fetch activity logs for their constituency
        const activityResponse = await apiClient.getBLOActivityLogs(50) as any;
        if (activityResponse.success) {
          setActivityLogs(activityResponse.logs || []);
        }

        // Fetch activity summary
        const summaryResponse = await apiClient.getBLOActivitySummary() as any;
        if (summaryResponse.success) {
          setActivitySummary(summaryResponse.summary);
        }
      } catch (error) {
        console.error("Failed to fetch BLO data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user?.constituency]);

  const handleApprove = async (registrationId: string) => {
    try {
      const voterId = `voter_${registrationId}`;
      await apiClient.approveVoter(registrationId, voterId);
      // Update local state
      setRegistrations((prev) =>
        prev.map((r) => (r.id === registrationId ? { ...r, status: "approved" as const } : r))
      );
    } catch (error) {
      console.error("Failed to approve voter:", error);
      alert("Failed to approve voter");
    }
  };

  const handleReject = async (registrationId: string) => {
    try {
      await apiClient.rejectVoter(registrationId, "Rejected by BLO");
      // Update local state
      setRegistrations((prev) =>
        prev.map((r) => (r.id === registrationId ? { ...r, status: "rejected" as const } : r))
      );
    } catch (error) {
      console.error("Failed to reject voter:", error);
      alert("Failed to reject voter");
    }
  };

  const pendingCount = registrations.filter((r) => r.status === "pending").length;

  const getActivityBadgeColor = (action: string) => {
    if (action.includes("Login")) return "bg-blue-100 text-blue-800";
    if (action.includes("Vote")) return "bg-green-100 text-green-800";
    if (action.includes("Registration")) return "bg-purple-100 text-purple-800";
    if (action.includes("Verified")) return "bg-emerald-100 text-emerald-800";
    return "bg-gray-100 text-gray-800";
  };

  return (
    <GovLayout>
      <div className="container mx-auto px-4 py-8">
        <div className="gov-card p-6 mb-6 green-accent-border">
          <h1 className="text-2xl font-display font-bold">BLO Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Block Level Officer: {user?.name} • Constituency: {user?.constituency}
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {!stats && !activitySummary ? (
            <div className="col-span-full text-center text-muted-foreground">Loading statistics...</div>
          ) : (
            [
              { label: "Total Voters", value: activitySummary?.totalVoters?.toLocaleString?.() || "0", icon: Users },
              { label: "Voted", value: activitySummary?.votedVoters?.toLocaleString?.() || "0", icon: CheckCircle },
              { label: "Verified", value: activitySummary?.verifiedVoters?.toLocaleString?.() || "0", icon: BarChart3 },
              { label: "Pending Verification", value: activitySummary?.pendingVerifications?.toString?.() || "0", icon: Clock },
            ].map((s, i) => (
              <div key={i} className="gov-card p-4">
                <div className="flex items-center gap-2 mb-2">
                  <s.icon className="h-4 w-4 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">{s.label}</span>
                </div>
                <p className="text-2xl font-bold font-display">{s.value}</p>
              </div>
            ))
          )}
        </div>

        <Tabs defaultValue="verification" className="space-y-4">
          <TabsList className="flex-wrap">
            <TabsTrigger value="verification">Voter Verification</TabsTrigger>
            <TabsTrigger value="activity">Activity Logs</TabsTrigger>
            <TabsTrigger value="reports">Reports</TabsTrigger>
          </TabsList>

          <TabsContent value="verification">
            <div className="gov-card">
              <div className="p-4 border-b">
                <h2 className="font-semibold flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Voter Registration Requests
                </h2>
              </div>
              <div className="divide-y">
                {registrations.map((reg) => (
                  <div key={reg.id} className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div>
                      <p className="font-medium">{reg.name}</p>
                      <p className="text-sm text-muted-foreground">{reg.email} • {reg.documentType}</p>
                      <p className="text-xs text-muted-foreground">{reg.constituency} • {new Date(reg.submittedAt).toLocaleDateString()}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {reg.status === "pending" ? (
                        <>
                          <Button size="sm" className="bg-india-green hover:bg-india-green/90" onClick={() => handleApprove(reg.id)}>
                            <CheckCircle className="h-3 w-3 mr-1" /> Approve
                          </Button>
                          <Button size="sm" variant="outline" className="text-destructive border-destructive/30" onClick={() => handleReject(reg.id)}>
                            <XCircle className="h-3 w-3 mr-1" /> Reject
                          </Button>
                        </>
                      ) : (
                        <Badge className={reg.status === "approved" ? "bg-india-green text-primary-foreground" : "bg-destructive text-destructive-foreground"}>
                          {reg.status}
                        </Badge>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="activity">
            <div className="gov-card">
              <div className="p-4 border-b">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-semibold flex items-center gap-2">
                    <Activity className="h-4 w-4" /> Voter Activity Logs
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

              <div className="divide-y max-h-96 overflow-y-auto">
                {loading ? (
                  <div className="p-4 text-center text-muted-foreground">Loading voter activities...</div>
                ) : activityLogs.length === 0 ? (
                  <div className="p-4 text-center text-muted-foreground">No voter activities yet</div>
                ) : (
                  activityLogs
                    .filter((log) =>
                      selectedActivityFilter === "all" || log.action === selectedActivityFilter
                    )
                    .map((log) => (
                      <div key={log.id} className="p-4 hover:bg-muted/50 transition-colors">
                        <div className="flex flex-col md:flex-row md:items-start gap-3">
                          <div className="flex items-center gap-2 flex-shrink-0">
                            <Clock className="h-4 w-4 text-muted-foreground" />
                            <span className="text-xs text-muted-foreground whitespace-nowrap">
                              {new Date(log.timestamp).toLocaleString()}
                            </span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <Badge className={getActivityBadgeColor(log.action)}>
                                {log.action}
                              </Badge>
                            </div>
                            <p className="text-sm font-medium mt-1">{log.userName}</p>
                            {log.metadata && (
                              <p className="text-xs text-muted-foreground mt-1">
                                {log.metadata}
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

          <TabsContent value="reports">
            <div className="gov-card p-6">
              <h2 className="font-semibold mb-4">Constituency Polling Statistics</h2>
              {stats ? (
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium">{stats.constituency}</span>
                      <span className="text-muted-foreground">{stats.totalVoters > 0 ? ((stats.votedCount / stats.totalVoters) * 100).toFixed(1) : "0"}%</span>
                    </div>
                    <div className="h-3 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-india-green rounded-full transition-all"
                        style={{ width: `${stats.totalVoters > 0 ? (stats.votedCount / stats.totalVoters) * 100 : 0}%` }}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {stats.votedCount.toLocaleString()} votes • {stats.totalVoters.toLocaleString()} total voters
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-muted-foreground">Loading statistics...</p>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </GovLayout>
  );
}
