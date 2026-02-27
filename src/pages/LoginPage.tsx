import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import GovLayout from "@/components/GovLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LogIn, AlertCircle } from "lucide-react";
import { demoCredentials } from "@/data/mockData";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const result = await login(email, password);
    setLoading(false);
    if (result.success) {
      // Redirect based on user role
      const stored = JSON.parse(localStorage.getItem("gov_vote_user") || "{}");
      switch (stored.role) {
        case "admin": navigate("/admin"); break;
        case "blo": navigate("/blo"); break;
        default: navigate("/voter");
      }
    } else {
      setError(result.message);
    }
  };

  const fillDemo = (role: "voter" | "blo" | "admin") => {
    setEmail(demoCredentials[role].email);
    setPassword(demoCredentials[role].password);
  };

  return (
    <GovLayout>
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-md mx-auto">
          <div className="gov-card p-8">
            <div className="text-center mb-6">
              <div className="inline-flex items-center justify-center h-14 w-14 rounded-full bg-navy text-primary-foreground mb-3">
                <LogIn className="h-6 w-6" />
              </div>
              <h1 className="text-2xl font-display font-bold">Secure Login</h1>
              <p className="text-sm text-muted-foreground mt-1">Access your voting account</p>
            </div>

            {error && (
              <div className="flex items-center gap-2 bg-destructive/10 text-destructive px-4 py-3 rounded-md mb-4 text-sm">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="email">Email Address</Label>
                <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter your email" required className="mt-1" />
              </div>
              <div>
                <Label htmlFor="password">Password</Label>
                <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" required className="mt-1" />
              </div>
              <Button type="submit" className="w-full bg-navy hover:bg-navy-dark" disabled={loading}>
                {loading ? "Authenticating..." : "Login"}
              </Button>
            </form>

            <div className="mt-6 pt-4 border-t">
              <p className="text-xs text-muted-foreground mb-3 text-center">Quick Demo Login:</p>
              <div className="flex gap-2">
                {(["voter", "blo", "admin"] as const).map((role) => (
                  <Button key={role} variant="outline" size="sm" className="flex-1 text-xs" onClick={() => fillDemo(role)}>
                    {role.toUpperCase()}
                  </Button>
                ))}
              </div>
            </div>

            <p className="text-sm text-center text-muted-foreground mt-6">
              Don't have an account?{" "}
              <Link to="/register" className="text-secondary font-medium hover:underline">Register here</Link>
            </p>
          </div>
        </div>
      </div>
    </GovLayout>
  );
}
