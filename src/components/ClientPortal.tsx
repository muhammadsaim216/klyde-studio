import React, { useState, useEffect } from "react";
import { supabase } from "../lib/supabaseClient";
import AuthPage from "./AuthPage";
import ClientDashboard from "./ClientDashboard";
import AdminDashboard from "./AdminDashboard";
import { motion } from "motion/react";
import { X, Shield, Sparkles } from "lucide-react";

interface ClientPortalProps {
  onClose: () => void;
}

export default function ClientPortal({ onClose }: ClientPortalProps) {
  const [user, setUser] = useState<any | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isAdminView, setIsAdminView] = useState(false);
  const [userRole, setUserRole] = useState<string>("client");

  // Monitor Supabase Auth session state
  useEffect(() => {
    // First try custom local storage session
    const localSession = localStorage.getItem("klyde_custom_session");
    if (localSession) {
      try {
        const parsed = JSON.parse(localSession);
        setUser(parsed);
        setAuthLoading(false);
        return;
      } catch (e) {
        console.error("Failed to parse custom local session:", e);
      }
    }

    // Fetch initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session && !localStorage.getItem("klyde_custom_session")) {
        setUser({
          ...session.user,
          uid: session.user.id
        });
      }
      setAuthLoading(false);
    });

    // Subscribe to Auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!localStorage.getItem("klyde_custom_session")) {
        if (session?.user) {
          setUser({
            ...session.user,
            uid: session.user.id
          });
        } else {
          setUser(null);
        }
      }
      setAuthLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Monitor user role and enforce RBAC clearance
  useEffect(() => {
    if (!user) {
      setUserRole("client");
      setIsAdminView(false);
      return;
    }

    const checkRole = async () => {
      try {
        const email = (user.email || "").toLowerCase();
        if (email === "howsaim216@gmail.com") {
          setUserRole("admin");
          return;
        }

        if (user.role) {
          setUserRole(user.role);
          return;
        }

        const { data, error } = await supabase
          .from("users")
          .select("role")
          .eq("uid", user.uid || user.id)
          .single();

        if (!error && data?.role) {
          setUserRole(data.role);
        } else {
          setUserRole("client");
        }
      } catch (err) {
        console.error("Error checking user role in portal:", err);
        setUserRole("client");
      }
    };

    checkRole();
  }, [user]);

  const handleLogout = async () => {
    try {
      localStorage.removeItem("klyde_custom_session");
      await supabase.auth.signOut();
      setUser(null);
    } catch (err) {
      console.error("Error signing out:", err);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 overflow-y-auto bg-[#0A0A0A] grid-bg flex flex-col min-h-screen"
    >
      {/* Background radial overlays */}
      <div className="absolute top-0 right-0 w-[450px] h-[450px] rounded-full radial-glow opacity-10 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[450px] h-[450px] rounded-full radial-glow opacity-10 pointer-events-none" />

      {/* Portal Header */}
      <header className="border-b border-white/5 py-5 px-6 md:px-12 relative z-10 bg-[#0A0A0B]/80 backdrop-blur-xl sticky top-0">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          
          <div className="flex items-center gap-3">
            <span className="font-display text-lg md:text-xl font-black tracking-tighter text-white">
              KLYDE WORKSPACE
            </span>
            <span className="w-1.5 h-1.5 bg-accent rounded-full animate-pulse"></span>
            <span className="hidden sm:inline-block font-mono text-[9px] tracking-widest text-text-muted border border-white/10 px-2 py-0.5 rounded uppercase">
              CLIENT HUB v2.1
            </span>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-text-muted hover:text-white hover:bg-white/5 rounded-full transition-all cursor-pointer focus:outline-none focus:ring-1 focus:ring-accent flex items-center gap-1 text-xs font-mono"
            aria-label="Exit workspace portal"
          >
            <span className="hidden sm:inline font-mono tracking-widest text-[9px] uppercase">Return to Site</span>
            <X className="w-4 h-4" />
          </button>

        </div>
      </header>

      {/* Core Workspace Canvas */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 md:px-12 py-12 flex flex-col justify-center relative z-10">
        {authLoading ? (
          <div className="flex flex-col items-center justify-center gap-3 py-24">
            <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin"></div>
            <span className="font-mono text-[10px] tracking-widest text-text-muted uppercase">
              DECRYPTING PORTAL STATUS...
            </span>
          </div>
        ) : user ? (
          // Authenticated Workspace
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          >
            {isAdminView && userRole === "admin" ? (
              <AdminDashboard 
                user={user} 
                onLogout={handleLogout} 
                onBackToClient={() => setIsAdminView(false)} 
              />
            ) : (
              <ClientDashboard 
                user={user} 
                onLogout={handleLogout} 
                onSwitchToAdmin={userRole === "admin" ? () => setIsAdminView(true) : undefined}
              />
            )}
          </motion.div>
        ) : (
          // Guest Workspace Access
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-md w-full mx-auto"
          >
            {/* Elite Brand Header inside Guest View */}
            <div className="flex justify-center mb-6">
              <div className="p-3 bg-white/5 border border-white/10 rounded-full">
                <Shield className="w-6 h-6 text-accent" />
              </div>
            </div>

            <div className="bg-surface-elevated/40 border border-white/5 p-8 md:p-10 rounded-lg relative overflow-hidden backdrop-blur-md">
              <div className="absolute top-0 right-0 w-24 h-24 radial-glow opacity-20 pointer-events-none" />
              <AuthPage onSuccess={(customUser) => {
                if (customUser) {
                  setUser(customUser);
                }
              }} onClose={onClose} />
            </div>
          </motion.div>
        )}
      </main>

      {/* Portal Footer */}
      <footer className="border-t border-white/5 py-6 px-6 md:px-12 bg-[#0A0A0B]/80 backdrop-blur-xl relative z-10 text-center sm:text-left">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4 text-[10px] font-mono text-text-muted">
          <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-6">
            <span>© 2026 KLYDE STUDIO. ALL RIGHTS RESERVED.</span>
            <span className="hidden sm:inline text-white/5">|</span>
            <span className="flex items-center gap-1 text-accent">
              <Sparkles className="w-3.5 h-3.5 animate-pulse" />
              SUPABASE PERSISTENCE ACTIVE
            </span>
          </div>
          <div className="flex gap-6">
            <a href="#" className="hover:text-white transition-colors">SECURITY POLICIES</a>
            <a href="#" className="hover:text-white transition-colors">SUPPORT COORDINATES</a>
          </div>
        </div>
      </footer>
    </motion.div>
  );
}
