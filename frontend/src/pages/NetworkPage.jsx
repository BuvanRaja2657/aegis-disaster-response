import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Users, Shield, Map as MapIcon, Wifi, Radio, ServerCrash } from "lucide-react";

export default function NetworkPage() {
  const [nodes, setNodes] = useState([]);
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    // Generate initial grid nodes
    const initialNodes = Array.from({ length: 64 }).map((_, i) => ({
      id: i,
      status: Math.random() > 0.8 ? 'offline' : (Math.random() > 0.6 ? 'warning' : 'online'),
      latency: Math.floor(Math.random() * 200) + 10
    }));
    setNodes(initialNodes);

    const initialLogs = Array.from({ length: 5 }).map((_, i) => ({
      id: i, time: new Date(Date.now() - i * 60000).toLocaleTimeString(),
      msg: `Localized shelter node in Sector ${Math.floor(Math.random() * 10)}-${String.fromCharCode(65 + Math.floor(Math.random() * 26))} reporting status.`
    }));
    setLogs(initialLogs);

    const interval = setInterval(() => {
      setNodes(prev => {
        const next = [...prev];
        const target = Math.floor(Math.random() * 64);
        next[target] = {
          ...next[target],
          status: Math.random() > 0.9 ? 'offline' : (Math.random() > 0.7 ? 'warning' : 'online'),
          latency: Math.floor(Math.random() * 200) + 10
        };
        return next;
      });

      if (Math.random() > 0.7) {
        setLogs(prev => {
          const next = [{ id: Date.now(), time: new Date().toLocaleTimeString(), msg: `Grid fluctuation detected. Rerouting network packets through secondary mesh.` }, ...prev];
          return next.slice(0, 10);
        });
      }
    }, 2000);

    return () => clearInterval(interval);
  }, []);
  return (
    <div className="p-10 max-w-7xl mx-auto space-y-10">
      <div className="flex items-center gap-4">
        <div className="p-3 bg-brand-orange/20 rounded-2xl">
          <Users className="w-8 h-8 text-brand-orange" />
        </div>
        <div>
          <h1 className="text-4xl font-black tracking-tight">OPERATIONAL NETWORK</h1>
          <p className="text-zinc-500 text-sm font-bold uppercase tracking-widest">Real-time Node Status & Resource Grid</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Safety Feed */}
        <div className="glass-morphism-heavy rounded-[40px] p-8 border border-white/5 h-[600px] flex flex-col">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-black uppercase tracking-tight flex items-center gap-2">
              <Radio className="w-5 h-5 text-brand-orange" />
              Safety Broadcast
            </h2>
            <div className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-black text-emerald-500 uppercase tracking-tighter">
              All Systems Nominal
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto space-y-4 custom-scrollbar pr-2">
            <AnimatePresence initial={false}>
              {logs.map((log) => (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  key={log.id} 
                  className="p-4 rounded-2xl bg-white/5 border border-white/5 hover:border-white/10 transition-all"
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs font-black text-zinc-300">System_Relay</span>
                    <span className="text-[10px] text-zinc-500 font-bold">{log.time}</span>
                  </div>
                  <p className="text-sm text-zinc-400">{log.msg}</p>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

        {/* Resource Map Mock */}
        <div className="glass-morphism-heavy rounded-[40px] p-8 border border-white/5 h-[600px] flex flex-col">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-black uppercase tracking-tight flex items-center gap-2">
              <MapIcon className="w-5 h-5 text-brand-orange" />
              Resource Distribution
            </h2>
          </div>
          <div className="flex-1 bg-zinc-950 rounded-[32px] border border-white/5 relative overflow-hidden">
            <div className="absolute inset-0 opacity-20 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]" />
              <div className="absolute inset-0 p-6 grid grid-cols-8 gap-2">
                {nodes.map(node => (
                  <motion.div 
                    key={node.id}
                    layout
                    className={`rounded-md flex items-center justify-center text-[8px] font-black transition-colors ${
                      node.status === 'online' ? 'bg-emerald-500/20 text-emerald-500 border border-emerald-500/30' : 
                      node.status === 'warning' ? 'bg-brand-orange/20 text-brand-orange border border-brand-orange/30 glow-orange' : 
                      'bg-brand-red/20 text-brand-red border border-brand-red/30 glow-red'
                    }`}
                  >
                    {node.status === 'offline' ? <ServerCrash className="w-3 h-3" /> : `${node.latency}ms`}
                  </motion.div>
                ))}
              </div>
          </div>
        </div>
      </div>
    </div>
  );
}
