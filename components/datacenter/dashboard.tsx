"use client";

import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { Activity, Shield, Server, Clock, Box } from "lucide-react";
import { Sidebar3D } from "./sidebar";
import { IncidentPanel3D } from "./incident-panel";
import { useTier3State } from "@/hooks/use-tier3-state";
import { useEffect, useState } from "react";

// Dynamic import for 3D scene to avoid SSR issues
const DataCenter3DViewer = dynamic(
  () => import("./scene").then((mod) => mod.DataCenter3DViewer),
  { 
    ssr: false,
    loading: () => (
      <div className="flex-1 flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-muted-foreground font-mono text-sm">Cargando modelo 3D...</p>
        </div>
      </div>
    )
  }
);

export function DataCenter3DDashboard() {
  const {
    activeIncidents,
    logs,
    visibleLayers,
    triggerIncident,
    restoreAll,
    toggleLayer,
  } = useTier3State();

  const [currentTime, setCurrentTime] = useState<string>("");
  const [uptime, setUptime] = useState(0);

  useEffect(() => {
    const updateTime = () => {
      setCurrentTime(new Date().toLocaleTimeString('es-ES', { 
        hour: '2-digit', 
        minute: '2-digit', 
        second: '2-digit' 
      }));
    };
    updateTime();
    const interval = setInterval(() => {
      updateTime();
      setUptime(prev => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const formatUptime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-background">
      <Sidebar3D
        visibleLayers={visibleLayers}
        activeIncidents={activeIncidents}
        logs={logs}
        onToggleLayer={toggleLayer}
        onTriggerIncident={triggerIncident}
        onRestoreAll={restoreAll}
      />

      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <motion.header 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="px-6 py-4 border-b border-border bg-card/50 backdrop-blur-sm"
        >
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-foreground tracking-tight flex items-center gap-3">
                <Box className="w-6 h-6 text-primary" />
                MODELO 3D INTERACTIVO - DATA CENTER TIER III
              </h1>
              <p className="text-sm text-muted-foreground mt-1">
                Explora la infraestructura en 3D. Haz clic en los equipos para ver telemetría en tiempo real.
              </p>
            </div>
            
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-4 text-xs">
                <div className="flex items-center gap-2 bg-card/80 px-3 py-2 rounded-lg border border-border">
                  <Shield className={activeIncidents.size === 0 ? "w-4 h-4 text-emerald-400" : "w-4 h-4 text-amber-400 animate-pulse"} />
                  <span className={activeIncidents.size === 0 ? "text-emerald-400 font-medium" : "text-amber-400 font-medium"}>
                    {activeIncidents.size === 0 ? "NOMINAL" : `${activeIncidents.size} ALERTA${activeIncidents.size > 1 ? 'S' : ''}`}
                  </span>
                </div>
                <div className="flex items-center gap-2 bg-card/80 px-3 py-2 rounded-lg border border-border">
                  <Server className="w-4 h-4 text-primary" />
                  <span className="text-muted-foreground font-mono">TIER III ONLINE</span>
                </div>
                <div className="flex items-center gap-2 bg-card/80 px-3 py-2 rounded-lg border border-border">
                  <Clock className="w-4 h-4 text-sky-400" />
                  <span className="text-sky-400 font-mono">{currentTime}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Uptime Bar */}
          <motion.div 
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            className="mt-3 h-1 bg-secondary rounded-full overflow-hidden"
          >
            <div className="h-full bg-gradient-to-r from-primary via-cyan-500 to-emerald-500 w-full animate-pulse" style={{ animationDuration: '3s' }} />
          </motion.div>
          <div className="flex justify-between mt-1 text-[10px] text-muted-foreground font-mono">
            <span>Session Uptime: {formatUptime(uptime)}</span>
            <span>Data Center: NEXUS-DC-01 | Modelo 3D v2.0</span>
          </div>
        </motion.header>

        {/* Main Content - 3D Viewer */}
        <div className="flex-1 flex flex-col p-4 gap-4 overflow-hidden">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
            className="flex-1 bg-card/30 rounded-2xl border-2 border-border overflow-hidden relative"
          >
            <DataCenter3DViewer
              activeIncidents={activeIncidents}
              visibleLayers={visibleLayers}
            />
            
            {/* 3D indicator badge */}
            <div className="absolute top-4 left-4 bg-card/90 backdrop-blur-sm border border-border rounded-xl px-3 py-1.5 flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs text-muted-foreground font-mono">MODELO 3D ACTIVO</span>
            </div>
          </motion.div>
          
          <IncidentPanel3D activeIncidents={activeIncidents} />
        </div>
      </main>
    </div>
  );
}
