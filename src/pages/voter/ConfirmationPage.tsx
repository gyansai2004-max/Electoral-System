import GovLayout from "@/components/GovLayout";
import { useAuth } from "@/contexts/AuthContext";
import { CheckCircle, Shield, Hash } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

export default function ConfirmationPage() {
  const { user } = useAuth();
  const receiptId = `ECI-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

  return (
    <GovLayout>
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-lg mx-auto text-center">
          <div className="gov-card p-8">
            <div className="inline-flex items-center justify-center h-20 w-20 rounded-full bg-india-green/10 mb-6">
              <CheckCircle className="h-10 w-10 text-india-green" />
            </div>

            <h1 className="text-3xl font-display font-bold mb-2">Vote Recorded</h1>
            <p className="text-muted-foreground mb-6">
              Your vote has been encrypted and securely stored.
            </p>

            <div className="tricolor-bar rounded mb-6" />

            <div className="bg-muted/50 rounded-md p-4 space-y-3 text-left text-sm mb-6">
              <div className="flex items-center gap-3">
                <Hash className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Receipt Number</p>
                  <p className="font-mono font-semibold">{receiptId}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Shield className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Encryption</p>
                  <p className="font-semibold">AES-256-CBC</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Timestamp</p>
                  <p className="font-semibold">{new Date().toLocaleString()}</p>
                </div>
              </div>
            </div>

            <p className="text-xs text-muted-foreground mb-6">
              Your vote cannot be traced back to your identity. Save your receipt number for your records.
            </p>

            <Button asChild className="bg-navy hover:bg-navy-dark">
              <Link to="/voter">Return to Dashboard</Link>
            </Button>
          </div>
        </div>
      </div>
    </GovLayout>
  );
}
