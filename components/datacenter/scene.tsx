"use client";

import { Suspense, useState, useCallback } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, PerspectiveCamera, Environment, Html, ContactShadows } from "@react-three/drei";
import { Vector3 } from "three";

import { ServerRack, Generator, UPS, CRAC, PDU, Chiller, NetworkSwitch, CoreRouter } from "./equipment";
import { CablingSystem, AirFlowSystem } from "./cabling";
import { DataCenterBuilding, StatusLights } from "./building";
import { IncidentType, interactiveNodes, telemetryStates } from "@/lib/tier3-data";

interface DataCenter3DProps {
  activeIncidents: Set<IncidentType>;
  visibleLayers: Record<string, boolean>;
}

function LoadingFallback() {
  return (
    <Html center>
      <div className="flex flex-col items-center gap-3 text-primary">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        <span className="text-sm font-mono">Cargando modelo 3D...</span>
      </div>
    </Html>
  );
}

interface TooltipProps {
  nodeId: string;
  position: Vector3;
  activeIncidents: Set<IncidentType>;
}

function Tooltip({ nodeId, position, activeIncidents }: TooltipProps) {
  const nodeData = interactiveNodes.find(n => n.id === nodeId);
  if (!nodeData) return null;

  let currentDesc = nodeData.desc;
  let currentFail = nodeData.fail;

  const telemetry = telemetryStates[nodeId];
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
    <Html position={[position.x, position.y + 1.5, position.z]} center>
      <div className="bg-card/95 backdrop-blur-md border-2 border-primary/50 rounded-xl shadow-2xl shadow-primary/20 w-72 pointer-events-none animate-in fade-in zoom-in-95 duration-200">
        <div className="bg-secondary/80 px-4 py-2 border-b border-border rounded-t-xl">
          <h4 className="font-mono text-xs text-primary font-semibold">{nodeData.name}</h4>
        </div>
        <div className="p-4 space-y-3 text-sm">
          <div>
            <span className="text-muted-foreground text-xs">Estado Actual:</span>
            <p className="text-foreground leading-relaxed text-xs">{currentDesc}</p>
          </div>
          <div className="pt-2 border-t border-dashed border-border">
            <span className="text-red-300 text-xs">Impacto Crítico:</span>
            <p className="text-red-200/80 leading-relaxed text-xs">{currentFail}</p>
          </div>
        </div>
      </div>
    </Html>
  );
}

function DataCenterScene({ activeIncidents, visibleLayers }: DataCenter3DProps) {
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState<Vector3>(new Vector3());

  const handleNodeHover = useCallback((nodeId: string | null, position?: Vector3) => {
    setHoveredNode(nodeId);
    if (position) {
      setTooltipPosition(position);
    }
  }, []);

  return (
    <>
      <PerspectiveCamera makeDefault position={[12, 10, 12]} fov={50} />
      <OrbitControls
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        minDistance={5}
        maxDistance={30}
        maxPolarAngle={Math.PI / 2.2}
        target={[0, 0, 0]}
      />

      {/* Lighting */}
      <ambientLight intensity={0.3} />
      <directionalLight
        position={[10, 15, 10]}
        intensity={1}
        castShadow
        shadow-mapSize={[2048, 2048]}
      />
      <pointLight position={[-5, 5, -5]} intensity={0.5} color="#2563eb" />
      <pointLight position={[5, 5, 5]} intensity={0.5} color="#06b6d4" />

      {/* Environment */}
      <Environment preset="night" />
      <fog attach="fog" args={["#030712", 15, 40]} />

      {/* Building Structure */}
      <DataCenterBuilding activeIncidents={activeIncidents} />

      {/* Server Racks */}
      <ServerRack
        position={[-2, 1, -1]}
        id="rack-a01"
        label="A01"
        activeIncidents={activeIncidents}
        onHover={handleNodeHover}
        isHovered={hoveredNode === "rack-a01"}
      />
      <ServerRack
        position={[-1, 1, -1]}
        id="rack-a02"
        label="A02"
        activeIncidents={activeIncidents}
        onHover={handleNodeHover}
        isHovered={hoveredNode === "rack-a02"}
      />
      <ServerRack
        position={[1, 1, -1]}
        id="rack-b01"
        label="B01"
        activeIncidents={activeIncidents}
        onHover={handleNodeHover}
        isHovered={hoveredNode === "rack-b01"}
      />
      <ServerRack
        position={[2, 1, -1]}
        id="rack-b02"
        label="B02"
        activeIncidents={activeIncidents}
        onHover={handleNodeHover}
        isHovered={hoveredNode === "rack-b02"}
      />

      {/* Generators */}
      <Generator
        position={[-6, 0.4, -2]}
        id="cat-a"
        label="CAT A"
        isPrimary={true}
        activeIncidents={activeIncidents}
        onHover={handleNodeHover}
        isHovered={hoveredNode === "cat-a"}
      />
      <Generator
        position={[-6, 0.4, 2]}
        id="cat-b"
        label="CAT B"
        isPrimary={false}
        activeIncidents={activeIncidents}
        onHover={handleNodeHover}
        isHovered={hoveredNode === "cat-b"}
      />

      {/* UPS Systems */}
      <UPS
        position={[3, 0.75, -3]}
        id="ups-a"
        isPrimary={true}
        activeIncidents={activeIncidents}
        onHover={handleNodeHover}
        isHovered={hoveredNode === "ups-a"}
      />
      <UPS
        position={[5, 0.75, -3]}
        id="ups-b"
        isPrimary={false}
        activeIncidents={activeIncidents}
        onHover={handleNodeHover}
        isHovered={hoveredNode === "ups-b"}
      />

      {/* CRAC Units */}
      <CRAC
        position={[4, 0.9, 2]}
        id="fan-primary"
        isPrimary={true}
        activeIncidents={activeIncidents}
        onHover={handleNodeHover}
        isHovered={hoveredNode === "fan-primary"}
      />
      <CRAC
        position={[6, 0.9, 2]}
        id="fan-backup"
        isPrimary={false}
        activeIncidents={activeIncidents}
        onHover={handleNodeHover}
        isHovered={hoveredNode === "fan-backup"}
      />

      {/* Chillers */}
      <Chiller
        position={[-5, 0.4, 5]}
        id="chiller-a"
        isPrimary={true}
        activeIncidents={activeIncidents}
        onHover={handleNodeHover}
        isHovered={hoveredNode === "chiller-a"}
      />
      <Chiller
        position={[-3, 0.4, 5]}
        id="chiller-b"
        isPrimary={false}
        activeIncidents={activeIncidents}
        onHover={handleNodeHover}
        isHovered={hoveredNode === "chiller-b"}
      />

      {/* PDUs */}
      <PDU
        position={[-1.5, 0.6, -0.5]}
        id="pdu-a"
        activeIncidents={activeIncidents}
        onHover={handleNodeHover}
        isHovered={hoveredNode === "pdu-a"}
      />
      <PDU
        position={[1.5, 0.6, -0.5]}
        id="pdu-b"
        activeIncidents={activeIncidents}
        onHover={handleNodeHover}
        isHovered={hoveredNode === "pdu-b"}
      />

      {/* Network Equipment */}
      <CoreRouter
        position={[0, 1.5, 2]}
        id="core-router"
        activeIncidents={activeIncidents}
        onHover={handleNodeHover}
        isHovered={hoveredNode === "core-router"}
      />
      <NetworkSwitch
        position={[-2, 1, 0]}
        id="net-switch-a"
        activeIncidents={activeIncidents}
        onHover={handleNodeHover}
        isHovered={hoveredNode === "net-switch-a"}
      />
      <NetworkSwitch
        position={[2, 1, 0]}
        id="net-switch-b"
        activeIncidents={activeIncidents}
        onHover={handleNodeHover}
        isHovered={hoveredNode === "net-switch-b"}
      />

      {/* ISP Entry Points */}
      <mesh
        position={[-6, 1.5, -1]}
        onPointerOver={(e) => {
          e.stopPropagation();
          handleNodeHover("isp-01", new Vector3(-6, 1.5, -1));
        }}
        onPointerOut={() => handleNodeHover(null)}
      >
        <boxGeometry args={[0.3, 0.2, 0.1]} />
        <meshStandardMaterial
          color={activeIncidents.has('fiber') ? "#450a0a" : "#0ea5e9"}
          emissive={activeIncidents.has('fiber') ? "#ef4444" : "#0ea5e9"}
          emissiveIntensity={activeIncidents.has('fiber') ? 0.5 : 0.3}
        />
      </mesh>
      <mesh
        position={[-6, 1.5, 1]}
        onPointerOver={(e) => {
          e.stopPropagation();
          handleNodeHover("isp-02", new Vector3(-6, 1.5, 1));
        }}
        onPointerOut={() => handleNodeHover(null)}
      >
        <boxGeometry args={[0.3, 0.2, 0.1]} />
        <meshStandardMaterial
          color={activeIncidents.has('fiber') ? "#d946ef" : "#0ea5e9"}
          emissive={activeIncidents.has('fiber') ? "#d946ef" : "#0ea5e9"}
          emissiveIntensity={activeIncidents.has('fiber') ? 1 : 0.3}
        />
      </mesh>

      {/* STS Panel */}
      <mesh
        position={[4, 0.5, -3]}
        onPointerOver={(e) => {
          e.stopPropagation();
          handleNodeHover("sts-panel", new Vector3(4, 0.5, -3));
        }}
        onPointerOut={() => handleNodeHover(null)}
      >
        <boxGeometry args={[0.8, 0.6, 0.3]} />
        <meshStandardMaterial
          color={activeIncidents.has('power') ? "#0f172a" : "#0f172a"}
          emissive={activeIncidents.has('power') ? "#f59e0b" : "#22c55e"}
          emissiveIntensity={0.3}
        />
      </mesh>

      {/* Cabling System */}
      <CablingSystem activeIncidents={activeIncidents} visibleLayers={visibleLayers} />

      {/* Air Flow Particles */}
      <AirFlowSystem activeIncidents={activeIncidents} visibleLayers={visibleLayers} />

      {/* Status Lights */}
      <StatusLights activeIncidents={activeIncidents} />

      {/* Contact Shadows */}
      <ContactShadows
        position={[0, 0, 0]}
        opacity={0.5}
        scale={20}
        blur={2}
        far={10}
      />

      {/* Tooltip */}
      {hoveredNode && (
        <Tooltip
          nodeId={hoveredNode}
          position={tooltipPosition}
          activeIncidents={activeIncidents}
        />
      )}
    </>
  );
}

export function DataCenter3DViewer({ activeIncidents, visibleLayers }: DataCenter3DProps) {
  return (
    <div className="w-full h-full">
      <Canvas shadows gl={{ antialias: true, alpha: true }}>
        <Suspense fallback={<LoadingFallback />}>
          <DataCenterScene
            activeIncidents={activeIncidents}
            visibleLayers={visibleLayers}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}
