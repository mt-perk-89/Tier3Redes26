"use client";

import { useState, useCallback, useEffect } from 'react';
import { IncidentType, LogEntry, LogLevel } from '@/lib/tier3-data';

export function useTier3State() {
  const [activeIncidents, setActiveIncidents] = useState<Set<IncidentType>>(new Set());
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [isInitialized, setIsInitialized] = useState(false);
  
  // Initialize logs on client side only to avoid hydration mismatch
  useEffect(() => {
    if (!isInitialized) {
      setLogs([{
        id: '0',
        time: new Date().toLocaleTimeString(),
        text: 'Sistema TIER III inicializado correctamente.',
        level: 'success'
      }]);
      setIsInitialized(true);
    }
  }, [isInitialized]);
  const [visibleLayers, setVisibleLayers] = useState({
    'power-a': true,
    'power-b': true,
    'data': true,
    'hvac': true,
  });

  const addLog = useCallback((text: string, level: LogLevel = 'info') => {
    const time = new Date().toLocaleTimeString();
    setLogs(prev => [...prev, { id: Date.now().toString(), time, text, level }]);
  }, []);

  const triggerIncident = useCallback((type: IncidentType) => {
    if (activeIncidents.has(type)) return;
    
    setActiveIncidents(prev => new Set([...prev, type]));
    
    switch(type) {
      case 'power':
        addLog("CRITICAL: Colapso de acometida eléctrica principal A.", "danger");
        setTimeout(() => {
          addLog("Autorregulación: Potencia estabilizada síncronamente por Generador CAT B.", "success");
        }, 400);
        break;
      case 'fiber':
        addLog("ALERTA RED: Pérdida física de portadora en WAN_01 (ISP-01).", "danger");
        setTimeout(() => {
          addLog("Failover BGP: Tráfico redirigido a ISP-02 exitosamente.", "success");
        }, 300);
        break;
      case 'thermal':
        addLog("ALERTA CONTROL AMBIENTAL: Extractor principal bloqueado.", "danger");
        setTimeout(() => {
          addLog("SCADA: Extractor CRAC B activado a máxima velocidad.", "success");
        }, 350);
        break;
      case 'ups':
        addLog("CRITICAL ENERGY: Inversor dañado en módulo Eaton B.", "danger");
        setTimeout(() => {
          addLog("Bypass: Alimentación directa desde generador activa.", "warn");
        }, 400);
        break;
    }
  }, [activeIncidents, addLog]);

  const restoreAll = useCallback(() => {
    addLog("Normalizando toda la topología a condiciones base nominales...", "success");
    setActiveIncidents(new Set());
    setTimeout(() => {
      addLog("Topología balanceada. Infraestructura TIER III operando en estado óptimo.", "success");
    }, 200);
  }, [addLog]);

  const toggleLayer = useCallback((layer: string) => {
    setVisibleLayers(prev => ({ ...prev, [layer]: !prev[layer] }));
  }, []);

  return {
    activeIncidents,
    logs,
    visibleLayers,
    addLog,
    triggerIncident,
    restoreAll,
    toggleLayer,
  };
}
