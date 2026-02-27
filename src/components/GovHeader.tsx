import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import emblemImg from "@/assets/emblem.png";
import { Menu, X, LogOut, User, ChevronDown } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function GovHeader() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const getDashboardLink = () => {
    if (!user) return "/";
    switch (user.role) {
      case "admin": return "/admin";
      case "blo": return "/blo";
      default: return "/voter";
    }
  };

  return (
    <>
      {/* Tricolor Bar */}
      <div className="tricolor-bar" />

      {/* Main Header */}
      <header className="gov-header-gradient text-primary-foreground">
        <div className="container mx-auto px-4">
          {/* Top row */}
          <div className="flex items-center justify-between py-3">
            <Link to="/" className="flex items-center gap-3">
              <img src={emblemImg} alt="National Emblem" className="h-12 w-12 rounded-full bg-primary-foreground/10 p-1" />
              <div>
                <h1 className="text-lg font-bold font-display leading-tight tracking-wide">
                  Election Commission of India
                </h1>
                <p className="text-xs opacity-80 font-body">
                  Government Online Voting System
                </p>
              </div>
            </Link>

            {/* Desktop nav */}
            <nav className="hidden md:flex items-center gap-1">
              <Link to="/" className="px-3 py-2 text-sm rounded hover:bg-primary-foreground/10 transition-colors">
                Home
              </Link>
              <Link to="/about" className="px-3 py-2 text-sm rounded hover:bg-primary-foreground/10 transition-colors">
                About
              </Link>
              <Link to="/guidelines" className="px-3 py-2 text-sm rounded hover:bg-primary-foreground/10 transition-colors">
                Guidelines
              </Link>

              {isAuthenticated && user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="flex items-center gap-2 px-3 py-2 text-sm rounded hover:bg-primary-foreground/10 transition-colors ml-2">
                      <User className="h-4 w-4" />
                      {user.name}
                      <ChevronDown className="h-3 w-3" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    <DropdownMenuItem className="text-xs text-muted-foreground" disabled>
                      Role: {user.role.toUpperCase()}
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => navigate(getDashboardLink())}>
                      Dashboard
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleLogout} className="text-destructive">
                      <LogOut className="h-4 w-4 mr-2" />
                      Logout
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <div className="flex items-center gap-2 ml-3">
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10 bg-transparent"
                    onClick={() => navigate("/login")}
                  >
                    Login
                  </Button>
                  <Button
                    size="sm"
                    className="bg-saffron text-primary-foreground hover:bg-saffron/90"
                    onClick={() => navigate("/register")}
                  >
                    Register
                  </Button>
                </div>
              )}
            </nav>

            {/* Mobile toggle */}
            <button
              className="md:hidden p-2 rounded hover:bg-primary-foreground/10"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile nav */}
        {mobileOpen && (
          <nav className="md:hidden border-t border-primary-foreground/10 px-4 pb-4 pt-2 space-y-1 animate-fade-in">
            <Link to="/" className="block px-3 py-2 text-sm rounded hover:bg-primary-foreground/10" onClick={() => setMobileOpen(false)}>Home</Link>
            <Link to="/about" className="block px-3 py-2 text-sm rounded hover:bg-primary-foreground/10" onClick={() => setMobileOpen(false)}>About</Link>
            <Link to="/guidelines" className="block px-3 py-2 text-sm rounded hover:bg-primary-foreground/10" onClick={() => setMobileOpen(false)}>Guidelines</Link>
            {isAuthenticated && user ? (
              <>
                <Link to={getDashboardLink()} className="block px-3 py-2 text-sm rounded hover:bg-primary-foreground/10" onClick={() => setMobileOpen(false)}>Dashboard</Link>
                <button className="block w-full text-left px-3 py-2 text-sm rounded hover:bg-primary-foreground/10 text-saffron" onClick={() => { handleLogout(); setMobileOpen(false); }}>Logout</button>
              </>
            ) : (
              <>
                <Link to="/login" className="block px-3 py-2 text-sm rounded hover:bg-primary-foreground/10" onClick={() => setMobileOpen(false)}>Login</Link>
                <Link to="/register" className="block px-3 py-2 text-sm rounded bg-saffron/20" onClick={() => setMobileOpen(false)}>Register</Link>
              </>
            )}
          </nav>
        )}
      </header>
    </>
  );
}
