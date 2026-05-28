"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { Mesh, BufferGeometry, Material, Vector3 } from "three";
import { IncidentType } from "@/lib/tier3-data";

interface ServerRackProps {
  position: [number, number, number];
  id: string;
  label: string;
  activeIncidents: Set<IncidentType>;
  onHover: (id: string | null, position?: Vector3) => void;
  isHovered: boolean;
}

export function ServerRack({ position, id, label, activeIncidents, onHover, isHovered }: ServerRackProps) {
  const meshRef = useRef<Mesh<BufferGeometry, Material | Material[]>>(null);
  const hasThermalFail = activeIncidents.has('thermal');
  const isAffected = hasThermalFail && (id === 'rack-a01' || id === 'rack-a02');

  useFrame((state) => {
    if (meshRef.current && isAffected) {
      meshRef.current.position.x = position[0] + Math.sin(state.clock.elapsedTime * 30) * 0.02;
      meshRef.current.position.z = position[2] + Math.cos(state.clock.elapsedTime * 30) * 0.02;
    }
  });

  const serverUnits = useMemo(() => {
    const units = [];
    for (let i = 0; i < 8; i++) {
      units.push(
        <mesh key={i} position={[0, -0.7 + i * 0.2, 0.26]}>
          <boxGeometry args={[0.4, 0.15, 0.02]} />
          <meshStandardMaterial 
            color={isAffected ? "#ff4444" : "#1a1a2e"} 
            emissive={isAffected ? "#ff2222" : "#00ff88"}
            emissiveIntensity={isAffected ? 0.5 : 0.1}
          />
        </mesh>
      );
      // LED indicators
      units.push(
        <mesh key={`led-${i}`} position={[0.15, -0.7 + i * 0.2, 0.28]}>
          <sphereGeometry args={[0.015, 8, 8]} />
          <meshStandardMaterial 
            color={isAffected ? "#ff0000" : "#00ff00"} 
            emissive={isAffected ? "#ff0000" : "#00ff00"}
            emissiveIntensity={1}
          />
        </mesh>
      );
    }
    return units;
  }, [isAffected]);

  return (
    <group 
      position={position}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover(id, new Vector3(...position));
      }}
      onPointerOut={() => onHover(null)}
    >
      {/* Main rack frame */}
      <mesh ref={meshRef} castShadow receiveShadow>
        <boxGeometry args={[0.5, 2, 0.6]} />
        <meshStandardMaterial 
          color={isHovered ? "#2563eb" : "#0f172a"}
          metalness={0.8}
          roughness={0.3}
        />
      </mesh>
      
      {/* Front panel */}
      <mesh position={[0, 0, 0.25]}>
        <boxGeometry args={[0.45, 1.9, 0.05]} />
        <meshStandardMaterial 
          color="#1e293b"
          metalness={0.6}
          roughness={0.4}
        />
      </mesh>

      {/* Server units */}
      {serverUnits}

      {/* Ventilation grills */}
      <mesh position={[0, 0.85, 0.28]}>
        <boxGeometry args={[0.4, 0.1, 0.01]} />
        <meshStandardMaterial color="#0a0a0a" />
      </mesh>
      <mesh position={[0, -0.85, 0.28]}>
        <boxGeometry args={[0.4, 0.1, 0.01]} />
        <meshStandardMaterial color="#0a0a0a" />
      </mesh>
    </group>
  );
}

interface GeneratorProps {
  position: [number, number, number];
  id: string;
  label: string;
  isPrimary: boolean;
  activeIncidents: Set<IncidentType>;
  onHover: (id: string | null, position?: Vector3) => void;
  isHovered: boolean;
}

export function Generator({ position, id, isPrimary, activeIncidents, onHover, isHovered }: GeneratorProps) {
  const meshRef = useRef<Mesh<BufferGeometry, Material | Material[]>>(null);
  const hasPowerFail = activeIncidents.has('power');
  const isActive = hasPowerFail ? !isPrimary : isPrimary;
  const isFailed = hasPowerFail && isPrimary;

  useFrame((state) => {
    if (meshRef.current && isActive) {
      meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 10) * 0.01;
    }
    if (meshRef.current && isFailed) {
      meshRef.current.position.x = position[0] + Math.sin(state.clock.elapsedTime * 40) * 0.02;
    }
  });

  return (
    <group 
      position={position}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover(id, new Vector3(...position));
      }}
      onPointerOut={() => onHover(null)}
    >
      {/* Main body */}
      <mesh ref={meshRef} castShadow>
        <boxGeometry args={[1.2, 0.8, 0.7]} />
        <meshStandardMaterial 
          color={isFailed ? "#450a0a" : isActive ? "#b45309" : "#374151"}
          metalness={0.7}
          roughness={0.4}
        />
      </mesh>

      {/* Engine block */}
      <mesh position={[0.3, 0.1, 0]}>
        <boxGeometry args={[0.4, 0.5, 0.5]} />
        <meshStandardMaterial 
          color="#1f2937"
          metalness={0.8}
          roughness={0.3}
        />
      </mesh>

      {/* Exhaust */}
      <mesh position={[-0.45, 0.35, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.08, 0.1, 0.3]} />
        <meshStandardMaterial color="#1a1a1a" metalness={0.9} roughness={0.2} />
      </mesh>

      {/* Control panel */}
      <mesh position={[0, 0.2, 0.36]}>
        <boxGeometry args={[0.3, 0.2, 0.02]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>

      {/* Status light */}
      <mesh position={[0.4, 0.35, 0.36]}>
        <sphereGeometry args={[0.03, 16, 16]} />
        <meshStandardMaterial 
          color={isFailed ? "#ef4444" : isActive ? "#22c55e" : "#6b7280"}
          emissive={isFailed ? "#ef4444" : isActive ? "#22c55e" : "#6b7280"}
          emissiveIntensity={isActive || isFailed ? 2 : 0.3}
        />
      </mesh>

      {/* Label */}
      <mesh position={[0, 0.45, 0.36]}>
        <planeGeometry args={[0.4, 0.08]} />
        <meshBasicMaterial color={isPrimary ? "#eab308" : "#6b7280"} />
      </mesh>
    </group>
  );
}

interface UPSProps {
  position: [number, number, number];
  id: string;
  isPrimary: boolean;
  activeIncidents: Set<IncidentType>;
  onHover: (id: string | null, position?: Vector3) => void;
  isHovered: boolean;
}

export function UPS({ position, id, isPrimary, activeIncidents, onHover, isHovered }: UPSProps) {
  const meshRef = useRef<Mesh<BufferGeometry, Material | Material[]>>(null);
  const hasUpsFail = activeIncidents.has('ups');
  const isFailed = hasUpsFail && !isPrimary;

  useFrame((state) => {
    if (meshRef.current && isFailed) {
      meshRef.current.position.x = position[0] + Math.sin(state.clock.elapsedTime * 40) * 0.015;
    }
  });

  const batteryIndicators = useMemo(() => {
    const indicators = [];
    for (let i = 0; i < 4; i++) {
      indicators.push(
        <mesh key={i} position={[-0.15 + i * 0.1, 0.1, 0.26]}>
          <boxGeometry args={[0.06, 0.15, 0.01]} />
          <meshStandardMaterial 
            color={isFailed && i > 1 ? "#ef4444" : "#22c55e"}
            emissive={isFailed && i > 1 ? "#ef4444" : "#22c55e"}
            emissiveIntensity={0.5}
          />
        </mesh>
      );
    }
    return indicators;
  }, [isFailed]);

  return (
    <group 
      position={position}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover(id, new Vector3(...position));
      }}
      onPointerOut={() => onHover(null)}
    >
      {/* Main cabinet */}
      <mesh ref={meshRef} castShadow>
        <boxGeometry args={[0.6, 1.5, 0.5]} />
        <meshStandardMaterial 
          color={isFailed ? "#450a0a" : isHovered ? "#1e40af" : "#0f172a"}
          metalness={0.7}
          roughness={0.3}
        />
      </mesh>

      {/* Display panel */}
      <mesh position={[0, 0.4, 0.26]}>
        <boxGeometry args={[0.4, 0.2, 0.02]} />
        <meshStandardMaterial 
          color="#000000"
          emissive={isFailed ? "#ef4444" : "#0ea5e9"}
          emissiveIntensity={0.3}
        />
      </mesh>

      {/* Battery indicators */}
      {batteryIndicators}

      {/* Status LED */}
      <mesh position={[0.2, 0.6, 0.26]}>
        <sphereGeometry args={[0.02, 16, 16]} />
        <meshStandardMaterial 
          color={isFailed ? "#ef4444" : "#22c55e"}
          emissive={isFailed ? "#ef4444" : "#22c55e"}
          emissiveIntensity={2}
        />
      </mesh>

      {/* Ventilation slots */}
      {[-0.15, 0, 0.15].map((x, i) => (
        <mesh key={i} position={[x, -0.5, 0.26]}>
          <boxGeometry args={[0.08, 0.3, 0.01]} />
          <meshStandardMaterial color="#1a1a1a" />
        </mesh>
      ))}
    </group>
  );
}

interface CRACProps {
  position: [number, number, number];
  id: string;
  isPrimary: boolean;
  activeIncidents: Set<IncidentType>;
  onHover: (id: string | null, position?: Vector3) => void;
  isHovered: boolean;
}

export function CRAC({ position, id, isPrimary, activeIncidents, onHover, isHovered }: CRACProps) {
  const fanRef = useRef<Mesh<BufferGeometry, Material | Material[]>>(null);
  const hasThermalFail = activeIncidents.has('thermal');
  const isActive = hasThermalFail ? !isPrimary : isPrimary;
  const isFailed = hasThermalFail && isPrimary;

  useFrame((state) => {
    if (fanRef.current) {
      if (isActive) {
        fanRef.current.rotation.z += hasThermalFail ? 0.5 : 0.15;
      } else if (!isFailed) {
        fanRef.current.rotation.z += 0.02;
      }
    }
  });

  return (
    <group 
      position={position}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover(id, new Vector3(...position));
      }}
      onPointerOut={() => onHover(null)}
    >
      {/* Main unit */}
      <mesh castShadow>
        <boxGeometry args={[1, 1.8, 0.8]} />
        <meshStandardMaterial 
          color={isFailed ? "#450a0a" : isHovered ? "#0891b2" : "#164e63"}
          metalness={0.6}
          roughness={0.4}
        />
      </mesh>

      {/* Fan housing */}
      <mesh position={[0, 0.5, 0.41]}>
        <cylinderGeometry args={[0.35, 0.35, 0.1, 32]} />
        <meshStandardMaterial 
          color="#0f172a"
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>

      {/* Fan blades */}
      <mesh ref={fanRef} position={[0, 0.5, 0.47]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.25, 0.02, 8, 4]} />
        <meshStandardMaterial 
          color={isFailed ? "#6b7280" : "#94a3b8"}
          emissive={isActive ? "#06b6d4" : "#000000"}
          emissiveIntensity={isActive ? 0.5 : 0}
        />
      </mesh>
      {/* Fan center hub */}
      <mesh position={[0, 0.5, 0.47]}>
        <cylinderGeometry args={[0.05, 0.05, 0.05, 16]} />
        <meshStandardMaterial 
          color={isFailed ? "#ef4444" : isActive ? "#22c55e" : "#6b7280"}
          emissive={isFailed ? "#ef4444" : isActive ? "#22c55e" : "#000000"}
          emissiveIntensity={1}
        />
      </mesh>

      {/* Control panel */}
      <mesh position={[0, -0.4, 0.41]}>
        <boxGeometry args={[0.6, 0.4, 0.02]} />
        <meshStandardMaterial color="#0a0a0a" />
      </mesh>

      {/* Temperature display */}
      <mesh position={[0, -0.35, 0.43]}>
        <planeGeometry args={[0.3, 0.1]} />
        <meshBasicMaterial 
          color={isFailed ? "#ef4444" : hasThermalFail ? "#f97316" : "#22c55e"}
        />
      </mesh>

      {/* Pipe connections */}
      <mesh position={[0.4, -0.6, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.08, 0.08, 0.3]} />
        <meshStandardMaterial color="#0ea5e9" metalness={0.8} />
      </mesh>
      <mesh position={[-0.4, -0.6, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.08, 0.08, 0.3]} />
        <meshStandardMaterial color="#f97316" metalness={0.8} />
      </mesh>
    </group>
  );
}

interface PDUProps {
  position: [number, number, number];
  id: string;
  activeIncidents: Set<IncidentType>;
  onHover: (id: string | null, position?: Vector3) => void;
  isHovered: boolean;
}

export function PDU({ position, id, activeIncidents, onHover, isHovered }: PDUProps) {
  const hasPowerFail = activeIncidents.has('power');
  
  const outlets = useMemo(() => {
    const items = [];
    for (let i = 0; i < 6; i++) {
      items.push(
        <mesh key={i} position={[0, -0.35 + i * 0.15, 0.06]}>
          <boxGeometry args={[0.08, 0.06, 0.02]} />
          <meshStandardMaterial 
            color="#1a1a1a"
            emissive={hasPowerFail && i < 3 ? "#ef4444" : "#22c55e"}
            emissiveIntensity={0.3}
          />
        </mesh>
      );
    }
    return items;
  }, [hasPowerFail]);

  return (
    <group 
      position={position}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover(id, new Vector3(...position));
      }}
      onPointerOut={() => onHover(null)}
    >
      <mesh>
        <boxGeometry args={[0.15, 1.2, 0.1]} />
        <meshStandardMaterial 
          color={isHovered ? "#1e40af" : "#1e293b"}
          metalness={0.6}
          roughness={0.4}
        />
      </mesh>
      {outlets}
    </group>
  );
}

interface ChillerProps {
  position: [number, number, number];
  id: string;
  isPrimary: boolean;
  activeIncidents: Set<IncidentType>;
  onHover: (id: string | null, position?: Vector3) => void;
  isHovered: boolean;
}

export function Chiller({ position, id, isPrimary, activeIncidents, onHover, isHovered }: ChillerProps) {
  const compressorRef = useRef<Mesh<BufferGeometry, Material | Material[]>>(null);
  const hasThermalFail = activeIncidents.has('thermal');
  const isActive = hasThermalFail ? true : isPrimary;

  useFrame((state) => {
    if (compressorRef.current && isActive) {
      compressorRef.current.position.y = position[1] + 0.2 + Math.sin(state.clock.elapsedTime * 8) * 0.01;
    }
  });

  return (
    <group 
      position={position}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover(id, new Vector3(...position));
      }}
      onPointerOut={() => onHover(null)}
    >
      {/* Main housing */}
      <mesh castShadow>
        <boxGeometry args={[1.5, 0.8, 1]} />
        <meshStandardMaterial 
          color={isHovered ? "#0891b2" : "#0f4c5c"}
          metalness={0.7}
          roughness={0.3}
        />
      </mesh>

      {/* Compressor unit */}
      <mesh ref={compressorRef} position={[0.3, 0.2, 0]}>
        <cylinderGeometry args={[0.2, 0.2, 0.4]} />
        <meshStandardMaterial 
          color="#1e293b"
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>

      {/* Pipe inlet */}
      <mesh position={[-0.6, 0, 0.4]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 0.3]} />
        <meshStandardMaterial color="#0ea5e9" metalness={0.9} />
      </mesh>

      {/* Pipe outlet */}
      <mesh position={[0.6, 0, 0.4]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 0.3]} />
        <meshStandardMaterial color="#f97316" metalness={0.9} />
      </mesh>

      {/* Status indicators */}
      <mesh position={[0, 0.45, 0]}>
        <sphereGeometry args={[0.04, 16, 16]} />
        <meshStandardMaterial 
          color={isActive ? "#22c55e" : "#6b7280"}
          emissive={isActive ? "#22c55e" : "#000000"}
          emissiveIntensity={isActive ? 2 : 0}
        />
      </mesh>
    </group>
  );
}

interface NetworkSwitchProps {
  position: [number, number, number];
  id: string;
  activeIncidents: Set<IncidentType>;
  onHover: (id: string | null, position?: Vector3) => void;
  isHovered: boolean;
}

export function NetworkSwitch({ position, id, activeIncidents, onHover, isHovered }: NetworkSwitchProps) {
  const hasFiberFail = activeIncidents.has('fiber');
  
  const ports = useMemo(() => {
    const items = [];
    for (let i = 0; i < 8; i++) {
      items.push(
        <mesh key={i} position={[-0.28 + i * 0.08, 0, 0.06]}>
          <boxGeometry args={[0.05, 0.03, 0.02]} />
          <meshStandardMaterial 
            color="#0a0a0a"
            emissive={hasFiberFail && i === 0 ? "#ef4444" : "#22c55e"}
            emissiveIntensity={0.8}
          />
        </mesh>
      );
    }
    return items;
  }, [hasFiberFail]);

  return (
    <group 
      position={position}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover(id, new Vector3(...position));
      }}
      onPointerOut={() => onHover(null)}
    >
      <mesh castShadow>
        <boxGeometry args={[0.8, 0.08, 0.1]} />
        <meshStandardMaterial 
          color={isHovered ? "#1e40af" : "#0f172a"}
          metalness={0.7}
          roughness={0.3}
        />
      </mesh>
      {ports}
    </group>
  );
}

interface CoreRouterProps {
  position: [number, number, number];
  id: string;
  activeIncidents: Set<IncidentType>;
  onHover: (id: string | null, position?: Vector3) => void;
  isHovered: boolean;
}

export function CoreRouter({ position, id, activeIncidents, onHover, isHovered }: CoreRouterProps) {
  const hasFiberFail = activeIncidents.has('fiber');

  return (
    <group 
      position={position}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover(id, new Vector3(...position));
      }}
      onPointerOut={() => onHover(null)}
    >
      <mesh castShadow>
        <boxGeometry args={[1, 0.3, 0.5]} />
        <meshStandardMaterial 
          color={isHovered ? "#1e40af" : "#0f172a"}
          metalness={0.8}
          roughness={0.2}
          emissive="#0ea5e9"
          emissiveIntensity={0.1}
        />
      </mesh>

      {/* WAN Ports */}
      <mesh position={[-0.3, 0, 0.26]}>
        <boxGeometry args={[0.15, 0.1, 0.02]} />
        <meshStandardMaterial 
          color={hasFiberFail ? "#450a0a" : "#0a0a0a"}
          emissive={hasFiberFail ? "#ef4444" : "#0ea5e9"}
          emissiveIntensity={0.8}
        />
      </mesh>
      <mesh position={[0.3, 0, 0.26]}>
        <boxGeometry args={[0.15, 0.1, 0.02]} />
        <meshStandardMaterial 
          color="#0a0a0a"
          emissive={hasFiberFail ? "#d946ef" : "#0ea5e9"}
          emissiveIntensity={hasFiberFail ? 1.5 : 0.5}
        />
      </mesh>

      {/* Status LEDs */}
      {[-0.4, -0.2, 0, 0.2, 0.4].map((x, i) => (
        <mesh key={i} position={[x, 0.1, 0.26]}>
          <sphereGeometry args={[0.015, 8, 8]} />
          <meshStandardMaterial 
            color={hasFiberFail && i === 0 ? "#ef4444" : "#22c55e"}
            emissive={hasFiberFail && i === 0 ? "#ef4444" : "#22c55e"}
            emissiveIntensity={2}
          />
        </mesh>
      ))}
    </group>
  );
}
