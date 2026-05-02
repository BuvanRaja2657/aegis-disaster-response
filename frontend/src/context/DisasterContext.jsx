import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabase";

const DisasterContext = createContext(null);

export function DisasterProvider({ children }) {
  const [alerts, setAlerts] = useState([]);
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [isDangerZone, setIsDangerZone] = useState(false);
  const [loading, setLoading] = useState(true);

  // Initial fetch and Real-time subscription
  useEffect(() => {
    const fetchActiveDisasters = async () => {
      if (!navigator.onLine) {
        const cached = localStorage.getItem('cached_alerts');
        if (cached) setAlerts(JSON.parse(cached));
        setLoading(false);
        return;
      }
      try {
        const { data, error } = await supabase
          .from("active_disasters")
          .select("*")
          .eq("status", "active");
        
        if (!error && data) {
          setAlerts(data);
          localStorage.setItem('cached_alerts', JSON.stringify(data));
        }
      } catch (err) {
        const cached = localStorage.getItem('cached_alerts');
        if (cached) setAlerts(JSON.parse(cached));
      }
      setLoading(false);
    };

    fetchActiveDisasters();

    // Subscribe to real-time changes
    const subscription = supabase
      .channel("disaster_updates")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "active_disasters" },
        (payload) => {
          if (payload.eventType === "INSERT") {
            setAlerts((prev) => [...prev, payload.new]);
          } else if (payload.eventType === "UPDATE") {
            setAlerts((prev) => 
              prev.map((d) => (d.id === payload.new.id ? payload.new : d))
            );
          } else if (payload.eventType === "DELETE") {
            setAlerts((prev) => prev.filter((d) => d.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, []);

  const value = useMemo(() => ({
    alerts,
    selectedAlert,
    setSelectedAlert,
    isDangerZone,
    setIsDangerZone,
    loading
  }), [alerts, selectedAlert, isDangerZone, loading]);

  return <DisasterContext.Provider value={value}>{children}</DisasterContext.Provider>;
}

export function useDisaster() {
  const context = useContext(DisasterContext);
  if (!context) throw new Error("useDisaster must be used inside DisasterProvider");
  return context;
}
