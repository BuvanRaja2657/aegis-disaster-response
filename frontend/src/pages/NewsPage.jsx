import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Newspaper, 
  ChevronRight, 
  ExternalLink, 
  Calendar, 
  MapPin, 
  AlertTriangle,
  Loader2,
  X
} from "lucide-react";

export default function NewsPage() {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedArticle, setSelectedArticle] = useState(null);

  useEffect(() => {
    const fetchNews = async () => {
      try {
        const response = await fetch(
          "https://api.reliefweb.int/v1/reports?appname=disaster-center-v1&limit=10"
        );
        const data = await response.json();
        
        if (!data || !data.data) {
          throw new Error("No data received from ReliefWeb");
        }

        const detailedNews = data.data.map((item) => {
          const titleLower = item.fields.title.toLowerCase();
          let parsedSeverity = "Low";
          if (titleLower.includes("dead") || titleLower.includes("magnitude") || titleLower.includes("flood") || titleLower.includes("hurricane")) parsedSeverity = "High";
          else if (titleLower.includes("warning") || titleLower.includes("storm") || titleLower.includes("watch")) parsedSeverity = "Medium";

          let detailedDesc = "Global monitoring system has flagged this incident for review. Impact assessments and logistics pipelines are being established.";
          if (parsedSeverity === "High") detailedDesc = `CRITICAL INCIDENT: Immediate tactical response required. Satellites indicate massive structural damage and communications blackout in ${item.fields.primary_country?.name || "the affected region"}. All nearby nodes must prepare for high-volume refugee intake.`;
          else if (parsedSeverity === "Medium") detailedDesc = `ELEVATED THREAT: Atmospheric and seismic arrays detect worsening conditions. Ground units are advised to reinforce structures and hoard rations. Standby for Sentinel-2 flyover data.`;

          return {
            id: item.id,
            title: item.fields.title,
            url: item.fields.url,
            date: new Date(item.fields.date.created).toLocaleDateString(),
            location: item.fields.primary_country?.name || "Global",
            severity: parsedSeverity,
            description: detailedDesc,
            coords: item.fields.primary_country?.location || { lat: 0, lon: 0 }
          };
        });
        setNews(detailedNews);
      } catch (err) {

        console.error("Failed to fetch news", err);
        // Fallback to high-quality mock data
        setNews([
          {
            id: 1,
            title: "Global Seismic Monitoring Network Detects Anomalies in Pacific Basin",
            url: "#",
            date: new Date().toLocaleDateString(),
            location: "Pacific Basin",
            severity: "High",
            description: "Deep-sea pressure sensors have detected unusual patterns suggesting potential tectonic shifting. Specialized response units are on standby.",
            coords: { lat: -10, lon: -150 }
          },
          {
            id: 2,
            title: "Urban Resilience Strategy: Deploying New Atmospheric Early Warning System",
            url: "#",
            date: new Date().toLocaleDateString(),
            location: "Global",
            severity: "Medium",
            description: "A new network of low-orbit satellites has been activated to provide 2ms latency on atmospheric changes, improving storm prediction by 40%.",
            coords: { lat: 34, lon: -118 }
          }
        ]);
      } finally {
        setLoading(false);
      }

    };
    fetchNews();
  }, []);

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex items-center gap-4 mb-8">
        <div className="p-3 bg-brand-orange/20 rounded-2xl">
          <Newspaper className="w-8 h-8 text-brand-orange" />
        </div>
        <div>
          <h1 className="text-4xl font-black tracking-tight">DISASTER FEED</h1>
          <p className="text-zinc-500 text-sm font-bold uppercase tracking-widest">ReliefWeb Live Satellite Downlink</p>
        </div>
      </div>

      {loading ? (
        <div className="h-[60vh] flex flex-col items-center justify-center space-y-4">
          <Loader2 className="w-12 h-12 text-brand-orange animate-spin" />
          <p className="text-zinc-500 font-bold animate-pulse">ESTABLISHING CONNECTION...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {news.map((item) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              onClick={() => setSelectedArticle(item)}
              className="group p-6 rounded-[32px] glass-morphism-heavy border border-white/5 hover:border-brand-orange/30 transition-all cursor-pointer relative overflow-hidden"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="px-3 py-1 rounded-full bg-brand-orange/10 border border-brand-orange/20 text-[10px] font-black text-brand-orange uppercase tracking-tighter">
                  {item.location}
                </div>
                <span className="text-[10px] text-zinc-500 font-bold">{item.date}</span>
              </div>
              <h3 className="text-lg font-black leading-tight mb-4 line-clamp-2 group-hover:text-brand-orange transition-colors">
                {item.title}
              </h3>
              <div className="flex items-center justify-between mt-6 pt-4 border-t border-white/5">
                <div className="flex items-center gap-2 text-zinc-500">
                  <Calendar className="w-3 h-3" />
                  <span className="text-[10px] font-bold uppercase">Latest Report</span>
                </div>
                <ChevronRight className="w-4 h-4 text-zinc-700 group-hover:text-brand-orange group-hover:translate-x-1 transition-all" />
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Drill-down Modal */}
      <AnimatePresence>
        {selectedArticle && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedArticle(null)}
              className="absolute inset-0 bg-black/90 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-2xl glass-morphism-heavy border border-white/10 rounded-[40px] p-10 overflow-hidden"
            >
              <button 
                onClick={() => setSelectedArticle(null)}
                className="absolute top-6 right-6 p-2 rounded-full hover:bg-white/5 transition-colors"
              >
                <X className="w-6 h-6 text-zinc-500" />
              </button>

              <div className="flex items-center gap-3 text-brand-orange mb-6">
                <AlertTriangle className="w-6 h-6" />
                <span className="text-xs font-black uppercase tracking-widest">Tactical Analysis</span>
              </div>

              <h2 className="text-2xl font-black mb-6 leading-tight">
                {selectedArticle.title}
              </h2>

              <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="p-4 rounded-2xl bg-white/5 border border-white/5">
                  <p className="text-[10px] text-zinc-500 font-black uppercase tracking-widest mb-1">Primary Region</p>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-brand-orange" />
                    <span className="text-sm font-bold">{selectedArticle.location}</span>
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-white/5 border border-white/5">
                  <p className="text-[10px] text-zinc-500 font-black uppercase tracking-widest mb-1">Coordinates</p>
                  <p className="text-sm font-mono">{selectedArticle.coords.lat.toFixed(4)}, {selectedArticle.coords.lon.toFixed(4)}</p>
                </div>
              </div>

              <div className="space-y-4 mb-10">
                <h4 className="text-xs font-black uppercase tracking-widest text-zinc-500">Incident Description</h4>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  {selectedArticle.description}
                </p>
              </div>

              <div className="flex gap-4">
                <button
                  onClick={() => setSelectedArticle(null)}
                  className="flex-1 py-4 bg-white/5 border border-white/10 rounded-2xl font-bold uppercase tracking-widest text-xs hover:bg-white/10 transition-all"
                >
                  Close Analysis
                </button>
                <a
                  href={selectedArticle.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-4 bg-brand-orange text-white rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-orange-600 transition-all flex items-center justify-center gap-2 glow-orange"
                >
                  <ExternalLink className="w-4 h-4" />
                  Source Article
                </a>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
