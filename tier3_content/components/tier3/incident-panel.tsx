"use client";

import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, Wrench, Cog } from "lucide-react";
import { cn } from "@/lib/utils";
import { IncidentType, incidentData } from "@/lib/tier3-data";

interface IncidentPanelProps {
  activeIncidents: Set<IncidentType>;
}

export function IncidentPanel({ activeIncidents }: IncidentPanelProps) {
  const incidents = Array.from(activeIncidents);

  return (
    <motion.section
      layout
      className={cn(
        "bg-card/80 backdrop-blur-sm border-2 rounded-2xl p-4 transition-colors duration-300",
        incidents.length > 0 ? "border-destructive/50" : "border-border"
      )}
    >
      <div className="flex items-center gap-2 text-xs text-muted-foreground uppercase tracking-widest font-semibold border-b border-border pb-3 mb-3">
        <AlertTriangle className={cn(
          "w-4 h-4 transition-colors",
          incidents.length > 0 ? "text-destructive animate-pulse" : "text-muted-foreground"
        )} />
        <span>Cola de Incidencias Actuadores Compartidos</span>
        {incidents.length > 0 && (
          <motion.span 
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="ml-auto bg-destructive/20 text-destructive-foreground px-2 py-0.5 rounded-full text-[10px]"
          >
            {incidents.length} ALERTA{incidents.length > 1 ? 'S' : ''}
          </motion.span>
        )}
      </div>

      <div className="max-h-56 overflow-y-auto space-y-3 pr-1">
        <AnimatePresence mode="popLayout">
          {incidents.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center py-4 text-sm text-emerald-400 flex items-center justify-center gap-2"
            >
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Sistema operando bajo control nominal TIER III. Sin anomalías.
            </motion.div>
          ) : (
            incidents.map((type) => {
              const data = incidentData[type];
              return (
                <motion.div
                  key={type}
                  layout
                  initial={{ opacity: 0, y: 20, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -20, scale: 0.95 }}
                  className="bg-black/40 border-l-4 border-destructive rounded-lg p-4"
                >
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                    <div>
                      <h5 className="flex items-center gap-2 text-red-300 font-semibold mb-1">
                        <AlertTriangle className="w-3 h-3" />
                        CRISIS: {data.icon} {data.title}
                      </h5>
                      <p className="text-muted-foreground leading-relaxed">{data.status}</p>
                    </div>
                    <div>
                      <h5 className="flex items-center gap-2 text-amber-300 font-semibold mb-1">
                        <Wrench className="w-3 h-3" />
                        ACCIÓN EN TIEMPO REAL
                      </h5>
                      <p className="text-muted-foreground leading-relaxed">{data.solution}</p>
                    </div>
                    <div>
                      <h5 className="flex items-center gap-2 text-emerald-300 font-semibold mb-1">
                        <Cog className="w-3 h-3 animate-spin" style={{ animationDuration: '3s' }} />
                        AUTORREGULACIÓN
                      </h5>
                      <p className="text-muted-foreground leading-relaxed">{data.auto}</p>
                    </div>
                  </div>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>
    </motion.section>
  );
}
