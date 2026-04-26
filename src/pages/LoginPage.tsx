import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import GovLayout from "@/components/GovLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LogIn, AlertCircle } from "lucide-react";

// Demo credentials for testing
const demoCredentials = {
  voter: { email: "rajesh@example.com", password: "voter123" },
  blo: { email: "anil.blo@gov.in", password: "blo123" },
  admin: { email: "admin@eci.gov.in", password: "admin123" },
};

const CONSTITUENCIES = ["Delhi North", "Mumbai Central", "Delhi South"];

export default function LoginPage() {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [constituency, setConstituency] = useState<string>("");
  const [isBLOLogin, setIsBLOLogin] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    
    // Validate BLO constituency selection
    if (isBLOLogin && !constituency) {
      setError("Please select your constituency");
      return;
    }

    setLoading(true);
    const result = await login(email, password, isBLOLogin ? constituency : undefined);
    setLoading(false);
    if (result.success) {
      // Give a moment for state to update, then redirect based on user context
      setTimeout(() => {
        if (user?.role === "admin") navigate("/admin");
        else if (user?.role === "blo") navigate("/blo");
        else navigate("/voter");
      }, 100);
    } else {
      setError(result.message);
    }
  };

  const fillDemo = (role: "voter" | "blo" | "admin") => {
    setEmail(demoCredentials[role].email);
    setPassword(demoCredentials[role].password);
    if (role === "blo") {
      setIsBLOLogin(true);
      setConstituency("Delhi North");
    } else {
      setIsBLOLogin(false);
      setConstituency("");
    }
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

              {/* BLO Constituency Selector - appears when email starts with BLO domain */}
              {email.includes("blo") && (
                <div>
                  <Label htmlFor="constituency">Select Your Constituency</Label>
                  <Select value={constituency} onValueChange={(value) => { setConstituency(value); setIsBLOLogin(true); }}>
                    <SelectTrigger id="constituency" className="mt-1">
                      <SelectValue placeholder="Choose constituency" />
                    </SelectTrigger>
                    <SelectContent>
                      {CONSTITUENCIES.map((const_name) => (
                        <SelectItem key={const_name} value={const_name}>
                          {const_name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground mt-1">
                    {constituency ? `✓ Verification requests from ${constituency} will be shown` : "Select your constituency to view its voter verification requests"}
                  </p>
                </div>
              )}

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
