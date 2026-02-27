import { useState } from "react";
import GovLayout from "@/components/GovLayout";
import { useAuth } from "@/contexts/AuthContext";
import { mockVoterRegistrations, mockConstituencyStats } from "@/data/mockData";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CheckCircle, XCircle, Users, BarChart3, FileText, Clock } from "lucide-react";

export default function BLODashboard() {
  const { user } = useAuth();
  const [registrations, setRegistrations] = useState(mockVoterRegistrations);
  const stats = mockConstituencyStats.find((s) => s.constituency === user?.constituency) || mockConstituencyStats[0];

  const handleApprove = (id: string) => {
    setRegistrations((prev) => prev.map((r) => r.id === id ? { ...r, status: "approved" as const } : r));
  };

  const handleReject = (id: string) => {
    setRegistrations((prev) => prev.map((r) => r.id === id ? { ...r, status: "rejected" as const } : r));
  };

  const pendingCount = registrations.filter((r) => r.status === "pending").length;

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
          {[
            { label: "Total Voters", value: stats.totalVoters.toLocaleString(), icon: Users },
            { label: "Voted", value: stats.votedCount.toLocaleString(), icon: CheckCircle },
            { label: "Turnout", value: `${((stats.votedCount / stats.totalVoters) * 100).toFixed(1)}%`, icon: BarChart3 },
            { label: "Pending Verification", value: pendingCount.toString(), icon: Clock },
          ].map((s, i) => (
            <div key={i} className="gov-card p-4">
              <div className="flex items-center gap-2 mb-2">
                <s.icon className="h-4 w-4 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">{s.label}</span>
              </div>
              <p className="text-2xl font-bold font-display">{s.value}</p>
            </div>
          ))}
        </div>

        <Tabs defaultValue="verification" className="space-y-4">
          <TabsList>
            <TabsTrigger value="verification">Voter Verification</TabsTrigger>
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

          <TabsContent value="reports">
            <div className="gov-card p-6">
              <h2 className="font-semibold mb-4">Constituency Polling Statistics</h2>
              <div className="space-y-4">
                {mockConstituencyStats.map((cs) => (
                  <div key={cs.constituency}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium">{cs.constituency}</span>
                      <span className="text-muted-foreground">{((cs.votedCount / cs.totalVoters) * 100).toFixed(1)}%</span>
                    </div>
                    <div className="h-3 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-india-green rounded-full transition-all"
                        style={{ width: `${(cs.votedCount / cs.totalVoters) * 100}%` }}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {cs.votedCount.toLocaleString()} / {cs.totalVoters.toLocaleString()} voters
                    </p>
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
