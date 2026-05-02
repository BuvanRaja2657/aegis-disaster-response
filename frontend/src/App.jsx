import { useState, useEffect } from "react";
import { Route, Routes, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import { useDisaster } from "./context/DisasterContext";
import { lazy, Suspense } from "react";
import Layout from "./components/Layout";
import NewsPage from "./pages/NewsPage";
import ManualPage from "./pages/ManualPage";
import SurvivalPage from "./pages/SurvivalPage";
import AuthModal from "./components/AuthModal";
import LoadingSpinner from "./components/LoadingSpinner";

const HomePage = lazy(() => import("./pages/HomePage"));
const MapPage = lazy(() => import("./pages/MapPage"));
const NetworkPage = lazy(() => import("./pages/NetworkPage"));

import { useOffline } from "./lib/useOffline";

export default function App() {
  const { user, loading } = useAuth();
  const { isDangerZone, setIsDangerZone } = useDisaster();
  const [showAuth, setShowAuth] = useState(false);
  const isOffline = useOffline();

  useEffect(() => {
    if (!loading && !user) {
      setShowAuth(true);
    } else {
      setShowAuth(false);
    }
  }, [user, loading]);

  if (loading) return null;

  return (
    <>
      <AuthModal isOpen={showAuth} onClose={() => {}} />
      {isOffline && (
        <div className="fixed top-0 left-0 right-0 z-[1000] bg-brand-orange text-white text-[10px] font-black uppercase tracking-[0.5em] text-center py-1">
          Offline Mode: Cached Data Active
        </div>
      )}
      
      {isDangerZone ? (
        <SurvivalPage />
      ) : (
        <Layout>
          <Suspense fallback={<LoadingSpinner />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/map" element={user?.role !== 'civilian' ? <MapPage /> : <Navigate to="/" replace />} />
              <Route path="/news" element={<NewsPage />} />
              <Route path="/network" element={user?.role !== 'civilian' ? <NetworkPage /> : <Navigate to="/" replace />} />
              <Route path="/manual" element={<ManualPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>


          {/* Danger Zone Debug Toggle */}
          <button
            onClick={() => setIsDangerZone(true)}
            className="fixed bottom-6 right-6 z-[60] w-12 h-12 rounded-full bg-brand-red/10 border border-brand-red/30 flex items-center justify-center hover:bg-brand-red hover:text-white transition-all group shadow-xl"
          >
            <div className="absolute -top-12 right-0 bg-black/80 backdrop-blur-md px-3 py-1 rounded-lg text-[8px] font-black uppercase opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
              Test Danger Zone
            </div>
            <span className="text-xl font-bold">!</span>
          </button>
        </Layout>
      )}
    </>
  );
}
