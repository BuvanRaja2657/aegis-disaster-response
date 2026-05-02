import { useState } from "react";
import { BookOpen, AlertTriangle, ShieldCheck, Flame, Droplets, Wind, ChevronDown } from "lucide-react";

export default function ManualPage() {
  const [expanded, setExpanded] = useState(null);

  const protocols = [
    { 
      id: "thermal", icon: Flame, title: "Thermal Response", color: "text-orange-500", desc: "Evacuation paths and fire suppression node locations.",
      steps: ["STEP 1: Isolate active thermal grids in sectors A-G.", "STEP 2: Deploy automated drone suppression units.", "STEP 3: Reroute civilian traffic via sub-surface tunnels.", "STEP 4: Lockdown external ventilation shafts."]
    },
    { 
      id: "hydro", icon: Droplets, title: "Hydrological Defense", color: "text-blue-500", desc: "Flood barrier activation and high-ground routing.",
      steps: ["STEP 1: Activate pneumatic flood gates (Sections 1-4).", "STEP 2: Cut main power to lower elevation districts.", "STEP 3: Dispatch aquatic rescue squads to marked hotzones.", "STEP 4: Monitor seawall structural integrity."]
    },
    { 
      id: "atmos", icon: Wind, title: "Atmospheric Protocol", color: "text-emerald-500", desc: "Storm shelter identification and communication relay setup.",
      steps: ["STEP 1: Batten down all high-altitude sensory equipment.", "STEP 2: Switch to low-frequency UHF radio communications.", "STEP 3: Trigger shelter reinforcement blast doors.", "STEP 4: Issue localized EMP warnings if lightning density peaks."]
    },
    { 
      id: "tectonic", icon: AlertTriangle, title: "Tectonic Lockdown", color: "text-red-500", desc: "Immediate seismic safety measures and extraction points.",
      steps: ["STEP 1: Halt all subterranean transit immediately.", "STEP 2: Prime structural dampeners in all mega-towers.", "STEP 3: Evacuate fault-line proximity zones within 5 minutes.", "STEP 4: Broadcast emergency rendezvous coordinates to civilians."]
    },
  ];

  return (
    <div className="p-10 max-w-7xl mx-auto space-y-10">
      <div className="flex items-center gap-4">
        <div className="p-3 bg-brand-orange/20 rounded-2xl">
          <BookOpen className="w-8 h-8 text-brand-orange" />
        </div>
        <div>
          <h1 className="text-4xl font-black tracking-tight">SURVIVAL PROTOCOLS</h1>
          <p className="text-zinc-500 text-sm font-bold uppercase tracking-widest">Enterprise Command Manual v4.0</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {protocols.map((p) => (
          <div 
            key={p.id} 
            onClick={() => setExpanded(expanded === p.id ? null : p.id)}
            className="group p-8 rounded-[40px] glass-morphism-heavy border border-white/5 hover:border-brand-orange/30 transition-all cursor-pointer overflow-hidden"
          >
            <div className="flex justify-between items-start">
              <div>
                <div className={`p-4 rounded-2xl bg-white/5 w-fit mb-6 group-hover:bg-brand-orange/10 transition-colors`}>
                  <p.icon className={`w-8 h-8 ${p.color}`} />
                </div>
                <h3 className="text-xl font-black uppercase tracking-tight mb-3">{p.title}</h3>
                <p className="text-sm text-zinc-400 leading-relaxed">{p.desc}</p>
              </div>
              <ChevronDown className={`w-6 h-6 text-zinc-500 transition-transform ${expanded === p.id ? "rotate-180 text-brand-orange" : ""}`} />
            </div>

            {expanded === p.id && (
              <div className="mt-8 pt-6 border-t border-white/10 space-y-3">
                {p.steps.map((step, idx) => (
                  <div key={idx} className="flex gap-4 items-start text-sm">
                    <span className="text-brand-orange font-black">{idx + 1}.</span>
                    <p className="text-zinc-300 font-bold tracking-wide">{step.substring(step.indexOf(":") + 2)}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="p-10 rounded-[40px] bg-brand-red/5 border border-brand-red/20">
        <div className="flex items-center gap-3 mb-4 text-brand-red">
          <ShieldCheck className="w-6 h-6" />
          <h2 className="text-lg font-black uppercase tracking-tight">Verified Extraction Status</h2>
        </div>
        <p className="text-sm text-zinc-400">All survival protocols are verified by the Sentinel Global Council. In the event of a total network failure, local DCC nodes will broadcast extraction coordinates on encrypted UHF frequencies.</p>
      </div>
    </div>
  );
}
