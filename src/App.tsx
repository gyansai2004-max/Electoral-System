import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";

import HomePage from "./pages/HomePage";
import AboutPage from "./pages/AboutPage";
import GuidelinesPage from "./pages/GuidelinesPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import VoterDashboard from "./pages/voter/VoterDashboard";
import VotePage from "./pages/voter/VotePage";
import ConfirmationPage from "./pages/voter/ConfirmationPage";
import BLODashboard from "./pages/blo/BLODashboard";
import AdminDashboard from "./pages/admin/AdminDashboard";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            {/* Public */}
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/guidelines" element={<GuidelinesPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Voter */}
            <Route path="/voter" element={<ProtectedRoute allowedRoles={["voter"]}><VoterDashboard /></ProtectedRoute>} />
            <Route path="/voter/vote" element={<ProtectedRoute allowedRoles={["voter"]}><VotePage /></ProtectedRoute>} />
            <Route path="/voter/confirmation" element={<ProtectedRoute allowedRoles={["voter"]}><ConfirmationPage /></ProtectedRoute>} />

            {/* BLO */}
            <Route path="/blo" element={<ProtectedRoute allowedRoles={["blo"]}><BLODashboard /></ProtectedRoute>} />

            {/* Admin */}
            <Route path="/admin" element={<ProtectedRoute allowedRoles={["admin"]}><AdminDashboard /></ProtectedRoute>} />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
