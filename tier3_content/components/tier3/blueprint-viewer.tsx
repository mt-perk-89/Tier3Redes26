"use client";

import { useState, useCallback, useRef } from "react";
import { motion } from "framer-motion";
import { TransformWrapper, TransformComponent, useControls } from "react-zoom-pan-pinch";
import { ZoomIn, ZoomOut, RotateCcw, Maximize2, Info } from "lucide-react";
import { cn } from "@/lib/utils";
import { BlueprintSVG, TelemetryPopup } from "./blueprint-svg";
import { IncidentType } from "@/lib/tier3-data";

interface BlueprintViewerProps {
  activeIncidents: Set<IncidentType>;
  visibleLayers: Record<string, boolean>;
}

function ZoomControls() {
  const { zoomIn, zoomOut, resetTransform } = useControls();
  
  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.3 }}
      className="absolute top-4 right-4 flex flex-col gap-2 z-10"
    >
      <button
        onClick={() => zoomIn()}
        className="w-10 h-10 bg-card/90 backdrop-blur-sm border border-border rounded-xl flex items-center justify-center text-foreground hover:bg-primary/20 hover:border-primary/50 transition-all duration-200 shadow-lg"
        title="Acercar"
      >
        <ZoomIn className="w-5 h-5" />
      </button>
      <button
        onClick={() => zoomOut()}
        className="w-10 h-10 bg-card/90 backdrop-blur-sm border border-border rounded-xl flex items-center justify-center text-foreground hover:bg-primary/20 hover:border-primary/50 transition-all duration-200 shadow-lg"
        title="Alejar"
      >
        <ZoomOut className="w-5 h-5" />
      </button>
      <button
        onClick={() => resetTransform()}
        className="w-10 h-10 bg-card/90 backdrop-blur-sm border border-border rounded-xl flex items-center justify-center text-foreground hover:bg-primary/20 hover:border-primary/50 transition-all duration-200 shadow-lg"
        title="Restablecer vista"
      >
        <RotateCcw className="w-5 h-5" />
      </button>
    </motion.div>
  );
}

export function BlueprintViewer({ activeIncidents, visibleLayers }: BlueprintViewerProps) {
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleNodeHover = useCallback((nodeId: string | null, e?: React.MouseEvent) => {
    setHoveredNode(nodeId);
    if (e) {
      setMousePosition({ x: e.clientX, y: e.clientY });
    }
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement && containerRef.current) {
      containerRef.current.requestFullscreen();
      setIsFullscreen(true);
    } else if (document.fullscreenElement) {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  }, []);

  return (
    <div 
      ref={containerRef}
      className={cn(
        "relative flex-1 bg-card/30 rounded-2xl border-2 border-border overflow-hidden",
        isFullscreen && "rounded-none"
      )}
    >
      {/* Header Info */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="absolute top-4 left-4 z-10 flex items-center gap-2"
      >
        <div className="bg-card/90 backdrop-blur-sm border border-border rounded-xl px-4 py-2 flex items-center gap-2">
          <Info className="w-4 h-4 text-primary" />
          <span className="text-xs text-muted-foreground">
            Usa scroll para zoom • Arrastra para mover
          </span>
        </div>
      </motion.div>

      {/* Fullscreen Toggle */}
      <motion.button
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.4 }}
        onClick={toggleFullscreen}
        className="absolute bottom-4 right-4 z-10 w-10 h-10 bg-card/90 backdrop-blur-sm border border-border rounded-xl flex items-center justify-center text-foreground hover:bg-primary/20 hover:border-primary/50 transition-all duration-200 shadow-lg"
        title={isFullscreen ? "Salir de pantalla completa" : "Pantalla completa"}
      >
        <Maximize2 className="w-5 h-5" />
      </motion.button>

      <TransformWrapper
        initialScale={0.9}
        minScale={0.3}
        maxScale={3}
        centerOnInit
        wheel={{ step: 0.1 }}
        doubleClick={{ mode: "reset" }}
      >
        <ZoomControls />
        <TransformComponent
          wrapperStyle={{ width: "100%", height: "100%" }}
          contentStyle={{ width: "100%", height: "100%" }}
        >
          <div className="w-full h-full flex items-center justify-center p-8">
            <BlueprintSVG
              activeIncidents={activeIncidents}
              visibleLayers={visibleLayers}
              onNodeHover={handleNodeHover}
            />
          </div>
        </TransformComponent>
      </TransformWrapper>

      {/* Telemetry Popup */}
      <TelemetryPopup
        activeNode={hoveredNode}
        position={mousePosition}
        activeIncidents={activeIncidents}
      />
    </div>
  );
}
