"use client";

import { motion, AnimatePresence } from "framer-motion";
import { 
  Zap, 
  Wifi, 
  ThermometerSun, 
  Battery, 
  RotateCcw,
  Activity,
  Server,
  Monitor,
  ChevronRight,
  Box,
  Layers
} from "lucide-react";
import { cn } from "@/lib/utils";
import { IncidentType, LogEntry } from "@/lib/tier3-data";

interface SidebarProps {
  visibleLayers: Record<string, boolean>;
  activeIncidents: Set<IncidentType>;
  logs: LogEntry[];
  onToggleLayer: (layer: string) => void;
  onTriggerIncident: (type: IncidentType) => void;
  onRestoreAll: () => void;
}

const layerButtons = [
  { id: 'power-a', label: 'Bus Eléctrico A', icon: Zap, color: 'text-red-400' },
  { id: 'power-b', label: 'Bus Eléctrico B', icon: Activity, color: 'text-emerald-400' },
  { id: 'data', label: 'Fibra y Datos', icon: Wifi, color: 'text-sky-400' },
  { id: 'hvac', label: 'Climatización', icon: ThermometerSun, color: 'text-cyan-400' },
];

const incidentButtons = [
  { type: 'power' as IncidentType, label: 'Falla Acometida A', icon: Zap },
  { type: 'fiber' as IncidentType, label: 'Corte Fibra ISP-01', icon: Wifi },
  { type: 'thermal' as IncidentType, label: 'Falla CRAC Primario', icon: ThermometerSun },
  { type: 'ups' as IncidentType, label: 'Falla UPS Eaton B', icon: Battery },
];

export function Sidebar3D({
  visibleLayers,
  activeIncidents,
  logs,
  onToggleLayer,
  onTriggerIncident,
  onRestoreAll,
}: SidebarProps) {
  const logColors: Record<string, string> = {
    info: 'text-sky-400',
    success: 'text-emerald-400',
    warn: 'text-amber-400',
    danger: 'text-red-400',
  };

  return (
    <aside className="w-80 lg:w-96 bg-sidebar border-r-2 border-sidebar-border flex flex-col h-screen shrink-0 shadow-2xl shadow-black/50 z-20">
      {/* Brand */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-6 border-b border-sidebar-border"
      >
        <div className="flex items-center gap-4">
          <motion.div 
            className="w-12 h-12 bg-gradient-to-br from-primary to-cyan-600 rounded-xl flex items-center justify-center shadow-lg shadow-primary/30"
            whileHover={{ scale: 1.05, rotateY: 180 }}
            whileTap={{ scale: 0.95 }}
            transition={{ duration: 0.5 }}
          >
            <Box className="w-6 h-6 text-primary-foreground" />
          </motion.div>
          <div>
            <h2 className="font-bold text-foreground tracking-tight">DATA CENTER 3D</h2>
            <p className="text-xs text-primary font-semibold tracking-wider">TIER III INTERACTIVO</p>
          </div>
        </div>
      </motion.div>

      {/* Layer Filters */}
      <div className="p-4 border-b border-sidebar-border">
        <h3 className="text-xs text-muted-foreground uppercase tracking-widest mb-3 font-semibold flex items-center gap-2">
          <Layers className="w-3 h-3" />
          Capas de Infraestructura
        </h3>
        <div className="space-y-2">
          {layerButtons.map((layer, i) => (
            <motion.button
              key={layer.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              onClick={() => onToggleLayer(layer.id)}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200",
                "border border-transparent hover:border-primary/30",
                visibleLayers[layer.id]
                  ? "bg-primary/20 text-foreground border-primary/40 shadow-lg shadow-primary/10"
                  : "bg-secondary/50 text-muted-foreground hover:bg-secondary"
              )}
            >
              <layer.icon className={cn("w-4 h-4", visibleLayers[layer.id] ? layer.color : "text-muted-foreground")} />
              <span>{layer.label}</span>
              <motion.div 
                className="ml-auto"
                animate={{ opacity: visibleLayers[layer.id] ? 1 : 0.3 }}
              >
                <div className={cn(
                  "w-2 h-2 rounded-full",
                  visibleLayers[layer.id] ? "bg-emerald-400 animate-pulse" : "bg-muted-foreground"
                )} />
              </motion.div>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Incident Simulators */}
      <div className="p-4 border-b border-sidebar-border">
        <h3 className="text-xs text-muted-foreground uppercase tracking-widest mb-3 font-semibold flex items-center gap-2">
          <Activity className="w-3 h-3" />
          Simuladores de Contingencia
        </h3>
        <div className="space-y-2">
          {incidentButtons.map((incident, i) => (
            <motion.button
              key={incident.type}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 + i * 0.05 }}
              onClick={() => onTriggerIncident(incident.type)}
              disabled={activeIncidents.has(incident.type)}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200",
                "border",
                activeIncidents.has(incident.type)
                  ? "bg-destructive/30 border-destructive/60 text-destructive-foreground animate-pulse cursor-not-allowed"
                  : "bg-destructive/10 border-destructive/30 text-red-400 hover:bg-destructive/20 hover:border-destructive/50"
              )}
            >
              <incident.icon className="w-4 h-4" />
              <span>{incident.label}</span>
              {activeIncidents.has(incident.type) && (
                <motion.span 
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="ml-auto text-xs bg-destructive/50 px-2 py-0.5 rounded-full"
                >
                  ACTIVO
                </motion.span>
              )}
            </motion.button>
          ))}
          
          <motion.button
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            onClick={onRestoreAll}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200",
              "bg-success/10 border border-success/30 text-emerald-400",
              "hover:bg-success/20 hover:border-success/50"
            )}
          >
            <RotateCcw className="w-4 h-4" />
            <span>Restablecer Todo</span>
            <ChevronRight className="w-4 h-4 ml-auto" />
          </motion.button>
        </div>
      </div>

      {/* Console Log */}
      <div className="flex-1 p-4 flex flex-col min-h-0">
        <h3 className="text-xs text-muted-foreground uppercase tracking-widest mb-3 font-semibold flex items-center gap-2">
          <Monitor className="w-3 h-3" />
          Terminal de Eventos
        </h3>
        <motion.div 
          className="flex-1 bg-black/50 border border-border rounded-xl p-3 overflow-y-auto font-mono text-xs space-y-1"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <AnimatePresence mode="popLayout">
            {logs.map((log) => (
              <motion.p
                key={log.id}
                initial={{ opacity: 0, x: -10, height: 0 }}
                animate={{ opacity: 1, x: 0, height: 'auto' }}
                exit={{ opacity: 0, x: 10 }}
                className={cn("leading-relaxed", logColors[log.level])}
              >
                <span className="text-muted-foreground">[{log.time}]</span> {log.text}
              </motion.p>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Controls help */}
      <div className="p-4 border-t border-sidebar-border">
        <div className="text-[10px] text-muted-foreground space-y-1">
          <p>🖱️ Arrastra para rotar</p>
          <p>🔍 Scroll para zoom</p>
          <p>👆 Hover sobre equipos para info</p>
        </div>
      </div>
    </aside>
  );
}
