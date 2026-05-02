import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import { ShieldAlert, Zap, Navigation, Heart } from "lucide-react";
import { useDisaster } from "../context/DisasterContext";
import { useAuth } from "../context/AuthContext";
import { useOffline } from "../lib/useOffline";
import { supabase } from "../lib/supabase";

const SAFE_ZONE = [34.0522, -118.2437];

export default function SurvivalPage() {
  const { setIsDangerZone } = useDisaster();
  const { user } = useAuth();
  const isOffline = useOffline();
  const [sosSent, setSosSent] = useState(false);
  const [swipeValue, setSwipeValue] = useState(0);
  const [timeLeft, setTimeLeft] = useState(260); // 04:20

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft((t) => (t > 0 ? t - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const syncSos = async () => {
      if (!isOffline && localStorage.getItem('pending_sos') === 'true') {
        try {
          await supabase.from('active_disasters').insert({
            type: 'SOS',
            lat: 0,
            lng: 0,
            severity: 'Critical',
            location: 'Civilian Distress Signal',
            status: 'active'
          });
          localStorage.removeItem('pending_sos');
        } catch (err) {
          console.error(err);
        }
      }
    };
    if (!isOffline) {
      syncSos();
    }
  }, [isOffline]);

  const handleSos = async () => {
    setSosSent(true);
    if (isOffline) {
      localStorage.setItem('pending_sos', 'true');
    } else {
      try {
        await supabase.from('active_disasters').insert({
          type: 'SOS',
          lat: 0,
          lng: 0,
          severity: 'Critical',
          location: 'Civilian Distress Signal',
          status: 'active'
        });
      } catch (err) {
        localStorage.setItem('pending_sos', 'true');
      }
    }
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  if (user && user.role !== 'civilian') {
    return (
      <div className="fixed inset-0 z-[300] bg-black text-white font-mono flex flex-col p-6">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3 text-brand-red">
            <Zap className="w-6 h-6 fill-current animate-pulse" />
            <h1 className="text-2xl font-black tracking-tighter">SURVIVAL MODE: RESPONDER</h1>
          </div>
          <div className="text-[10px] text-zinc-500 font-bold uppercase text-right leading-tight">
            OLED Battery Optimization Active<br/>Satellite Link: {isOffline ? 'OFFLINE' : 'NOMINAL'}
          </div>
        </div>

        <div className="flex-1 flex flex-col gap-6">
          {!isOffline && (
            <div className="flex-1 rounded-[32px] overflow-hidden border border-brand-red/30 relative grayscale contrast-150">
              <MapContainer center={SAFE_ZONE} zoom={12} className="h-full w-full" zoomControl={false}>
                <TileLayer 
                  url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" 
                  noWrap={true}
                />
                <Marker position={SAFE_ZONE}><Popup>Designated Safe Zone</Popup></Marker>
              </MapContainer>
              <div className="absolute top-4 left-4 z-[400] glass-morphism p-3 rounded-xl border-brand-red/50">
                <p className="text-[10px] font-black text-brand-red uppercase mb-1">Evacuation Route</p>
                <p className="text-xs font-bold">Head North-West // 4.2km</p>
              </div>
            </div>
          )}

          <button onClick={() => setIsDangerZone(false)} className="py-6 rounded-[32px] border border-white/10 text-zinc-500 font-black uppercase text-[10px] tracking-widest hover:text-white transition-colors">
            Deactivate Survival Protocol
          </button>
        </div>
      </div>
    );
  }

  // CIVILIAN NERV-STYLE UI
  return (
    <div className="fixed inset-0 z-[300] bg-black text-[#FFD700] font-sans flex flex-col p-8 justify-between selection:bg-[#FF0000] selection:text-black">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3 text-[#FF0000]">
          <Zap className="w-8 h-8 fill-current animate-pulse" />
          <h1 className="text-3xl md:text-4xl font-black tracking-tighter">CRITICAL ALERT</h1>
        </div>
        <div className="text-xs font-black uppercase tracking-widest text-[#FF0000] text-right">
          {isOffline ? 'OFFLINE // CACHED PROTOCOLS' : 'SATELLITE LINK ACTIVE'}
        </div>
      </div>

      <div className="flex flex-col items-center justify-center flex-1 my-10 border-[4px] border-[#FF0000] bg-[#1A0000] p-6 relative">
        <div className="absolute top-0 left-0 bg-[#FF0000] text-black text-[10px] font-black px-4 py-1 uppercase tracking-widest">
          Telemetry Data
        </div>
        
        <h2 className="text-xl md:text-2xl font-black uppercase tracking-widest text-[#FF0000] mb-4 text-center">
          Tsunami Wave Arrival
        </h2>
        <div className="text-[6rem] md:text-[8rem] leading-none font-black tracking-tighter text-[#FFD700] mb-8 tabular-nums">
          {formatTime(timeLeft)}
        </div>
        <div className="text-3xl md:text-5xl font-black text-[#FF0000] uppercase text-center animate-pulse">
          EVACUATE TO HIGHER GROUND
        </div>
      </div>

      <div className="flex flex-col gap-6">
        <div className="relative h-24 md:h-28 bg-[#1A0000] border-[4px] border-[#FF0000] p-2 flex items-center overflow-hidden">
          <AnimatePresence>
            {!sosSent ? (
              <motion.div
                drag="x"
                dragConstraints={{ left: 0, right: typeof window !== 'undefined' ? window.innerWidth - 140 : 200 }}
                dragElastic={0.05}
                dragTransition={{ bounceStiffness: 600, bounceDamping: 20 }}
                onDrag={(e, info) => setSwipeValue(info.offset.x)}
                onDragEnd={(e, info) => {
                  if (info.offset.x > 150) handleSos();
                }}
                className="z-10 w-20 h-20 md:w-24 md:h-24 bg-[#FF0000] flex items-center justify-center cursor-grab active:cursor-grabbing"
              >
                <ShieldAlert className="w-8 h-8 md:w-10 md:h-10 text-black" />
              </motion.div>
            ) : (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="absolute inset-0 bg-[#FFD700] flex flex-col items-center justify-center text-black"
              >
                <span className="font-black uppercase text-xl md:text-2xl tracking-widest">SOS Received</span>
                <span className="font-black uppercase text-xs md:text-sm tracking-widest mt-1">Coordinates Locked</span>
              </motion.div>
            )}
          </AnimatePresence>
          {!sosSent && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-50">
              <span className="text-lg md:text-xl font-black uppercase tracking-[0.2em] text-[#FF0000]">Swipe to SOS</span>
            </div>
          )}
        </div>

        <button 
          onClick={() => setIsDangerZone(false)}
          className="py-4 md:py-6 border-b-[4px] border-[#FF0000] text-[#FF0000] font-black uppercase text-sm md:text-lg tracking-widest hover:bg-[#FF0000] hover:text-black transition-colors"
        >
          Deactivate Protocol
        </button>
      </div>
    </div>
  );
}
