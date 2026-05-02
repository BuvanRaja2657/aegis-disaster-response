import { motion, AnimatePresence } from "framer-motion";
import { 
  Home, 
  Map as MapIcon, 
  Newspaper, 
  Activity, 
  Settings, 
  ShieldAlert,
  Network,
  BookOpen,
  User
} from "lucide-react";
import { NavLink, useLocation } from "react-router-dom";
import { useState } from "react";
import SettingsModal from "./SettingsModal";
import { useAuth } from "../context/AuthContext";

const navItems = [
  { to: "/", label: "Home", icon: Home },
  { to: "/map", label: "Tactical", icon: MapIcon, adminOnly: true },
  { to: "/news", label: "Intelligence", icon: Newspaper },
  { to: "/network", label: "Network", icon: Network, adminOnly: true },
  { to: "/manual", label: "Protocols", icon: BookOpen },
];

export default function Layout({ children }) {
  const location = useLocation();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const { user, signOut } = useAuth();

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#0A0A0B] text-zinc-100 selection:bg-brand-orange/30">
      <div className="scanline" />
      
      {/* Fixed Settings Gear */}
      <button 
        onClick={() => setIsSettingsOpen(true)}
        className="fixed top-6 left-6 z-[100] p-3 rounded-2xl glass-morphism border border-white/10 hover:border-brand-orange/50 transition-all group shadow-2xl"
      >
        <Settings className="w-6 h-6 text-zinc-400 group-hover:text-brand-orange group-hover:rotate-90 transition-all duration-500" />
      </button>

      {/* Sidebar */}
      <aside className="relative z-50 flex h-full w-24 flex-col items-center border-r border-white/5 bg-black/40 py-8 backdrop-blur-2xl">
        <div className="mb-12 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-orange/10 border border-brand-orange/30 glow-orange">
          <ShieldAlert className="w-8 h-8 text-brand-orange" />
        </div>

        <nav className="flex flex-1 flex-col gap-6">
          {navItems.filter(item => !item.adminOnly || user?.role !== 'civilian').map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `group relative flex flex-col items-center justify-center p-3 transition-all duration-300 ${
                  isActive 
                    ? "text-brand-orange" 
                    : "text-zinc-500 hover:text-white"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon className={`w-6 h-6 mb-1 transition-transform group-hover:scale-110 ${isActive ? "drop-shadow-[0_0_8px_rgba(255,94,0,0.5)]" : ""}`} />
                  <span className="text-[8px] font-black uppercase tracking-tighter opacity-0 group-hover:opacity-100 transition-opacity">
                    {label}
                  </span>
                  {isActive && (
                    <motion.div
                      layoutId="sidebar-active"
                      className="absolute left-0 h-10 w-1 rounded-r-full bg-brand-orange glow-orange"
                      transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto flex flex-col gap-6">
          <button 
            onClick={signOut}
            className="w-10 h-10 rounded-full border border-white/10 bg-white/5 flex items-center justify-center overflow-hidden hover:border-brand-red/50 transition-all group"
          >
            <User className="w-6 h-6 text-zinc-400 group-hover:text-brand-red" />
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="relative flex-1 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="h-full w-full overflow-y-auto custom-scrollbar"
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>

      <SettingsModal 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)} 
      />
    </div>
  );
}
