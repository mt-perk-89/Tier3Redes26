"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { CatmullRomCurve3, Vector3, TubeGeometry, MeshStandardMaterial, Mesh, BufferGeometry, Material } from "three";
import { IncidentType } from "@/lib/tier3-data";

interface PowerCableProps {
  start: [number, number, number];
  end: [number, number, number];
  mid?: [number, number, number];
  color: string;
  isActive: boolean;
  isFailed?: boolean;
  thickness?: number;
}

export function PowerCable({ start, end, mid, color, isActive, isFailed, thickness = 0.03 }: PowerCableProps) {
  const meshRef = useRef<Mesh<BufferGeometry, Material | Material[]>>(null);

  const { geometry, material } = useMemo(() => {
    const points = mid 
      ? [new Vector3(...start), new Vector3(...mid), new Vector3(...end)]
      : [new Vector3(...start), new Vector3(...end)];
    
    const curve = new CatmullRomCurve3(points);
    const geo = new TubeGeometry(curve, 20, thickness, 8, false);
    const mat = new MeshStandardMaterial({
      color: isFailed ? "#450a0a" : color,
      emissive: isActive ? color : "#000000",
      emissiveIntensity: isActive ? 0.5 : 0,
      metalness: 0.6,
      roughness: 0.4,
    });
    return { geometry: geo, material: mat };
  }, [start, end, mid, color, isActive, isFailed, thickness]);

  useFrame((state) => {
    if (meshRef.current && isActive) {
      const mat = meshRef.current.material as MeshStandardMaterial;
      mat.emissiveIntensity = 0.3 + Math.sin(state.clock.elapsedTime * 4) * 0.3;
    }
  });

  return <mesh ref={meshRef} geometry={geometry} material={material} />;
}

interface FiberCableProps {
  start: [number, number, number];
  end: [number, number, number];
  mid?: [number, number, number];
  isActive: boolean;
  isFailed?: boolean;
  isBackup?: boolean;
}

export function FiberCable({ start, end, mid, isActive, isFailed, isBackup }: FiberCableProps) {
  const meshRef = useRef<Mesh<BufferGeometry, Material | Material[]>>(null);
  const color = isBackup ? "#d946ef" : "#0ea5e9";

  const { geometry, material } = useMemo(() => {
    const points = mid 
      ? [new Vector3(...start), new Vector3(...mid), new Vector3(...end)]
      : [new Vector3(...start), new Vector3(...end)];
    
    const curve = new CatmullRomCurve3(points);
    const geo = new TubeGeometry(curve, 30, 0.02, 8, false);
    const mat = new MeshStandardMaterial({
      color: isFailed ? "#334155" : color,
      emissive: isActive && !isFailed ? color : "#000000",
      emissiveIntensity: isActive && !isFailed ? 1 : 0,
      transparent: true,
      opacity: isFailed ? 0.3 : 1,
    });
    return { geometry: geo, material: mat };
  }, [start, end, mid, color, isActive, isFailed]);

  useFrame((state) => {
    if (meshRef.current && isActive && !isFailed) {
      const mat = meshRef.current.material as MeshStandardMaterial;
      mat.emissiveIntensity = 0.5 + Math.sin(state.clock.elapsedTime * 8) * 0.5;
    }
  });

  return <mesh ref={meshRef} geometry={geometry} material={material} />;
}

interface CoolantPipeProps {
  start: [number, number, number];
  end: [number, number, number];
  mid?: [number, number, number];
  isHot: boolean;
  isActive: boolean;
}

export function CoolantPipe({ start, end, mid, isHot, isActive }: CoolantPipeProps) {
  const meshRef = useRef<Mesh<BufferGeometry, Material | Material[]>>(null);
  const color = isHot ? "#f97316" : "#0ea5e9";

  const { geometry, material } = useMemo(() => {
    const points = mid 
      ? [new Vector3(...start), new Vector3(...mid), new Vector3(...end)]
      : [new Vector3(...start), new Vector3(...end)];
    
    const curve = new CatmullRomCurve3(points);
    const geo = new TubeGeometry(curve, 20, 0.04, 8, false);
    const mat = new MeshStandardMaterial({
      color,
      emissive: isActive ? color : "#000000",
      emissiveIntensity: isActive ? 0.3 : 0,
      metalness: 0.8,
      roughness: 0.2,
    });
    return { geometry: geo, material: mat };
  }, [start, end, mid, color, isActive]);

  useFrame((state) => {
    if (meshRef.current && isActive) {
      const mat = meshRef.current.material as MeshStandardMaterial;
      mat.emissiveIntensity = 0.2 + Math.sin(state.clock.elapsedTime * 3) * 0.2;
    }
  });

  return <mesh ref={meshRef} geometry={geometry} material={material} />;
}

interface CablingSystemProps {
  activeIncidents: Set<IncidentType>;
  visibleLayers: Record<string, boolean>;
}

export function CablingSystem({ activeIncidents, visibleLayers }: CablingSystemProps) {
  const hasPowerFail = activeIncidents.has('power');
  const hasFiberFail = activeIncidents.has('fiber');
  const hasThermalFail = activeIncidents.has('thermal');

  return (
    <group>
      {/* Power Bus A - From Generator A to UPS A */}
      {visibleLayers['power-a'] && (
        <group>
          <PowerCable
            start={[-6, 0.4, -3]}
            mid={[-4, 0.4, -2]}
            end={[3, 0.4, -3]}
            color="#ef4444"
            isActive={!hasPowerFail}
            isFailed={hasPowerFail}
            thickness={0.04}
          />
          {/* UPS A to PDU A */}
          <PowerCable
            start={[3, 0.2, -3]}
            mid={[1, 0.2, -1]}
            end={[-1.5, 0.2, 0]}
            color="#ef4444"
            isActive={!hasPowerFail}
            isFailed={hasPowerFail}
          />
        </group>
      )}

      {/* Power Bus B - From Generator B to UPS B */}
      {visibleLayers['power-b'] && (
        <group>
          <PowerCable
            start={[-6, 0.4, 3]}
            mid={[-4, 0.4, 2]}
            end={[5, 0.4, -3]}
            color={hasPowerFail ? "#eab308" : "#22c55e"}
            isActive={true}
            thickness={0.04}
          />
          {/* UPS B to PDU B */}
          <PowerCable
            start={[5, 0.2, -3]}
            mid={[3, 0.2, -1]}
            end={[1.5, 0.2, 0]}
            color="#22c55e"
            isActive={true}
          />
        </group>
      )}

      {/* Data/Fiber Network */}
      {visibleLayers['data'] && (
        <group>
          {/* ISP 1 to Core Router - Main fiber */}
          <FiberCable
            start={[-6, 1.5, -1]}
            mid={[-3, 1.8, 0]}
            end={[0, 1.5, 2]}
            isActive={!hasFiberFail}
            isFailed={hasFiberFail}
          />
          {/* ISP 2 to Core Router - Backup fiber */}
          <FiberCable
            start={[-6, 1.5, 1]}
            mid={[-3, 2, 1.5]}
            end={[0, 1.5, 2]}
            isActive={hasFiberFail}
            isBackup={true}
          />
          {/* Core Router to Switch A */}
          <FiberCable
            start={[0, 1.4, 2]}
            mid={[-1, 1.2, 1]}
            end={[-2, 1, 0]}
            isActive={true}
          />
          {/* Core Router to Switch B */}
          <FiberCable
            start={[0, 1.4, 2]}
            mid={[1, 1.2, 1]}
            end={[2, 1, 0]}
            isActive={true}
          />
          {/* Switch A to Racks */}
          <FiberCable
            start={[-2, 0.9, 0]}
            end={[-2, 0.5, -1]}
            isActive={true}
          />
          {/* Switch B to Racks */}
          <FiberCable
            start={[2, 0.9, 0]}
            end={[2, 0.5, -1]}
            isActive={true}
          />
        </group>
      )}

      {/* HVAC / Coolant System */}
      {visibleLayers['hvac'] && (
        <group>
          {/* Cold water from Chiller to CRAC A */}
          <CoolantPipe
            start={[-5, -0.5, 5]}
            mid={[-3, -0.3, 3]}
            end={[4, -0.3, 2]}
            isHot={false}
            isActive={!hasThermalFail}
          />
          {/* Hot return from CRAC A to Chiller */}
          <CoolantPipe
            start={[4, 0, 2]}
            mid={[-1, 0.2, 4]}
            end={[-5, 0, 5]}
            isHot={hasThermalFail}
            isActive={true}
          />
          {/* Cold water to CRAC B */}
          <CoolantPipe
            start={[-5, -0.5, 5]}
            mid={[-2, -0.3, 4]}
            end={[6, -0.3, 2]}
            isHot={false}
            isActive={hasThermalFail}
          />
        </group>
      )}
    </group>
  );
}

interface AirFlowParticleProps {
  startPos: [number, number, number];
  endPos: [number, number, number];
  isHot: boolean;
  speed: number;
}

function AirFlowParticle({ startPos, endPos, isHot, speed }: AirFlowParticleProps) {
  const meshRef = useRef<Mesh<BufferGeometry, Material | Material[]>>(null);
  const progress = useRef(Math.random());

  useFrame((_, delta) => {
    if (meshRef.current) {
      progress.current += delta * speed;
      if (progress.current > 1) progress.current = 0;

      const t = progress.current;
      meshRef.current.position.x = startPos[0] + (endPos[0] - startPos[0]) * t;
      meshRef.current.position.y = startPos[1] + (endPos[1] - startPos[1]) * t + Math.sin(t * Math.PI) * 0.3;
      meshRef.current.position.z = startPos[2] + (endPos[2] - startPos[2]) * t;
    }
  });

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[0.05, 8, 8]} />
      <meshStandardMaterial
        color={isHot ? "#f97316" : "#06b6d4"}
        emissive={isHot ? "#f97316" : "#06b6d4"}
        emissiveIntensity={1}
        transparent
        opacity={0.6}
      />
    </mesh>
  );
}

interface AirFlowSystemProps {
  activeIncidents: Set<IncidentType>;
  visibleLayers: Record<string, boolean>;
}

export function AirFlowSystem({ activeIncidents, visibleLayers }: AirFlowSystemProps) {
  const hasThermalFail = activeIncidents.has('thermal');

  if (!visibleLayers['hvac']) return null;

  const particles = useMemo(() => {
    const items = [];
    // Cold air flow from CRAC to racks
    for (let i = 0; i < 10; i++) {
      items.push(
        <AirFlowParticle
          key={`cold-${i}`}
          startPos={[hasThermalFail ? 6 : 4, 0.5, 2]}
          endPos={[-1, 1, -1]}
          isHot={false}
          speed={0.3 + Math.random() * 0.2}
        />
      );
    }
    // Hot air return from racks
    for (let i = 0; i < 8; i++) {
      items.push(
        <AirFlowParticle
          key={`hot-${i}`}
          startPos={[0, 1.5, -1]}
          endPos={[hasThermalFail ? 6 : 4, 1.8, 2]}
          isHot={hasThermalFail}
          speed={hasThermalFail ? 0.5 : 0.25}
        />
      );
    }
    return items;
  }, [hasThermalFail]);

  return <group>{particles}</group>;
}
