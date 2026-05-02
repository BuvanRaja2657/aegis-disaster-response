import { motion, AnimatePresence } from "framer-motion";
import { X, User, Globe, FileText, BookOpen, Save, CheckCircle2 } from "lucide-react";
import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../lib/supabase";
import { useOffline } from "../lib/useOffline";

const tabs = [
  { id: "account", label: "Account", icon: User },
  { id: "language", label: "Language", icon: Globe },
  { id: "terms", label: "Terms", icon: FileText },
];

export default function SettingsModal({ isOpen, onClose }) {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("account");
  const [fullName, setFullName] = useState("");
  const [language, setLanguage] = useState("English (US)");
  const [darkMode, setDarkMode] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [bandwidthSaver, setBandwidthSaver] = useState(false);
  const [refreshRate, setRefreshRate] = useState(15);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const isOffline = useOffline();

  useEffect(() => {
    if (user) {
      setFullName(user.user_metadata?.full_name || "");
      fetchSettings();
    }
  }, [user]);

  const fetchSettings = async () => {
    if (!navigator.onLine) {
      const cached = localStorage.getItem('user_settings_' + user.id);
      if (cached) setLanguage(JSON.parse(cached).language_preference || "English (US)");
      return;
    }
    try {
      const { data, error } = await supabase
        .from("user_settings")
        .select("*")
        .eq("user_id", user.id)
        .single();
      
      if (data) {
        setLanguage(data.language_preference || "English (US)");
        if (data.dark_mode !== undefined) setDarkMode(data.dark_mode);
        if (data.sound_enabled !== undefined) setSoundEnabled(data.sound_enabled);
        if (data.bandwidth_saver !== undefined) setBandwidthSaver(data.bandwidth_saver);
        if (data.refresh_rate !== undefined) setRefreshRate(data.refresh_rate);
        localStorage.setItem('user_settings_' + user.id, JSON.stringify(data));
      }
    } catch (err) {
      const cached = localStorage.getItem('user_settings_' + user.id);
      if (cached) {
        const parsed = JSON.parse(cached);
        setLanguage(parsed.language_preference || "English (US)");
        if (parsed.dark_mode !== undefined) setDarkMode(parsed.dark_mode);
        if (parsed.sound_enabled !== undefined) setSoundEnabled(parsed.sound_enabled);
        if (parsed.bandwidth_saver !== undefined) setBandwidthSaver(parsed.bandwidth_saver);
        if (parsed.refresh_rate !== undefined) setRefreshRate(parsed.refresh_rate);
      }
    }
  };

  const handleUpdate = async () => {
    setSaving(true);
    setSuccess(false);
    
    // Optimistic UI Update for Dark Mode
    if (darkMode) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
    
    try {
      if (isOffline) {
         const cached = JSON.parse(localStorage.getItem('user_settings_' + user.id) || "{}");
         cached.language_preference = language;
         cached.dark_mode = darkMode;
         cached.sound_enabled = soundEnabled;
         cached.bandwidth_saver = bandwidthSaver;
         cached.refresh_rate = refreshRate;
         localStorage.setItem('user_settings_' + user.id, JSON.stringify(cached));
         setSuccess(true);
         setTimeout(() => setSuccess(false), 3000);
         setSaving(false);
         return;
      }
      // Update Auth Metadata
      // Update Auth Metadata
      await supabase.auth.updateUser({
        data: { full_name: fullName }
      });

      // Update User Settings Table
      const { error } = await supabase
        .from("user_settings")
        .upsert({ 
          user_id: user.id, 
          language_preference: language,
          dark_mode: darkMode,
          sound_enabled: soundEnabled,
          bandwidth_saver: bandwidthSaver,
          refresh_rate: refreshRate,
          updated_at: new Date().toISOString()
        });

      if (error) throw error;
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-md"
          />
          <motion.div
            initial={{ opacity: 0, x: "-100%" }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: "-100%" }}
            className="fixed left-0 top-0 bottom-0 z-[101] w-full max-w-md glass-morphism-heavy border-r border-white/10 p-10 flex flex-col"
          >
            <div className="flex items-center justify-between mb-10">
              <div>
                <h2 className="text-3xl font-black uppercase tracking-tight">System Node</h2>
                <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest mt-1">Configuration DCC-Alpha-9</p>
              </div>
              <button onClick={onClose} className="p-3 rounded-full hover:bg-white/5 transition-colors">
                <X className="w-6 h-6 text-zinc-500" />
              </button>
            </div>

            <div className="flex gap-2 mb-10 overflow-x-auto pb-2 custom-scrollbar">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${
                    activeTab === tab.id
                      ? "bg-brand-orange text-white glow-orange"
                      : "bg-white/5 text-zinc-500 hover:text-white"
                  }`}
                >
                  <tab.icon className="w-4 h-4" />
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex-1 space-y-8">
              {activeTab === "account" && (
                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] text-zinc-500 uppercase tracking-widest font-black">Operator Identity</label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full px-6 py-4 rounded-2xl bg-white/5 border border-white/5 focus:border-brand-orange/50 transition-all outline-none text-sm font-bold"
                      placeholder="Satellite Operator Name"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] text-zinc-500 uppercase tracking-widest font-black">Communications ID</label>
                    <div className="px-6 py-4 rounded-2xl bg-white/5 border border-white/5 text-sm font-bold text-zinc-400">
                      {user?.email}
                    </div>
                  </div>

                  <div className="space-y-4 pt-6 border-t border-white/5">
                    <label className="text-[10px] text-zinc-500 uppercase tracking-widest font-black">System Preferences</label>
                    <div className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5">
                      <span className="text-sm font-bold text-zinc-300">Auditory Alerts</span>
                      <button 
                        onClick={() => setSoundEnabled(!soundEnabled)}
                        className={`w-12 h-6 rounded-full relative transition-colors ${soundEnabled ? 'bg-brand-orange' : 'bg-zinc-700'}`}
                      >
                        <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${soundEnabled ? 'left-7' : 'left-1'}`} />
                      </button>
                    </div>
                    <div className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5">
                      <span className="text-sm font-bold text-zinc-300">Bandwidth Saver (Low Res)</span>
                      <button 
                        onClick={() => setBandwidthSaver(!bandwidthSaver)}
                        className={`w-12 h-6 rounded-full relative transition-colors ${bandwidthSaver ? 'bg-brand-orange' : 'bg-zinc-700'}`}
                      >
                        <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${bandwidthSaver ? 'left-7' : 'left-1'}`} />
                      </button>
                    </div>
                    <div className="p-4 rounded-2xl bg-white/5 border border-white/5">
                      <div className="flex justify-between mb-4">
                        <span className="text-sm font-bold text-zinc-300">Telemetry Refresh Rate</span>
                        <span className="text-sm font-black text-brand-orange">{refreshRate}s</span>
                      </div>
                      <input 
                        type="range" 
                        min="5" 
                        max="60" 
                        step="5"
                        value={refreshRate}
                        onChange={(e) => setRefreshRate(parseInt(e.target.value))}
                        className="w-full accent-brand-orange"
                      />
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "language" && (
                <div className="space-y-4">
                  <label className="text-[10px] text-zinc-500 uppercase tracking-widest font-black">Tactical Interface Language</label>
                  {["English (US)", "Spanish", "Japanese", "Mandarin"].map((lang) => (
                    <button 
                      key={lang} 
                      onClick={() => setLanguage(lang)}
                      className={`w-full p-6 rounded-3xl border transition-all flex items-center justify-between ${
                        language === lang 
                          ? "bg-brand-orange/10 border-brand-orange text-white" 
                          : "bg-white/5 border-white/5 text-zinc-500 hover:text-white"
                      }`}
                    >
                      <span className="font-bold">{lang}</span>
                      {language === lang && <CheckCircle2 className="w-5 h-5 text-brand-orange" />}
                    </button>
                  ))}
                  <label className="text-[10px] text-zinc-500 uppercase tracking-widest font-black mt-6 block">Tactical Theme</label>
                  <button 
                    onClick={() => setDarkMode(!darkMode)}
                    className={`w-full p-6 rounded-3xl border transition-all flex items-center justify-between ${
                      darkMode 
                        ? "bg-brand-orange/10 border-brand-orange text-white" 
                        : "bg-white/5 border-white/5 text-zinc-500 hover:text-white"
                    }`}
                  >
                    <span className="font-bold">Dark Mode Enabled</span>
                    {darkMode && <CheckCircle2 className="w-5 h-5 text-brand-orange" />}
                  </button>
                </div>
              )}
            </div>

            <div className="mt-auto space-y-4">
              <button
                onClick={handleUpdate}
                disabled={saving}
                className="w-full py-5 bg-brand-orange text-white rounded-3xl font-black uppercase tracking-widest text-xs hover:bg-orange-600 transition-all flex items-center justify-center gap-3 glow-orange"
              >
                {saving ? "Synchronizing..." : (success ? "Link Established" : "Apply Changes")}
                {!saving && !success && <Save className="w-4 h-4" />}
                {success && <CheckCircle2 className="w-4 h-4" />}
              </button>
              <p className="text-[8px] text-zinc-700 text-center font-black uppercase tracking-widest">
                Protocol: End-to-End Encryption Enabled
              </p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
