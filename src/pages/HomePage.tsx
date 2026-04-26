import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import GovLayout from "@/components/GovLayout";
import heroImg from "@/assets/hero-voting.png";
import { Shield, Users, Lock, CheckCircle, ArrowRight, Vote } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import apiClient from "@/lib/apiClient";
import { Election } from "@/types";

export default function HomePage() {
  const { isAuthenticated, user } = useAuth();
  const [activeElection, setActiveElection] = useState<Election | null>(null);

  useEffect(() => {
    const fetchActiveElection = async () => {
      try {
        const response = await apiClient.getElections();
        if (response.elections) {
          const active = response.elections.find((e: Election) => e.status === "active");
          setActiveElection(active || null);
        }
      } catch (error) {
        console.error("Failed to fetch elections:", error);
      }
    };

    fetchActiveElection();
  }, []);

  return (
    <GovLayout>
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img src={heroImg} alt="Citizens voting" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-navy/95 via-navy/80 to-navy/40" />
        </div>
        <div className="relative container mx-auto px-4 py-20 md:py-28">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-saffron/20 border border-saffron/30 text-saffron px-3 py-1 rounded-full text-sm mb-6">
              <Vote className="h-4 w-4" />
              {activeElection ? "Active Election in Progress" : "Upcoming Elections"}
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold text-primary-foreground leading-tight mb-6">
              Your Vote,{" "}
              <span className="text-saffron">Your Voice</span>
            </h1>
            <p className="text-lg text-primary-foreground/80 mb-8 leading-relaxed max-w-lg">
              Secure, transparent, and accessible online voting for every citizen of India. 
              Exercise your democratic right from anywhere.
            </p>
            <div className="flex flex-wrap gap-3">
              {!isAuthenticated ? (
                <>
                  <Button size="lg" className="bg-saffron text-primary-foreground hover:bg-saffron/90 font-semibold" asChild>
                    <Link to="/register">
                      Register to Vote <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                  <Button size="lg" variant="outline" className="border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10 bg-transparent" asChild>
                    <Link to="/login">Login</Link>
                  </Button>
                </>
              ) : (
                <Button size="lg" className="bg-saffron text-primary-foreground hover:bg-saffron/90 font-semibold" asChild>
                  <Link to={user?.role === "admin" ? "/admin" : user?.role === "blo" ? "/blo" : "/voter"}>
                    Go to Dashboard <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Active Election Banner */}
      {activeElection && (
        <section className="bg-india-green text-primary-foreground">
          <div className="container mx-auto px-4 py-4 flex flex-col md:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="h-3 w-3 rounded-full bg-primary-foreground animate-pulse" />
              <span className="font-semibold">{activeElection.title}</span>
              <span className="text-sm opacity-80">— Voting is Live</span>
            </div>
            <Link to="/voter" className="text-sm underline underline-offset-2 hover:opacity-80">
              Cast Your Vote →
            </Link>
          </div>
        </section>
      )}

      {/* Features */}
      <section className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-display font-bold text-foreground mb-3">
            Secure Digital Democracy
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Built with military-grade encryption and multi-layer authentication to ensure every vote counts.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { icon: Shield, title: "AES-256 Encryption", desc: "Every vote is encrypted before storage. No one can trace a vote back to a voter." },
            { icon: Lock, title: "JWT Authentication", desc: "Secure token-based authentication with role-based access control." },
            { icon: Users, title: "Identity Verification", desc: "Multi-step verification by Block Level Officers ensures voter authenticity." },
            { icon: CheckCircle, title: "One Person, One Vote", desc: "Tamper-proof system ensures no duplicate voting with real-time detection." },
          ].map((f, i) => (
            <div key={i} className="gov-card p-6 text-center group hover:border-saffron/30 transition-all">
              <div className="inline-flex items-center justify-center h-12 w-12 rounded-lg bg-accent mb-4">
                <f.icon className="h-6 w-6 text-accent-foreground" />
              </div>
              <h3 className="font-semibold font-display text-lg mb-2">{f.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-muted/50 py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-display font-bold text-center mb-12">How It Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {[
              { step: "01", title: "Register & Verify", desc: "Create your account and get verified by your local BLO with valid ID documents." },
              { step: "02", title: "Cast Your Vote", desc: "Login during the election window, review candidates, and cast your encrypted vote." },
              { step: "03", title: "Confirmation", desc: "Receive a confirmation receipt. Your encrypted vote is securely stored and counted." },
            ].map((s, i) => (
              <div key={i} className="text-center">
                <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-navy text-primary-foreground font-display text-2xl font-bold mb-4">
                  {s.step}
                </div>
                <h3 className="font-display font-bold text-lg mb-2">{s.title}</h3>
                <p className="text-sm text-muted-foreground">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Demo Credentials */}
      <section className="container mx-auto px-4 py-16">
        <div className="gov-card p-6 md:p-8 saffron-accent-border max-w-2xl mx-auto">
          <h3 className="font-display text-xl font-bold mb-4">🔐 Demo Credentials</h3>
          <p className="text-sm text-muted-foreground mb-4">Use these credentials to explore different roles:</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
            {[
              { role: "Voter", email: "rajesh@example.com", pass: "voter123" },
              { role: "BLO", email: "anil.blo@gov.in", pass: "blo123" },
              { role: "Admin", email: "admin@eci.gov.in", pass: "admin123" },
            ].map((c) => (
              <div key={c.role} className="bg-muted/50 rounded p-3">
                <div className="font-semibold text-foreground mb-1">{c.role}</div>
                <div className="text-muted-foreground text-xs break-all">{c.email}</div>
                <div className="text-muted-foreground text-xs">Pass: {c.pass}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </GovLayout>
  );
}
