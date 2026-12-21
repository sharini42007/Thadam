import React, { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html, OrbitControls, Stars } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import {
  Activity,
  Droplets,
  Layers,
  MapPin,
  Mountain,
  RotateCcw,
  Waves,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface GlacierScene3DProps {
  compact?: boolean;
  showControls?: boolean;
  lakeRiskLabel?: string;
  lakeName?: string;
  className?: string;
}

interface LayerState {
  glacier: boolean;
  lake: boolean;
  markers: boolean;
  drainage: boolean;
  riskZone: boolean;
  labels: boolean;
}

function ridgeHeight(x: number, z: number): number {
  // Dramatic Himalayan cirque surrounding a central glacial valley & proglacial lake
  const distFromLake = Math.hypot(x - 0.1, z - 0.8);
  const lakeBasin = Math.exp(-(distFromLake * distFromLake) / 2.2) * 1.45;

  // Back ridge wall (north peaks)
  const northRidge = Math.exp(-Math.pow(z + 3.6, 2) / 3.2) * (3.1 + 0.9 * Math.cos(x * 0.75));
  const peakA = Math.exp(-((x + 3.2) ** 2 + (z + 2.8) ** 2) / 3.2) * 3.4;
  const peakB = Math.exp(-((x - 3.0) ** 2 + (z + 2.9) ** 2) / 3.0) * 3.1;
  const peakC = Math.exp(-((x + 0.2) ** 2 + (z + 4.3) ** 2) / 2.5) * 3.8;

  // Side valley walls
  const westWall = Math.exp(-Math.pow(x + 4.5, 2) / 3.8) * (2.3 + 0.5 * Math.sin(z * 0.9));
  const eastWall = Math.exp(-Math.pow(x - 4.5, 2) / 3.8) * (2.1 + 0.5 * Math.cos(z * 0.85));

  // Fine terrain crags
  const crag =
    0.26 * Math.sin(x * 1.9 + z * 1.3) * Math.cos(x * 1.1 - z * 2.1) +
    0.14 * Math.sin(x * 4.1) * Math.sin(z * 3.7);

  // Downstream valley channel toward +Z
  const channel = Math.exp(-Math.pow(x - 0.25 * Math.sin(z * 0.55), 2) / 1.3) * (z > 1.2 ? 0.85 : 0.0);

  return Math.max(-0.55, northRidge + peakA + peakB + peakC + westWall + eastWall + crag - lakeBasin - channel - 0.4);
}

const MountainTerrain: React.FC = () => {
  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(14, 14, 96, 96);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);

    const lowRock = new THREE.Color('#132c40');
    const midSlate = new THREE.Color('#2d4a5e');
    const moraine = new THREE.Color('#5a6b7a');
    const iceTint = new THREE.Color('#bae6fd');
    const snow = new THREE.Color('#f1f5f9');
    const tmp = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const y = ridgeHeight(x, z);
      pos.setY(i, y);

      if (y < 0.05) {
        tmp.copy(lowRock);
      } else if (y < 0.7) {
        tmp.lerpColors(lowRock, midSlate, y / 0.7);
      } else if (y < 1.55) {
        tmp.lerpColors(midSlate, moraine, (y - 0.7) / 0.85);
      } else if (y < 2.25) {
        tmp.lerpColors(moraine, iceTint, (y - 1.55) / 0.7);
      } else {
        tmp.lerpColors(iceTint, snow, Math.min(1, (y - 2.25) / 1.1));
      }

      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    return geo;
  }, []);

  return (
    <mesh geometry={geometry} receiveShadow castShadow>
      <meshStandardMaterial vertexColors roughness={0.86} metalness={0.06} flatShading />
    </mesh>
  );
};

const GlacierTongue: React.FC = () => {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(3.2, 4.6, 36, 48);
    g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const worldX = x;
      const worldZ = z - 2.05;
      const taper = 1 - Math.pow(Math.max(0, (z + 2.3) / 4.6), 1.7) * 0.48;
      const scaledX = x * taper;
      const base = ridgeHeight(scaledX, worldZ);
      const ridgeProfile = Math.cos((x / 1.7) * Math.PI * 0.5);
      const thickness = Math.max(0, ridgeProfile) * (0.28 + 0.1 * Math.sin(z * 3.1 + x * 2.2));
      pos.setX(i, scaledX);
      pos.setY(i, base + thickness + 0.04);
      pos.setZ(i, worldZ);
    }
    g.computeVertexNormals();
    return g;
  }, []);

  return (
    <mesh geometry={geo} castShadow receiveShadow>
      <meshPhysicalMaterial
        color="#a5e8ff"
        roughness={0.28}
        metalness={0.05}
        transmission={0.22}
        thickness={0.8}
        transparent
        opacity={0.92}
      />
    </mesh>
  );
};

const GlacialLakeSurface: React.FC = () => {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const t = clock.getElapsedTime();
    meshRef.current.position.y = -0.14 + Math.sin(t * 1.4) * 0.015;
  });

  return (
    <group>
      <mesh ref={meshRef} rotation={[-Math.PI / 2, 0, 0]} position={[0.1, -0.14, 0.85]}>
        <circleGeometry args={[1.65, 48]} />
        <meshPhysicalMaterial
          color="#0284c7"
          emissive="#075985"
          emissiveIntensity={0.28}
          roughness={0.14}
          metalness={0.18}
          transparent
          opacity={0.9}
        />
      </mesh>
      {/* Subtle shoreline shimmer ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.1, -0.125, 0.85]}>
        <ringGeometry args={[1.48, 1.62, 48]} />
        <meshBasicMaterial color="#67E8F9" transparent opacity={0.35} />
      </mesh>
    </group>
  );
};

const DrainageFlow: React.FC = () => {
  const particlesRef = useRef<THREE.InstancedMesh>(null);
  const count = 24;

  const curve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.1, -0.06, 2.1),
        new THREE.Vector3(0.32, -0.18, 3.2),
        new THREE.Vector3(-0.08, -0.26, 4.4),
        new THREE.Vector3(0.18, -0.32, 5.7),
        new THREE.Vector3(0.35, -0.36, 6.7),
      ]),
    []
  );

  const tubeGeo = useMemo(() => new THREE.TubeGeometry(curve, 40, 0.16, 10, false), [curve]);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame(({ clock }) => {
    if (!particlesRef.current) return;
    const t = clock.getElapsedTime();
    for (let i = 0; i < count; i++) {
      const u = (i / count + t * 0.16) % 1;
      const pt = curve.getPointAt(u);
      dummy.position.set(pt.x + Math.sin(i * 1.7) * 0.06, pt.y + 0.09, pt.z);
      const s = 0.055 + 0.03 * Math.sin(t * 3 + i);
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      particlesRef.current.setMatrixAt(i, dummy.matrix);
    }
    particlesRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      <mesh geometry={tubeGeo}>
        <meshStandardMaterial color="#38BDF8" emissive="#0ea5e9" emissiveIntensity={0.35} transparent opacity={0.78} />
      </mesh>
      <instancedMesh ref={particlesRef} args={[undefined, undefined, count]}>
        <sphereGeometry args={[1, 8, 8]} />
        <meshBasicMaterial color="#e0f2fe" />
      </instancedMesh>
    </group>
  );
};

const RiskZoneOverlay: React.FC = () => {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.1, -0.09, 0.85]}>
        <ringGeometry args={[1.68, 2.02, 48]} />
        <meshBasicMaterial color="#F59E0B" transparent opacity={0.45} side={THREE.DoubleSide} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.12, -0.22, 3.6]}>
        <planeGeometry args={[1.9, 3.4]} />
        <meshBasicMaterial color="#EF4444" transparent opacity={0.18} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

const SatelliteMarker: React.FC<{
  position: [number, number, number];
  color: string;
  label: string;
  sublabel?: string;
  showLabel: boolean;
}> = ({ position, color, label, sublabel, showLabel }) => {
  const pulseRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!pulseRef.current) return;
    const s = 1 + 0.35 * Math.sin(clock.getElapsedTime() * 3.2);
    pulseRef.current.scale.setScalar(s);
  });

  return (
    <group position={position}>
      <mesh position={[0, 0.45, 0]}>
        <cylinderGeometry args={[0.025, 0.025, 0.9, 8]} />
        <meshBasicMaterial color={color} transparent opacity={0.75} />
      </mesh>
      <mesh position={[0, 0.95, 0]}>
        <sphereGeometry args={[0.12, 16, 16]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.8} />
      </mesh>
      <mesh ref={pulseRef} position={[0, 0.95, 0]}>
        <sphereGeometry args={[0.18, 12, 12]} />
        <meshBasicMaterial color={color} transparent opacity={0.22} />
      </mesh>
      {showLabel && (
        <Html position={[0, 1.32, 0]} center distanceFactor={13} style={{ pointerEvents: 'none' }}>
          <div className="whitespace-nowrap rounded-lg border border-sky-300/35 bg-[#071B2C]/90 px-2.5 py-1 text-[10px] font-semibold text-white shadow-lg backdrop-blur">
            <span className="inline-block h-1.5 w-1.5 rounded-full mr-1.5 align-middle" style={{ background: color }} />
            {label}
            {sublabel && <div className="text-[9px] font-normal text-[#A7B8C8]">{sublabel}</div>}
          </div>
        </Html>
      )}
    </group>
  );
};

const CameraResetController: React.FC<{ resetTrigger: number; controlsRef: React.RefObject<OrbitControlsImpl> }> = ({
  resetTrigger,
  controlsRef,
}) => {
  const { camera } = useThree();
  const lastTrigger = useRef(0);

  useFrame(() => {
    if (resetTrigger !== lastTrigger.current) {
      lastTrigger.current = resetTrigger;
      camera.position.set(7.4, 5.2, 8.2);
      if (controlsRef.current) {
        controlsRef.current.target.set(0, 0.6, 0.3);
        controlsRef.current.update();
      }
    }
  });
  return null;
};

class WebGLErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full flex-col items-center justify-center bg-[#0B2438] p-6 text-center">
          <Mountain className="h-12 w-12 text-[#38BDF8]" />
          <p className="mt-3 text-sm font-semibold text-white">3D Glacier Preview Fallback</p>
          <p className="mt-1 max-w-sm text-xs text-[#A7B8C8]">
            WebGL rendering is unavailable on this browser/GPU context. All maps, analytics, and risk
            modules remain fully interactive.
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

export const GlacierScene3D: React.FC<GlacierScene3DProps> = ({
  compact = false,
  showControls = true,
  lakeName = 'South Lhonak Lake (Illustrative)',
  lakeRiskLabel = 'Demo Watch Zone',
  className,
}) => {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const [resetTrigger, setResetTrigger] = useState(0);
  const [layers, setLayers] = useState<LayerState>({
    glacier: true,
    lake: true,
    markers: true,
    drainage: true,
    riskZone: true,
    labels: !compact,
  });

  const toggle = (key: keyof LayerState) =>
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-2xl border border-sky-300/20 bg-gradient-to-b from-[#071B2C] via-[#0B2438] to-[#071B2C]',
        compact ? 'h-[320px]' : 'h-[460px] lg:h-[520px]',
        className
      )}
    >
      {/* Illustrative disclaimer badge */}
      <div className="pointer-events-none absolute left-3 top-3 z-10 flex items-center gap-2 rounded-full border border-sky-300/30 bg-[#071B2C]/80 px-3 py-1 text-[11px] font-medium text-[#67E8F9] backdrop-blur">
        <Layers className="h-3 w-3" />
        Illustrative 3D Himalayan Model • Conceptual DEM
      </div>

      {/* Satellite HUD badge */}
      {!compact && (
        <div className="pointer-events-none absolute right-3 top-3 z-10 hidden rounded-xl border border-sky-300/25 bg-[#071B2C]/78 px-3 py-2 text-right backdrop-blur sm:block">
          <div className="text-[10px] uppercase tracking-widest text-[#A7B8C8]">Focus Basin</div>
          <div className="text-xs font-bold text-white">{lakeName}</div>
          <div className="text-[10px] font-medium text-[#F59E0B]">{lakeRiskLabel}</div>
        </div>
      )}

      <WebGLErrorBoundary>
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: [7.4, 5.2, 8.2], fov: 42 }}
          gl={{ antialias: true, alpha: true }}
        >
          <color attach="background" args={['#071b2c']} />
          <fog attach="fog" args={['#071b2c', 13, 30]} />
          <ambientLight intensity={0.62} color="#dbeafe" />
          <directionalLight position={[8, 12, 6]} intensity={1.55} color="#f8fafc" castShadow />
          <directionalLight position={[-7, 5, -5]} intensity={0.55} color="#67e8f9" />
          <pointLight position={[0.1, 2.2, 1.0]} intensity={0.6} color="#38bdf8" distance={8} />
          <Stars radius={45} depth={25} count={900} factor={2.2} saturation={0} fade speed={0.4} />

          <MountainTerrain />
          {layers.glacier && <GlacierTongue />}
          {layers.lake && <GlacialLakeSurface />}
          {layers.drainage && <DrainageFlow />}
          {layers.riskZone && <RiskZoneOverlay />}

          {layers.markers && (
            <>
              <SatelliteMarker
                position={[0.1, 0.05, 0.85]}
                color="#38BDF8"
                label="Proglacial Lake"
                sublabel="5,200 m (demo)"
                showLabel={layers.labels}
              />
              <SatelliteMarker
                position={[-0.4, 1.65, -2.2]}
                color="#67E8F9"
                label="Glacier Terminus"
                sublabel="Retreat Watch"
                showLabel={layers.labels}
              />
              <SatelliteMarker
                position={[1.45, 0.45, 1.75]}
                color="#F59E0B"
                label="Moraine Dam Crest"
                sublabel="Freeboard Sensor"
                showLabel={layers.labels}
              />
              <SatelliteMarker
                position={[0.3, -0.1, 4.9]}
                color="#EF4444"
                label="Downstream Corridor"
                sublabel="Alert Zone (Demo)"
                showLabel={layers.labels}
              />
            </>
          )}

          {/* Subtle orbiting satellite beacon */}
          <SatelliteMarker
            position={[-3.2, 3.8, -1.6]}
            color="#34D399"
            label="EOS Reference"
            sublabel="Sentinel-2 Concept"
            showLabel={layers.labels && !compact}
          />

          <OrbitControls
            ref={controlsRef}
            enableDamping
            dampingFactor={0.07}
            minDistance={4.2}
            maxDistance={18}
            maxPolarAngle={Math.PI * 0.47}
            target={[0, 0.6, 0.3]}
          />
          <CameraResetController resetTrigger={resetTrigger} controlsRef={controlsRef} />
        </Canvas>
      </WebGLErrorBoundary>

      {/* Interactive Layer Controls */}
      {showControls && (
        <div className="absolute bottom-3 left-3 right-3 z-10 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-sky-300/20 bg-[#071B2C]/85 p-1.5 backdrop-blur">
            <LayerToggle active={layers.glacier} onClick={() => toggle('glacier')} icon={Mountain} label="Glacier" />
            <LayerToggle active={layers.lake} onClick={() => toggle('lake')} icon={Droplets} label="Lake" />
            <LayerToggle active={layers.drainage} onClick={() => toggle('drainage')} icon={Waves} label="Drainage" />
            <LayerToggle active={layers.riskZone} onClick={() => toggle('riskZone')} icon={Activity} label="Risk Zone" />
            <LayerToggle active={layers.markers} onClick={() => toggle('markers')} icon={MapPin} label="Markers" />
            <button
              onClick={() => toggle('labels')}
              className={cn(
                'rounded-lg px-2.5 py-1 text-[11px] font-medium transition',
                layers.labels
                  ? 'bg-[#38BDF8]/20 text-[#67E8F9]'
                  : 'text-[#A7B8C8] hover:bg-white/10 hover:text-white'
              )}
            >
              Labels
            </button>
          </div>
          <button
            onClick={() => setResetTrigger((n) => n + 1)}
            className="flex items-center gap-1.5 rounded-xl border border-sky-300/25 bg-[#071B2C]/85 px-3 py-1.5 text-[11px] font-medium text-white backdrop-blur transition hover:border-[#38BDF8]/60 hover:bg-[#0F2D45]"
            title="Reset 3D camera"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#67E8F9]" />
            Reset View
          </button>
        </div>
      )}
    </div>
  );
};

const LayerToggle: React.FC<{
  active: boolean;
  onClick: () => void;
  icon: React.FC<{ className?: string }>;
  label: string;
}> = ({ active, onClick, icon: Icon, label }) => (
  <button
    onClick={onClick}
    className={cn(
      'flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-medium transition',
      active
        ? 'border border-[#38BDF8]/40 bg-[#38BDF8]/20 text-white'
        : 'border border-transparent text-[#A7B8C8] hover:bg-white/10 hover:text-white'
    )}
  >
    <Icon className="h-3 w-3" />
    {label}
  </button>
);
