"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import { Group } from "three";
import { IncidentType } from "@/lib/tier3-data";

interface RoomProps {
  position: [number, number, number];
  size: [number, number, number];
  color: string;
  label: string;
  labelPosition?: [number, number, number];
}

export function Room({ position, size, color, label, labelPosition }: RoomProps) {
  const [width, height, depth] = size;
  const wallThickness = 0.05;
  const wallOpacity = 0.15;

  return (
    <group position={position}>
      {/* Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[width, depth]} />
        <meshStandardMaterial color="#0a0a0f" metalness={0.3} roughness={0.8} />
      </mesh>

      {/* Floor grid pattern */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <planeGeometry args={[width, depth]} />
        <meshStandardMaterial 
          color="#1e293b" 
          transparent 
          opacity={0.3}
          wireframe
        />
      </mesh>

      {/* Walls */}
      {/* Back wall */}
      <mesh position={[0, height / 2, -depth / 2]}>
        <boxGeometry args={[width, height, wallThickness]} />
        <meshStandardMaterial color={color} transparent opacity={wallOpacity} />
      </mesh>
      
      {/* Left wall */}
      <mesh position={[-width / 2, height / 2, 0]}>
        <boxGeometry args={[wallThickness, height, depth]} />
        <meshStandardMaterial color={color} transparent opacity={wallOpacity} />
      </mesh>
      
      {/* Right wall */}
      <mesh position={[width / 2, height / 2, 0]}>
        <boxGeometry args={[wallThickness, height, depth]} />
        <meshStandardMaterial color={color} transparent opacity={wallOpacity} />
      </mesh>

      {/* Ceiling frame */}
      <mesh position={[0, height, 0]}>
        <boxGeometry args={[width, wallThickness, depth]} />
        <meshStandardMaterial color={color} transparent opacity={0.1} />
      </mesh>

      {/* Room label */}
      <Text
        position={labelPosition || [0, height + 0.3, 0]}
        fontSize={0.3}
        color="#64748b"
        anchorX="center"
        anchorY="middle"
      >
        {label}
      </Text>
    </group>
  );
}

interface RaisedFloorProps {
  position: [number, number, number];
  size: [number, number];
}

export function RaisedFloor({ position, size }: RaisedFloorProps) {
  const tiles = [];
  const tileSize = 0.6;
  const tilesX = Math.floor(size[0] / tileSize);
  const tilesZ = Math.floor(size[1] / tileSize);

  for (let x = 0; x < tilesX; x++) {
    for (let z = 0; z < tilesZ; z++) {
      const isVent = (x + z) % 5 === 0;
      tiles.push(
        <mesh
          key={`${x}-${z}`}
          position={[
            position[0] - size[0] / 2 + x * tileSize + tileSize / 2,
            position[1],
            position[2] - size[1] / 2 + z * tileSize + tileSize / 2,
          ]}
          receiveShadow
        >
          <boxGeometry args={[tileSize - 0.02, 0.02, tileSize - 0.02]} />
          <meshStandardMaterial
            color={isVent ? "#1e3a5f" : "#0f172a"}
            metalness={0.5}
            roughness={0.6}
          />
        </mesh>
      );
    }
  }

  return <group>{tiles}</group>;
}

interface DataCenterBuildingProps {
  activeIncidents: Set<IncidentType>;
}

export function DataCenterBuilding({ activeIncidents }: DataCenterBuildingProps) {
  const hasThermalFail = activeIncidents.has('thermal');
  const hasPowerFail = activeIncidents.has('power');

  return (
    <group>
      {/* Main Data Hall */}
      <Room
        position={[0, 0, 0]}
        size={[8, 3, 6]}
        color="#2563eb"
        label="DATA HALL - CORE CRÍTICO"
      />

      {/* Power Room */}
      <Room
        position={[-7, 0, 0]}
        size={[4, 2.5, 6]}
        color={hasPowerFail ? "#ef4444" : "#22c55e"}
        label="SALA ELÉCTRICA"
      />

      {/* Cooling Room */}
      <Room
        position={[6, 0, 3]}
        size={[4, 2.5, 4]}
        color={hasThermalFail ? "#f97316" : "#06b6d4"}
        label="CLIMATIZACIÓN"
      />

      {/* NOC Room */}
      <Room
        position={[0, 0, 6]}
        size={[8, 2, 3]}
        color="#8b5cf6"
        label="NOC - CENTRO DE MONITOREO"
      />

      {/* Raised Floor in Data Hall */}
      <RaisedFloor position={[0, 0.02, 0]} size={[7.5, 5.5]} />

      {/* Cable trays above */}
      <mesh position={[0, 2.5, 0]}>
        <boxGeometry args={[7, 0.05, 0.3]} />
        <meshStandardMaterial color="#1e293b" metalness={0.7} />
      </mesh>
      <mesh position={[0, 2.5, -2]}>
        <boxGeometry args={[7, 0.05, 0.3]} />
        <meshStandardMaterial color="#1e293b" metalness={0.7} />
      </mesh>
    </group>
  );
}

interface AlertIndicatorProps {
  position: [number, number, number];
  type: IncidentType;
  isActive: boolean;
}

export function AlertIndicator({ position, type, isActive }: AlertIndicatorProps) {
  const meshRef = useRef<Group>(null);

  useFrame((state) => {
    if (meshRef.current && isActive) {
      meshRef.current.rotation.y = state.clock.elapsedTime * 2;
      meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 4) * 0.1;
    }
  });

  if (!isActive) return null;

  const colors: Record<IncidentType, string> = {
    power: "#ef4444",
    fiber: "#d946ef",
    thermal: "#f97316",
    ups: "#eab308",
  };

  return (
    <group ref={meshRef} position={position}>
      <mesh>
        <octahedronGeometry args={[0.15]} />
        <meshStandardMaterial
          color={colors[type]}
          emissive={colors[type]}
          emissiveIntensity={2}
          transparent
          opacity={0.8}
        />
      </mesh>
      {/* Glow effect */}
      <mesh>
        <sphereGeometry args={[0.25, 16, 16]} />
        <meshStandardMaterial
          color={colors[type]}
          transparent
          opacity={0.2}
          emissive={colors[type]}
          emissiveIntensity={1}
        />
      </mesh>
    </group>
  );
}

interface StatusLightsProps {
  activeIncidents: Set<IncidentType>;
}

export function StatusLights({ activeIncidents }: StatusLightsProps) {
  return (
    <group>
      {/* Power alert */}
      <AlertIndicator
        position={[-6, 2, -3]}
        type="power"
        isActive={activeIncidents.has('power')}
      />
      
      {/* Fiber alert */}
      <AlertIndicator
        position={[-6, 2, 0]}
        type="fiber"
        isActive={activeIncidents.has('fiber')}
      />
      
      {/* Thermal alert */}
      <AlertIndicator
        position={[5, 2, 2]}
        type="thermal"
        isActive={activeIncidents.has('thermal')}
      />
      
      {/* UPS alert */}
      <AlertIndicator
        position={[5, 2, -3]}
        type="ups"
        isActive={activeIncidents.has('ups')}
      />
    </group>
  );
}
