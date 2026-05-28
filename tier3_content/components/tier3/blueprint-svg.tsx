"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useCallback } from "react";
import { cn } from "@/lib/utils";
import { IncidentType, telemetryStates, interactiveNodes } from "@/lib/tier3-data";

interface TelemetryPopupProps {
  activeNode: string | null;
  position: { x: number; y: number };
  activeIncidents: Set<IncidentType>;
}

export function TelemetryPopup({ activeNode, position, activeIncidents }: TelemetryPopupProps) {
  if (!activeNode) return null;

  const nodeData = interactiveNodes.find(n => n.id === activeNode);
  if (!nodeData) return null;

  let currentDesc = nodeData.desc;
  let currentFail = nodeData.fail;

  // Check for mutable telemetry states
  const telemetry = telemetryStates[activeNode];
  if (telemetry) {
    for (const incident of activeIncidents) {
      if (telemetry[incident]) {
        currentDesc = telemetry[incident].desc;
        currentFail = telemetry[incident].fail;
        break;
      }
    }
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 10 }}
        style={{
          left: Math.min(position.x + 15, typeof window !== 'undefined' ? window.innerWidth - 360 : 400),
          top: Math.min(position.y + 15, typeof window !== 'undefined' ? window.innerHeight - 200 : 400),
        }}
        className="fixed z-50 w-80 bg-card/95 backdrop-blur-md border-2 border-primary/50 rounded-xl shadow-2xl shadow-primary/20 pointer-events-none"
      >
        <div className="bg-secondary/80 px-4 py-2 border-b border-border rounded-t-xl">
          <h4 className="font-mono text-xs text-primary font-semibold">{nodeData.name}</h4>
        </div>
        <div className="p-4 space-y-3 text-sm">
          <div>
            <span className="text-muted-foreground text-xs">Descripción Actual:</span>
            <p className="text-foreground leading-relaxed">{currentDesc}</p>
          </div>
          <div className="pt-2 border-t border-dashed border-border">
            <span className="text-red-300 text-xs">Impacto / Estado Crítico:</span>
            <p className="text-red-200/80 leading-relaxed">{currentFail}</p>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

interface BlueprintSVGProps {
  activeIncidents: Set<IncidentType>;
  visibleLayers: Record<string, boolean>;
  onNodeHover: (nodeId: string | null, e?: React.MouseEvent) => void;
}

export function BlueprintSVG({ activeIncidents, visibleLayers, onNodeHover }: BlueprintSVGProps) {
  const hasPowerFail = activeIncidents.has('power');
  const hasFiberFail = activeIncidents.has('fiber');
  const hasThermalFail = activeIncidents.has('thermal');
  const hasUpsFail = activeIncidents.has('ups');

  const handleMouseEnter = useCallback((nodeId: string, e: React.MouseEvent) => {
    onNodeHover(nodeId, e);
  }, [onNodeHover]);

  const handleMouseLeave = useCallback(() => {
    onNodeHover(null);
  }, [onNodeHover]);

  return (
    <svg 
      viewBox="0 0 1600 1150" 
      preserveAspectRatio="xMidYMid meet" 
      className="w-full h-full"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="chasis-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1E293B"/>
          <stop offset="100%" stopColor="#0F172A"/>
        </linearGradient>
        <linearGradient id="cat-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#B45309"/>
          <stop offset="100%" stopColor="#78350F"/>
        </linearGradient>
        <linearGradient id="failed-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#7F1D1D"/>
          <stop offset="100%" stopColor="#450A0A"/>
        </linearGradient>
        <filter id="glow-blue" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="4" result="blur"/>
          <feComposite in="SourceGraphic" in2="blur" operator="over"/>
        </filter>
        <filter id="glow-green" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" result="blur"/>
          <feFlood floodColor="#10B981" floodOpacity="0.5"/>
          <feComposite in2="blur" operator="in"/>
          <feMerge>
            <feMergeNode/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
        <filter id="glow-red" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" result="blur"/>
          <feFlood floodColor="#EF4444" floodOpacity="0.6"/>
          <feComposite in2="blur" operator="in"/>
          <feMerge>
            <feMergeNode/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
        <filter id="glow-amber" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="4" result="blur"/>
          <feFlood floodColor="#F59E0B" floodOpacity="0.5"/>
          <feComposite in2="blur" operator="in"/>
          <feMerge>
            <feMergeNode/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
        <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#1E293B" strokeWidth="0.5" strokeOpacity="0.4"/>
        </pattern>
        <pattern id="dots" width="20" height="20" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="0.5" fill="#334155" fillOpacity="0.3"/>
        </pattern>
      </defs>

      {/* Background */}
      <rect width="1600" height="1150" fill="#030712"/>
      <rect width="1600" height="1150" fill="url(#grid)"/>
      <rect width="1600" height="1150" fill="url(#dots)"/>

      {/* Room: Exterior */}
      <motion.rect 
        x="40" y="80" width="260" height="520" rx="12" 
        stroke="#1E293B" strokeWidth="2" fill="#090D16" fillOpacity="0.4" 
        strokeDasharray="8 4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
      />
      <text x="55" y="108" className="fill-muted-foreground text-[10px] font-semibold uppercase tracking-wider">
        EXTERIOR: POTENCIA E ISP
      </text>

      {/* Room: Data Hall */}
      <motion.rect 
        x="340" y="80" width="720" height="520" rx="16" 
        stroke="#334155" strokeWidth="3" fill="#070A12" fillOpacity="0.6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
      />
      <text x="360" y="108" className="fill-primary text-[11px] font-bold uppercase tracking-wider">
        DATA HALL: CENTRAL CORE
      </text>

      {/* Room: Electrical */}
      <motion.rect 
        x="1100" y="80" width="460" height="520" rx="16" 
        stroke="#334155" strokeWidth="3" fill="#070A12" fillOpacity="0.6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
      />
      <text x="1120" y="108" className="fill-muted-foreground text-[10px] font-semibold uppercase tracking-wider">
        CUARTO ELÉCTRICO CRÍTICO
      </text>

      {/* Room: NOC */}
      <motion.rect 
        x="40" y="630" width="1520" height="470" rx="16" 
        stroke="#2563EB" strokeWidth="2" fill="#050814" fillOpacity="0.5" 
        strokeDasharray="6 3"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
      />
      <text x="60" y="658" className="fill-primary text-[11px] font-bold uppercase tracking-wider">
        NOC: CENTRAL MONITORING CENTRE
      </text>

      {/* HVAC Layer */}
      <g className={cn("transition-opacity duration-300", !visibleLayers.hvac && "opacity-5")}>
        {/* Cold Flow Lines */}
        <path 
          d="M 370 100 L 370 580" 
          fill="none" 
          stroke="#06B6D4" 
          strokeWidth="2" 
          strokeDasharray="6 12" 
          className="animate-flow"
          strokeOpacity={hasThermalFail ? 0.2 : 0.6}
        />
        <path 
          d="M 1030 100 L 1030 580" 
          fill="none" 
          stroke="#06B6D4" 
          strokeWidth="2" 
          strokeDasharray="6 12" 
          className="animate-flow"
          strokeOpacity="0.6"
        />
        
        {/* Heat Flow - changes based on thermal incident */}
        <path 
          d="M 530 340 C 530 220, 640 180, 640 105" 
          fill="none" 
          stroke={hasThermalFail ? "#F97316" : "#334155"}
          strokeWidth={hasThermalFail ? 4 : 2}
          strokeDasharray={hasThermalFail ? "12 4" : "6 6"}
          className={hasThermalFail ? "animate-flow-fast" : "animate-flow"}
          filter={hasThermalFail ? "url(#glow-amber)" : undefined}
        />
        <path 
          d="M 870 340 C 870 220, 760 180, 760 105" 
          fill="none" 
          stroke={hasThermalFail ? "#EF4444" : "#334155"}
          strokeWidth={hasThermalFail ? 4 : 2}
          strokeDasharray={hasThermalFail ? "12 4" : "6 6"}
          className={hasThermalFail ? "animate-flow-fast" : "animate-flow"}
          filter={hasThermalFail ? "url(#glow-red)" : undefined}
        />

        {/* Fan Primary */}
        <g 
          className="cursor-pointer"
          onMouseEnter={(e) => handleMouseEnter('fan-primary', e)}
          onMouseLeave={handleMouseLeave}
        >
          <circle 
            cx="660" cy="105" r="28" 
            fill="#1E293B" 
            stroke={hasThermalFail ? "#EF4444" : "#2563EB"} 
            strokeWidth="2.5"
            className={hasThermalFail ? "animate-vibration" : ""}
          />
          <g 
            className={hasThermalFail ? "" : "animate-spin-slow"}
            style={{ transformOrigin: '660px 105px' }}
          >
            <path d="M 660 105 L 660 80" stroke="#94A3B8" strokeWidth="4" strokeLinecap="round"/>
            <path d="M 660 105 L 660 130" stroke="#94A3B8" strokeWidth="4" strokeLinecap="round"/>
            <path d="M 660 105 L 635 105" stroke="#94A3B8" strokeWidth="4" strokeLinecap="round"/>
            <path d="M 660 105 L 685 105" stroke="#94A3B8" strokeWidth="4" strokeLinecap="round"/>
          </g>
          <circle 
            cx="660" cy="105" r="6" 
            fill={hasThermalFail ? "#EF4444" : "#10B981"}
            className={hasThermalFail ? "animate-blink-fast" : ""}
          />
        </g>

        {/* Fan Backup */}
        <g 
          className="cursor-pointer"
          onMouseEnter={(e) => handleMouseEnter('fan-backup', e)}
          onMouseLeave={handleMouseLeave}
        >
          <circle 
            cx="740" cy="105" r="28" 
            fill="#1E293B" 
            stroke={hasThermalFail ? "#10B981" : "#64748B"} 
            strokeWidth="2.5"
          />
          <g 
            className={hasThermalFail ? "animate-spin-fast" : ""}
            style={{ transformOrigin: '740px 105px' }}
          >
            <path d="M 740 105 L 740 80" stroke={hasThermalFail ? "#94A3B8" : "#475569"} strokeWidth="4" strokeLinecap="round"/>
            <path d="M 740 105 L 740 130" stroke={hasThermalFail ? "#94A3B8" : "#475569"} strokeWidth="4" strokeLinecap="round"/>
            <path d="M 740 105 L 715 105" stroke={hasThermalFail ? "#94A3B8" : "#475569"} strokeWidth="4" strokeLinecap="round"/>
            <path d="M 740 105 L 765 105" stroke={hasThermalFail ? "#94A3B8" : "#475569"} strokeWidth="4" strokeLinecap="round"/>
          </g>
          <circle 
            cx="740" cy="105" r="6" 
            fill={hasThermalFail ? "#10B981" : "#475569"}
            className={hasThermalFail ? "animate-pulse-glow" : ""}
          />
        </g>
      </g>

      {/* Generators CAT A & B */}
      <g 
        className="cursor-pointer"
        onMouseEnter={(e) => handleMouseEnter('cat-a', e)}
        onMouseLeave={handleMouseLeave}
      >
        <motion.rect 
          x="70" y="150" width="200" height="150" rx="14"
          fill="url(#chasis-gradient)"
          stroke={hasPowerFail ? "#EF4444" : "#334155"}
          strokeWidth="2.5"
          className={hasPowerFail ? "animate-vibration" : ""}
          animate={hasPowerFail ? { fill: "url(#failed-gradient)" } : {}}
        />
        <rect 
          x="90" y="165" width="160" height="60" rx="8" 
          fill={hasPowerFail ? "#450A0A" : "url(#cat-gradient)"} 
          stroke={hasPowerFail ? "#991B1B" : "#EAB308"} 
          strokeWidth="1.5"
        />
        <text x="125" y="200" className={cn("text-xs font-bold", hasPowerFail ? "fill-red-400" : "fill-amber-100")}>
          CAT C18 A
        </text>
        <circle 
          cx="240" cy="275" r="8" 
          fill={hasPowerFail ? "#EF4444" : "#10B981"}
          filter={hasPowerFail ? "url(#glow-red)" : "url(#glow-green)"}
          className={hasPowerFail ? "animate-blink-fast" : ""}
        />
      </g>

      <g 
        className="cursor-pointer"
        onMouseEnter={(e) => handleMouseEnter('cat-b', e)}
        onMouseLeave={handleMouseLeave}
      >
        <motion.rect 
          x="70" y="340" width="200" height="150" rx="14"
          fill="url(#chasis-gradient)"
          stroke={hasPowerFail ? "#10B981" : "#334155"}
          strokeWidth="2.5"
        />
        <rect 
          x="90" y="355" width="160" height="60" rx="8" 
          fill={hasPowerFail ? "url(#cat-gradient)" : "#1F2937"} 
          stroke={hasPowerFail ? "#EAB308" : "#4B5563"} 
          strokeWidth="1.5"
        />
        <text x="125" y="390" className={cn("text-xs font-bold", hasPowerFail ? "fill-amber-100" : "fill-slate-500")}>
          CAT C18 B
        </text>
        <circle 
          cx="240" cy="465" r="8" 
          fill={hasPowerFail ? "#10B981" : "#475569"}
          filter={hasPowerFail ? "url(#glow-green)" : undefined}
          className={hasPowerFail ? "animate-pulse-glow" : ""}
        />
      </g>

      {/* UPS Systems */}
      <g 
        className="cursor-pointer"
        onMouseEnter={(e) => handleMouseEnter('ups-a', e)}
        onMouseLeave={handleMouseLeave}
      >
        <rect 
          x="1140" y="150" width="150" height="140" rx="14"
          fill="url(#chasis-gradient)"
          stroke="#2563EB"
          strokeWidth="3"
        />
        <text x="1175" y="215" className="fill-white text-xs font-bold">EATON A</text>
        <circle cx="1260" cy="265" r="8" fill="#10B981" filter="url(#glow-green)"/>
      </g>

      <g 
        className="cursor-pointer"
        onMouseEnter={(e) => handleMouseEnter('ups-b', e)}
        onMouseLeave={handleMouseLeave}
      >
        <rect 
          x="1360" y="150" width="150" height="140" rx="14"
          fill={hasUpsFail ? "url(#failed-gradient)" : "url(#chasis-gradient)"}
          stroke={hasUpsFail ? "#EF4444" : "#10B981"}
          strokeWidth="3"
          className={hasUpsFail ? "animate-vibration" : ""}
        />
        <text x="1395" y="215" className={cn("text-xs font-bold", hasUpsFail ? "fill-red-400" : "fill-white")}>
          EATON B
        </text>
        <circle 
          cx="1480" cy="265" r="8" 
          fill={hasUpsFail ? "#EF4444" : "#10B981"} 
          filter={hasUpsFail ? "url(#glow-red)" : "url(#glow-green)"}
          className={hasUpsFail ? "animate-blink-fast" : ""}
        />
      </g>

      {/* STS Panel */}
      <g 
        className="cursor-pointer"
        onMouseEnter={(e) => handleMouseEnter('sts-panel', e)}
        onMouseLeave={handleMouseLeave}
      >
        <rect 
          x="1230" y="350" width="220" height="120" rx="14"
          fill="url(#chasis-gradient)"
          stroke={hasPowerFail ? "#F59E0B" : "#10B981"}
          strokeWidth="3"
          filter={hasPowerFail ? "url(#glow-amber)" : undefined}
        />
        <text x="1260" y="390" className={cn("text-xs font-bold", hasPowerFail ? "fill-amber-400" : "fill-emerald-400")}>
          ⚡ STS SWITCH
        </text>
        <path 
          d={hasPowerFail 
            ? "M 1260 430 L 1320 430 L 1360 445 L 1410 445" 
            : "M 1260 430 L 1320 430 L 1340 415 L 1410 415"
          }
          stroke="#64748B" 
          strokeWidth="3" 
          fill="none"
          className="transition-all duration-500"
        />
      </g>

      {/* ISP Nodes */}
      <g 
        className="cursor-pointer"
        onMouseEnter={(e) => handleMouseEnter('isp-01', e)}
        onMouseLeave={handleMouseLeave}
      >
        <rect 
          x="60" y="520" width="100" height="35" rx="6" 
          fill="#020617" 
          stroke={hasFiberFail ? "#EF4444" : "#38BDF8"}
          strokeWidth="2"
          className={hasFiberFail ? "animate-vibration" : ""}
        />
        <text x="72" y="542" className={cn("font-mono text-[9px]", hasFiberFail ? "fill-red-400" : "fill-sky-400")}>
          ISP_01_WAN
        </text>
      </g>

      <g 
        className="cursor-pointer"
        onMouseEnter={(e) => handleMouseEnter('isp-02', e)}
        onMouseLeave={handleMouseLeave}
      >
        <rect 
          x="180" y="520" width="100" height="35" rx="6" 
          fill="#020617" 
          stroke={hasFiberFail ? "#D946EF" : "#38BDF8"}
          strokeWidth="2"
          filter={hasFiberFail ? "url(#glow-green)" : undefined}
        />
        <text x="192" y="542" className={cn("font-mono text-[9px]", hasFiberFail ? "fill-fuchsia-400" : "fill-sky-400")}>
          ISP_02_WAN
        </text>
      </g>

      {/* Fiber Flows */}
      <path 
        d="M 110 520 L 110 160 L 600 160" 
        fill="none"
        stroke={hasFiberFail ? "#334155" : "#0EA5E9"}
        strokeWidth="3.5"
        strokeDasharray={hasFiberFail ? "none" : "8 6"}
        className={hasFiberFail ? "" : "animate-flow"}
        strokeOpacity={hasFiberFail ? 0.3 : 0.8}
      />
      <path 
        d="M 230 520 L 230 150 L 600 150" 
        fill="none"
        stroke={hasFiberFail ? "#D946EF" : "#64748B"}
        strokeWidth={hasFiberFail ? 4 : 3}
        strokeDasharray={hasFiberFail ? "10 4" : "6 6"}
        className={hasFiberFail ? "animate-flow-fast" : "animate-flow"}
        filter={hasFiberFail ? "url(#glow-green)" : undefined}
      />

      {/* Core Router */}
      <g 
        className="cursor-pointer"
        onMouseEnter={(e) => handleMouseEnter('core-router', e)}
        onMouseLeave={handleMouseLeave}
      >
        <rect 
          x="600" y="140" width="200" height="40" rx="8" 
          fill="#020617" 
          stroke="#38BDF8" 
          strokeWidth="2.5"
          filter="url(#glow-blue)"
        />
        <text x="630" y="165" className="font-mono text-[11px] font-bold fill-sky-400">
          NX_EDGE_CORE
        </text>
      </g>

      {/* Distribution Switches */}
      <g 
        className="cursor-pointer"
        onMouseEnter={(e) => handleMouseEnter('net-switch-a', e)}
        onMouseLeave={handleMouseLeave}
      >
        <rect x="420" y="240" width="170" height="35" rx="6" fill="#0F172A" stroke="#EAB308" strokeWidth="2"/>
        <text x="440" y="262" className="font-mono text-[10px] fill-amber-400">SW_DISTRIB_A</text>
      </g>

      <g 
        className="cursor-pointer"
        onMouseEnter={(e) => handleMouseEnter('net-switch-b', e)}
        onMouseLeave={handleMouseLeave}
      >
        <rect x="810" y="240" width="170" height="35" rx="6" fill="#0F172A" stroke="#10B981" strokeWidth="2"/>
        <text x="830" y="262" className="font-mono text-[10px] fill-emerald-400">SW_DISTRIB_B</text>
      </g>

      {/* Server Racks */}
      <g 
        className="cursor-pointer"
        onMouseEnter={(e) => handleMouseEnter('rack-a01', e)}
        onMouseLeave={handleMouseLeave}
      >
        <rect 
          x="420" y="310" width="170" height="80" rx="8" 
          fill="#090D16" 
          stroke={hasThermalFail ? "#F97316" : "#38BDF8"}
          strokeWidth="2"
          className={hasThermalFail ? "animate-vibration" : ""}
        />
        <text x="430" y="340" className="font-mono text-[11px] font-black fill-white" style={{ filter: 'drop-shadow(0 0 4px #38BDF8)' }}>
          RACK_NEXUS_A01
        </text>
        <text x="430" y="365" className="font-mono text-[9px] fill-slate-500">[BACKEND - NVMe]</text>
      </g>

      <g 
        className="cursor-pointer"
        onMouseEnter={(e) => handleMouseEnter('rack-a02', e)}
        onMouseLeave={handleMouseLeave}
      >
        <rect 
          x="420" y="420" width="170" height="80" rx="8" 
          fill="#090D16" 
          stroke={hasThermalFail ? "#F97316" : "#38BDF8"}
          strokeWidth="2"
          className={hasThermalFail ? "animate-vibration" : ""}
        />
        <text x="430" y="450" className="font-mono text-[11px] font-black fill-white" style={{ filter: 'drop-shadow(0 0 4px #38BDF8)' }}>
          RACK_NEXUS_A02
        </text>
        <text x="430" y="475" className="font-mono text-[9px] fill-slate-500">[BBDD - STORAGE]</text>
      </g>

      <g 
        className="cursor-pointer"
        onMouseEnter={(e) => handleMouseEnter('rack-b01', e)}
        onMouseLeave={handleMouseLeave}
      >
        <rect x="810" y="310" width="170" height="80" rx="8" fill="#090D16" stroke="#10B981" strokeWidth="2"/>
        <text x="820" y="340" className="font-mono text-[11px] font-black fill-white" style={{ filter: 'drop-shadow(0 0 4px #10B981)' }}>
          RACK_NEXUS_B01
        </text>
        <text x="820" y="365" className="font-mono text-[9px] fill-slate-500">[AUTH - REPLICATOR]</text>
      </g>

      <g 
        className="cursor-pointer"
        onMouseEnter={(e) => handleMouseEnter('rack-b02', e)}
        onMouseLeave={handleMouseLeave}
      >
        <rect x="810" y="420" width="170" height="80" rx="8" fill="#090D16" stroke="#10B981" strokeWidth="2"/>
        <text x="820" y="450" className="font-mono text-[11px] font-black fill-white" style={{ filter: 'drop-shadow(0 0 4px #10B981)' }}>
          RACK_NEXUS_B02
        </text>
        <text x="820" y="475" className="font-mono text-[9px] fill-slate-500">[API GW - PROD]</text>
      </g>

      {/* Power Cables Layer A */}
      <g className={cn("transition-opacity duration-300", !visibleLayers['power-a'] && "opacity-5")}>
        <path 
          d="M 270 225 L 1140 225" 
          fill="none"
          stroke={hasPowerFail ? "#1E293B" : "#EF4444"}
          strokeWidth="4"
          strokeDasharray="12 6"
          className={hasPowerFail ? "" : "animate-flow"}
        />
        <path 
          d="M 1230 410 L 390 410 L 390 350 L 420 350" 
          fill="none"
          stroke={hasPowerFail ? "#1E293B" : "#EF4444"}
          strokeWidth="3"
          strokeDasharray="10 5"
          className={hasPowerFail ? "" : "animate-flow"}
        />
      </g>

      {/* Emergency Power Flow */}
      {hasPowerFail && (
        <motion.path 
          d="M 270 415 L 1230 415" 
          fill="none"
          stroke="#EAB308"
          strokeWidth="5"
          strokeDasharray="10 6"
          className="animate-flow-fast"
          filter="url(#glow-amber)"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
        />
      )}

      {/* Power Layer B */}
      <g className={cn("transition-opacity duration-300", !visibleLayers['power-b'] && "opacity-5")}>
        <path 
          d="M 270 445 L 1110 445 L 1110 240 L 1360 240" 
          fill="none"
          stroke="#10B981"
          strokeWidth="4"
          strokeDasharray="10 6"
          className="animate-flow"
        />
      </g>

      {/* Data Layer */}
      <g className={cn("transition-opacity duration-300", !visibleLayers.data && "opacity-5")}>
        <path 
          d="M 500 390 L 500 590 L 330 590 L 330 700" 
          fill="none"
          stroke="#38BDF8"
          strokeWidth="3"
          strokeDasharray="12 4"
          className="animate-data-stream"
        />
        <path 
          d="M 890 390 L 890 590 L 1270 590 L 1270 700" 
          fill="none"
          stroke="#38BDF8"
          strokeWidth="3"
          strokeDasharray="12 4"
          className="animate-data-stream"
        />

        {/* NOC LAN Switches */}
        <g 
          className="cursor-pointer"
          onMouseEnter={(e) => handleMouseEnter('lan-switch-01', e)}
          onMouseLeave={handleMouseLeave}
        >
          <rect x="250" y="700" width="160" height="35" rx="6" fill="#0F172A" stroke="#2563EB" strokeWidth="2"/>
          <text x="262" y="722" className="font-mono text-[9px] fill-sky-400">SWITCH_LAN_NOC_01</text>
          <circle cx="390" cy="717" r="3" fill="#38BDF8" className="animate-blink"/>
        </g>

        <g 
          className="cursor-pointer"
          onMouseEnter={(e) => handleMouseEnter('lan-switch-02', e)}
          onMouseLeave={handleMouseLeave}
        >
          <rect x="1190" y="700" width="160" height="35" rx="6" fill="#0F172A" stroke="#2563EB" strokeWidth="2"/>
          <text x="1202" y="722" className="font-mono text-[9px] fill-sky-400">SWITCH_LAN_NOC_02</text>
          <circle cx="1330" cy="717" r="3" fill="#10B981" className="animate-blink"/>
        </g>

        {/* NOC to LAN connections */}
        <path d="M 250 715 L 120 715 L 120 820" fill="none" stroke="#38BDF8" strokeWidth="2" strokeDasharray="4 4" className="animate-flow"/>
        <path d="M 290 735 L 290 780 L 260 780 L 260 820" fill="none" stroke="#38BDF8" strokeWidth="2" strokeDasharray="4 4" className="animate-flow"/>
        <path d="M 370 735 L 370 780 L 400 780 L 400 820" fill="none" stroke="#38BDF8" strokeWidth="2" strokeDasharray="4 4" className="animate-flow"/>
        <path d="M 1190 715 L 1180 715 L 1180 820" fill="none" stroke="#38BDF8" strokeWidth="2" strokeDasharray="4 4" className="animate-flow"/>
        <path d="M 1270 735 L 1270 780 L 1320 780 L 1320 820" fill="none" stroke="#38BDF8" strokeWidth="2" strokeDasharray="4 4" className="animate-flow"/>
      </g>

      {/* NOC Workstations */}
      {[
        { id: 'pc-noc-1', x: 80, label: 'PC_OPER_01', color: '#10B981' },
        { id: 'pc-noc-2', x: 220, label: 'PC_OPER_02', color: '#38BDF8' },
        { id: 'pc-noc-3', x: 360, label: 'PC_OPER_03', color: '#10B981' },
        { id: 'pc-noc-4', x: 1140, label: 'PC_OPER_04', color: '#38BDF8' },
        { id: 'pc-noc-5', x: 1280, label: 'PC_OPER_05', color: '#10B981' },
      ].map((pc, i) => (
        <g 
          key={pc.id}
          className="cursor-pointer"
          onMouseEnter={(e) => handleMouseEnter(pc.id, e)}
          onMouseLeave={handleMouseLeave}
        >
          <motion.rect 
            x={pc.x} y="820" width="80" height="50" rx="6" 
            fill="#0B1329" 
            stroke="#38BDF8"
            strokeWidth="1.5"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 + i * 0.1 }}
          />
          <rect x={pc.x + 5} y="825" width="70" height="35" fill="#020617" rx="4"/>
          <text x={pc.x + 8} y="900" className="font-mono text-[9px] fill-slate-400">{pc.label}</text>
          <circle cx={pc.x + 12} cy="832" r="2.5" fill={pc.color} className="animate-blink"/>
        </g>
      ))}
    </svg>
  );
}
