import { useState, useMemo, useRef, useEffect } from "react";
import Globe from "react-globe.gl";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import { motion, AnimatePresence } from "framer-motion";
import { Globe as GlobeIcon, Map as MapIcon, Layers, Info, Navigation } from "lucide-react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useDisaster } from "../context/DisasterContext";
import { useOffline } from "../lib/useOffline";

// Fix Leaflet marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const userIcon = new L.DivIcon({
  html: `<div class="relative flex items-center justify-center">
          <div class="absolute w-4 h-4 bg-blue-500 rounded-full animate-ping"></div>
          <div class="relative w-3 h-3 bg-blue-600 rounded-full border-2 border-white shadow-[0_0_10px_rgba(37,99,235,0.8)]"></div>
        </div>`,
  className: "user-location-marker",
  iconSize: [20, 20],
});

const createCustomIcon = (color) => new L.DivIcon({
  html: `<div style="background-color: ${color}; width: 12px; height: 12px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 10px ${color};"></div>`,
  className: "custom-marker",
  iconSize: [12, 12],
});

function MapController({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center) map.setView(center, 4);
  }, [center, map]);
  return null;
}

export default function MapPage() {
  const { alerts } = useDisaster();
  const isOffline = useOffline();
  const [viewMode, setViewMode] = useState("3d");
  const [userLoc, setUserLoc] = useState(null);
  const [dimensions, setDimensions] = useState({ 
    width: Math.max(window.innerWidth - 96, 400), 
    height: Math.max(window.innerHeight, 400) 
  });
  const globeEl = useRef();

  useEffect(() => {
    const handleResize = () => {
      setDimensions({
        width: Math.max(window.innerWidth - 96, 400),
        height: Math.max(window.innerHeight, 400)
      });
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          setUserLoc(coords);
          if (viewMode === "3d" && globeEl.current) {
            globeEl.current.pointOfView({ ...coords, altitude: 2 }, 1000);
          }
        },
        (err) => console.error(err)
      );
    }
  }, []);

  const globeData = useMemo(() => {
    const data = alerts.map(d => ({
      ...d,
      size: (d.severity?.toLowerCase() === "high" || d.severity?.toLowerCase() === "red") ? 0.05 : 0.03,
      color: (d.severity?.toLowerCase() === "high" || d.severity?.toLowerCase() === "red") ? "#D55E00" : "#F0E442" // Vermillion and Yellow (Okabe-Ito palette)
    }));
    if (userLoc) {
      data.push({
        ...userLoc,
        name: "Node Alpha",
        type: "UserLocation",
        color: "#2563EB",
        size: 0.06,
        isUser: true
      });
    }
    return data;
  }, [alerts, userLoc]);

  if (isOffline) {
    return (
      <div className="flex flex-col items-center justify-center h-full w-full bg-[#000000] text-[#EAB308] border-[8px] border-[#DC2626] p-10">
        <MapIcon className="w-24 h-24 text-[#DC2626] mb-8" />
        <h1 className="text-4xl font-black uppercase tracking-widest text-[#DC2626] text-center">Map Unavailable</h1>
        <p className="text-xl font-bold uppercase tracking-widest mt-4">Satellite Link Offline</p>
        <p className="text-sm font-bold uppercase tracking-widest mt-8 text-[#A3A3A3]">Proceed to Checkpoint Alpha</p>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full bg-black overflow-hidden">
      <div className="absolute top-6 right-6 z-[40] flex gap-2">
        <button
          onClick={() => setViewMode(viewMode === "3d" ? "2d" : "3d")}
          className="flex items-center gap-4 px-6 py-3 rounded-2xl glass-morphism border border-white/10 text-[10px] font-black uppercase tracking-widest hover:border-brand-orange/50 transition-all shadow-2xl"
        >
          {viewMode === "3d" ? (
            <><MapIcon className="w-4 h-4 text-brand-orange" /> Switch to 2D</>
          ) : (
            <><GlobeIcon className="w-4 h-4 text-brand-orange" /> Switch to 3D</>
          )}
        </button>
      </div>

      <AnimatePresence mode="wait">
        {viewMode === "3d" ? (
          <motion.div
            key="globe"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 w-full h-full"
          >
            <Globe
              ref={globeEl}
              width={dimensions.width}
              height={dimensions.height}
              globeImageUrl="//unpkg.com/three-globe/example/img/earth-dark.jpg"
              bumpImageUrl="//unpkg.com/three-globe/example/img/earth-topology.png"
              backgroundImageUrl="//unpkg.com/three-globe/example/img/night-sky.png"
              htmlElementsData={globeData}
              htmlElement={d => {
                const el = document.createElement("div");
                el.innerHTML = `
                  <div class="group relative">
                    <div class="${d.isUser ? 'w-8 h-8 bg-blue-500 animate-ping absolute -inset-2 rounded-full opacity-30' : ''}"></div>
                    <div class="w-4 h-4 rounded-full border-2 border-white shadow-lg" style="background-color: ${d.color}; box-shadow: 0 0 15px ${d.color}"></div>
                    <div class="absolute bottom-6 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-all bg-black/90 backdrop-blur-md border border-white/10 p-3 rounded-2xl whitespace-nowrap z-50 shadow-2xl">
                      <p class="text-[10px] font-black uppercase tracking-widest">${d.location || d.name}</p>
                      <p class="text-[8px] text-zinc-500 font-bold uppercase mt-1">${d.type} // Sector DCC</p>
                    </div>
                  </div>
                `;
                return el;
              }}
            />
          </motion.div>
        ) : (
          <motion.div
            key="map"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 w-full h-full"
          >
            <MapContainer
              center={userLoc ? [userLoc.lat, userLoc.lng] : [20, 0]}
              zoom={userLoc ? 4 : 2}
              className="h-full w-full"
              zoomControl={false}
              attributionControl={false}
            >
              <TileLayer 
                url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" 
                noWrap={true}
              />
              {userLoc && (
                <Marker position={[userLoc.lat, userLoc.lng]} icon={userIcon}>
                  <Popup>Satellite Node Alpha</Popup>
                </Marker>
              )}
              {alerts.map((d, i) => (
                <Marker key={i} position={[d.lat, d.lng]} icon={createCustomIcon((d.severity?.toLowerCase() === "high" || d.severity?.toLowerCase() === "red") ? "#D55E00" : "#F0E442")}>
                  <Popup>
                    <div className="p-4 bg-zinc-950 text-white rounded-2xl border border-white/5 min-w-[200px]">
                      <h4 className="font-black text-sm uppercase tracking-tight mb-1">{d.location}</h4>
                      <p className="text-[10px] text-brand-orange font-black uppercase tracking-widest mb-3">{d.type}</p>
                      <div className="h-px bg-white/5 mb-3" />
                      <p className="text-[10px] text-zinc-500 font-bold leading-relaxed">Impact radius confirmed at {d.radius_km}km. Response protocols active.</p>
                    </div>
                  </Popup>
                </Marker>
              ))}
              <MapController center={userLoc ? [userLoc.lat, userLoc.lng] : null} />
            </MapContainer>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
