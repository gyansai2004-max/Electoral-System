import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import GovLayout from "@/components/GovLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { UserPlus, AlertCircle, CheckCircle } from "lucide-react";

const constituencies = ["Delhi-Central", "Delhi-South", "Delhi-North", "Mumbai-South", "Mumbai-North", "Chennai-North", "Kolkata-East", "Pune-West", "Nagpur-Central"];

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "", constituency: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    if (!form.constituency) {
      setError("Please select your constituency");
      return;
    }
    setLoading(true);
    const result = await register({ name: form.name, email: form.email, password: form.password, constituency: form.constituency });
    setLoading(false);
    if (result.success) {
      setSuccess(true);
      setTimeout(() => navigate("/voter"), 2000);
    } else {
      setError(result.message);
    }
  };

  return (
    <GovLayout>
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-md mx-auto">
          <div className="gov-card p-8">
            <div className="text-center mb-6">
              <div className="inline-flex items-center justify-center h-14 w-14 rounded-full bg-india-green text-primary-foreground mb-3">
                <UserPlus className="h-6 w-6" />
              </div>
              <h1 className="text-2xl font-display font-bold">Voter Registration</h1>
              <p className="text-sm text-muted-foreground mt-1">Register for online voting access</p>
            </div>

            {success && (
              <div className="flex items-center gap-2 bg-india-green/10 text-india-green px-4 py-3 rounded-md mb-4 text-sm">
                <CheckCircle className="h-4 w-4 shrink-0" />
                Registration successful! Redirecting to dashboard...
              </div>
            )}

            {error && (
              <div className="flex items-center gap-2 bg-destructive/10 text-destructive px-4 py-3 rounded-md mb-4 text-sm">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="name">Full Name (as per ID)</Label>
                <Input id="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Enter your full name" required className="mt-1" />
              </div>
              <div>
                <Label htmlFor="email">Email Address</Label>
                <Input id="email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Enter your email" required className="mt-1" />
              </div>
              <div>
                <Label htmlFor="constituency">Constituency</Label>
                <Select value={form.constituency} onValueChange={(v) => setForm({ ...form, constituency: v })}>
                  <SelectTrigger className="mt-1"><SelectValue placeholder="Select constituency" /></SelectTrigger>
                  <SelectContent>
                    {constituencies.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="password">Password</Label>
                <Input id="password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Min 6 characters" required className="mt-1" />
              </div>
              <div>
                <Label htmlFor="confirmPassword">Confirm Password</Label>
                <Input id="confirmPassword" type="password" value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} placeholder="Repeat password" required className="mt-1" />
              </div>
              <Button type="submit" className="w-full bg-india-green hover:bg-india-green/90" disabled={loading || success}>
                {loading ? "Registering..." : "Register"}
              </Button>
            </form>

            <p className="text-sm text-center text-muted-foreground mt-6">
              Already registered?{" "}
              <Link to="/login" className="text-secondary font-medium hover:underline">Login here</Link>
            </p>
          </div>
        </div>
      </div>
    </GovLayout>
  );
}
