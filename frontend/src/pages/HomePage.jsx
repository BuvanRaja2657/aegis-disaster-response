import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, ChevronRight, Filter, TrendingUp, History, Radio, Zap, Waves, Wind, Droplets, Thermometer, Flame, Radiation } from "lucide-react";
import { useDisaster } from "../context/DisasterContext";
import { useAuth } from "../context/AuthContext";

const DISASTER_FILTERS = [
  { id: "earthquake", label: "Earthquakes", icon: Zap },
  { id: "tsunami", label: "Tsunamis", icon: Waves },
  { id: "storm", label: "Storms", icon: Wind },
  { id: "flood", label: "Floods", icon: Droplets },
  { id: "heatwave", label: "Heatwaves", icon: Thermometer },
  { id: "wildfire", label: "Wildfires", icon: Flame },
];

export default function HomePage() {
  const { alerts, loading } = useDisaster();
  const { user } = useAuth();
  const [activeFilter, setActiveFilter] = useState("earthquake");
  const [activeCategory, setActiveCategory] = useState("all");
  const [protocolInit, setProtocolInit] = useState(false);

  const currentFeed = useMemo(() => {
    const data = alerts.filter(a => a.type.toLowerCase() === activeFilter.toLowerCase()) || [];
    if (activeCategory === "all") return data;
    return data.filter(item => (item.status || "live").toLowerCase() === activeCategory);
  }, [alerts, activeFilter, activeCategory]);

  return (
    <div className="p-10 max-w-[1600px] mx-auto space-y-10">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div>
          <motion.p 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-brand-orange text-[10px] font-black uppercase tracking-[0.5em] mb-3"
          >
            Sentinel Command Node
          </motion.p>
          <motion.h1 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="text-6xl font-black tracking-tighter leading-none"
          >
            TACTICAL <span className="text-zinc-800">FEED</span>
          </motion.h1>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="relative group">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 group-focus-within:text-brand-orange transition-colors" />
            <input 
              type="text" 
              placeholder="Query Global Grid..."
              className="pl-14 pr-8 py-5 rounded-[24px] glass-morphism border border-white/5 focus:border-brand-orange/50 transition-all outline-none text-sm w-80 font-bold"
            />
          </div>
          <button className="p-5 rounded-[24px] glass-morphism border border-white/5 hover:border-brand-orange/30 transition-all">
            <Filter className="w-6 h-6 text-zinc-400" />
          </button>
        </div>
      </div>

      {/* Filter Row */}
      <div className="flex gap-4 overflow-x-auto pb-6 custom-scrollbar">
        {DISASTER_FILTERS.map((filter) => (
          <button
            key={filter.id}
            onClick={() => setActiveFilter(filter.id)}
            className={`flex items-center gap-4 px-8 py-5 rounded-[24px] transition-all border whitespace-nowrap ${
              activeFilter === filter.id
                ? "bg-brand-orange border-brand-orange text-white shadow-xl glow-orange"
                : "glass-morphism border-white/5 text-zinc-500 hover:border-white/20 hover:text-white"
            }`}
          >
            <filter.icon className={`w-6 h-6 ${activeFilter === filter.id ? "text-white" : "text-brand-orange"}`} />
            <span className="font-black text-xs uppercase tracking-widest">{filter.label}</span>
          </button>
        ))}
      </div>

      <div className={`grid grid-cols-1 ${user?.role !== 'civilian' ? 'lg:grid-cols-[1fr,420px]' : ''} gap-12`}>
        {/* Main Feed */}
        <div className="space-y-8">
          <div className="flex gap-10 border-b border-white/5 pb-6">
            {[
              { id: "all", label: "Active Grid", icon: Radio },
              { id: "live", label: "Critical", icon: Zap },
              { id: "predicted", label: "Projections", icon: TrendingUp },
              { id: "historical", label: "Archives", icon: History },
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`flex items-center gap-3 text-[10px] font-black uppercase tracking-widest transition-colors relative ${
                  activeCategory === cat.id ? "text-white" : "text-zinc-500 hover:text-zinc-300"
                }`}
              >
                <cat.icon className="w-4 h-4" />
                {cat.label}
                {activeCategory === cat.id && (
                  <motion.div layoutId="cat-indicator" className="absolute -bottom-[25px] left-0 right-0 h-1 bg-brand-orange shadow-[0_0_10px_#FF5E00]" />
                )}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <AnimatePresence mode="popLayout">
              {loading ? (
                <p className="text-zinc-600 font-black uppercase tracking-widest text-xs">Synchronizing with Satellite Grid...</p>
              ) : currentFeed.length === 0 ? (
                <p className="text-zinc-600 font-black uppercase tracking-widest text-xs">No active anomalies detected in this sector.</p>
              ) : currentFeed.map((item) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="p-8 rounded-[40px] glass-morphism-heavy border border-white/5 group hover:border-brand-orange/30 transition-all cursor-pointer relative overflow-hidden"
                >
                  <div className={`absolute top-0 right-0 px-6 py-2 rounded-bl-3xl text-[10px] font-black uppercase tracking-widest ${
                    item.severity?.toLowerCase() === 'high' || item.severity?.toLowerCase() === 'red' ? 'bg-brand-red text-white' : 'bg-brand-orange text-white'
                  }`}>
                    {item.severity}
                  </div>
                  
                  <div className="flex items-start justify-between mb-6">
                    <div>
                      <h3 className="text-2xl font-black tracking-tight mb-2 group-hover:text-brand-orange transition-colors">{item.location || 'Unknown Coordinates'}</h3>
                      <p className="text-xs text-zinc-500 font-bold uppercase tracking-widest">Lat: {item.lat.toFixed(4)} // Lng: {item.lng.toFixed(4)}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-10 pt-6 border-t border-white/5">
                    <div className="flex items-center gap-6">
                      <div className="flex flex-col">
                        <span className="text-[10px] text-zinc-600 uppercase font-black tracking-tighter">Impact Radius</span>
                        <span className="text-sm font-black text-zinc-300">{item.radius_km || 0} KM</span>
                      </div>
                      <div className="w-px h-10 bg-white/5" />
                      <div className="flex flex-col">
                        <span className="text-[10px] text-zinc-600 uppercase font-black tracking-tighter">Event Time</span>
                        <span className="text-sm font-black text-zinc-300">{new Date(item.created_at).toLocaleTimeString()}</span>
                      </div>
                    </div>
                    <ChevronRight className="w-6 h-6 text-zinc-800 group-hover:text-brand-orange group-hover:translate-x-2 transition-all" />
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

        {/* Sidebar Status */}
        {user?.role !== 'civilian' && (
        <div className="space-y-8">
          <div className="p-10 rounded-[48px] bg-brand-red/5 border border-brand-red/20 glow-red relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Radiation className="w-24 h-24 text-brand-red animate-spin-slow" />
            </div>
            <div className="relative z-10">
              <div className="flex items-center gap-4 text-brand-red mb-6">
                <Radiation className="w-8 h-8" />
                <h2 className="text-2xl font-black tracking-tighter">ANOMALY DETECTED</h2>
              </div>
              <p className="text-sm text-red-200/60 mb-8 leading-relaxed font-medium">
                Sentinel-4 satellite has flagged a thermal spike in the Ring of Fire. Tectonic pressure at critical thresholds. Evacuation routes and emergency power systems require immediate unlocking.
              </p>
              <button 
                onClick={() => setProtocolInit(true)}
                className="w-full py-5 bg-brand-red text-white rounded-[24px] font-black uppercase tracking-widest text-xs hover:bg-red-700 transition-all shadow-xl glow-red"
              >
                {protocolInit ? "Protocols Activated // Locked" : "Initialize Protocols"}
              </button>
              {protocolInit && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  className="mt-4 p-4 bg-black/50 border border-brand-red/30 rounded-xl text-[10px] text-brand-red font-mono uppercase tracking-widest"
                >
                  &gt; Overriding local nodes... OK<br/>
                  &gt; Activating thermal shields... OK<br/>
                  &gt; Dispatching automated drones... DEPLOYED
                </motion.div>
              )}
            </div>
          </div>

          <div className="p-10 rounded-[48px] glass-morphism border border-white/5">
            <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-600 mb-8">Grid Efficiency Metrics</h3>
            <div className="space-y-6">
              {[
                { label: "Data Latency", value: 98, color: "bg-emerald-500" },
                { label: "Relay Uptime", value: 89, color: "bg-brand-orange" },
                { label: "Node Coverage", value: 74, color: "bg-brand-red" },
              ].map((stat) => (
                <div key={stat.label} className="space-y-2">
                  <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                    <span className="text-zinc-500">{stat.label}</span>
                    <span className="text-white">{stat.value}%</span>
                  </div>
                  <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${stat.value}%` }}
                      className={`h-full ${stat.color} shadow-[0_0_10px_currentColor]`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        )}
      </div>
    </div>
  );
}
