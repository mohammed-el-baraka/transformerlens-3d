import { useMemo, useRef, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Grid, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';

export type ActiveModule = 'race' | 'brain' | 'generate';
export type BrainStep = 'tokenize' | 'embed' | 'attention';
export type RnnViewMode = 'side-by-side' | 'rnn' | 'transformer';

interface CameraPreset {
  position: [number, number, number];
  target: [number, number, number];
}

function getCameraPreset(
  module: ActiveModule,
  brainStep: BrainStep,
  rnnMode: RnnViewMode,
  isDesktop: boolean
): CameraPreset {
  const desktopShiftX = isDesktop ? -2.25 : 0;

  if (module === 'race') {
    if (rnnMode === 'side-by-side') {
      return {
        position: [desktopShiftX, 2.2, isDesktop ? 16.6 : 20.5],
        target: [desktopShiftX, 0.35, 0],
      };
    }
    return {
      position: [desktopShiftX, 2.3, isDesktop ? 14.5 : 18.5],
      target: [desktopShiftX, 0.35, 0],
    };
  }
  if (module === 'brain') {
    if (brainStep === 'tokenize') {
      return {
        position: [desktopShiftX, 1.9, isDesktop ? 15.0 : 18.5],
        target: [desktopShiftX, 0.2, 0],
      };
    }
    if (brainStep === 'embed') {
      return {
        position: [isDesktop ? 5.6 : 7.4, 4.6, isDesktop ? 11.4 : 13.5],
        target: [isDesktop ? -1.55 : 0, 0.3, 0],
      };
    }
    return {
      position: [desktopShiftX, 5.8, isDesktop ? 13.8 : 17.2],
      target: [desktopShiftX, 0.8, 0.35],
    };
  }
  // module === 'generate'
  return {
    position: [desktopShiftX * 0.92, 4.0, isDesktop ? 15.2 : 18.8],
    target: [desktopShiftX * 0.92, 2.15, 0],
  };
}

function AmbientStarfield() {
  const pointsRef = useRef<THREE.Points>(null);

  const { positions, colors } = useMemo(() => {
    const count = 420;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const palette = [
      new THREE.Color('#38bdf8'),
      new THREE.Color('#a78bfa'),
      new THREE.Color('#64748b'),
      new THREE.Color('#f59e0b'),
    ];

    // Deterministic LCG for zero hydration jitter
    let seed = 1337;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };

    for (let i = 0; i < count; i++) {
      const r = 18 + rand() * 34;
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.cos(phi) * 0.65 + 2;
      pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      const c = palette[Math.floor(rand() * palette.length)];
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }
    return { positions: pos, colors: col };
  }, []);

  useFrame((_, delta) => {
    if (pointsRef.current) {
      const dt = Math.min(delta, 0.05);
      pointsRef.current.rotation.y += dt * 0.012;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
        <bufferAttribute
          attach="attributes-color"
          args={[colors, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.09}
        vertexColors
        transparent
        opacity={0.55}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

interface SceneEnvironmentProps {
  activeModule: ActiveModule;
  brainStep: BrainStep;
  rnnMode: RnnViewMode;
  resetCameraNonce: number;
}

export function SceneEnvironment({
  activeModule,
  brainStep,
  rnnMode,
  resetCameraNonce,
}: SceneEnvironmentProps) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const { camera, size } = useThree();
  const isDesktop = size.width >= 1024;

  const desiredPos = useRef(new THREE.Vector3(-2.25, 2.2, 16.6));
  const desiredTarget = useRef(new THREE.Vector3(-2.25, 0.35, 0));
  const isTransitioning = useRef(true);

  useEffect(() => {
    const preset = getCameraPreset(activeModule, brainStep, rnnMode, isDesktop);
    desiredPos.current.set(...preset.position);
    desiredTarget.current.set(...preset.target);
    isTransitioning.current = true;
  }, [activeModule, brainStep, rnnMode, isDesktop, resetCameraNonce]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (isTransitioning.current) {
      camera.position.lerp(desiredPos.current, 1 - Math.exp(-4.5 * dt));
      if (controlsRef.current) {
        controlsRef.current.target.lerp(
          desiredTarget.current,
          1 - Math.exp(-4.8 * dt)
        );
        controlsRef.current.update();
      }
      if (
        camera.position.distanceTo(desiredPos.current) < 0.05 &&
        (!controlsRef.current ||
          controlsRef.current.target.distanceTo(desiredTarget.current) < 0.05)
      ) {
        isTransitioning.current = false;
      }
    }
  });

  const floorY = activeModule === 'generate' ? -0.45 : activeModule === 'brain' && brainStep === 'embed' ? -3.8 : -3.4;

  return (
    <>
      <color attach="background" args={['#05070c']} />
      <fogExp2 attach="fog" args={['#05070c', 0.024]} />

      {/* Studio Cyber-Minimalist Lighting */}
      <ambientLight intensity={0.48} color="#cbd5e1" />
      <directionalLight position={[10, 14, 12]} intensity={1.15} color="#f8fafc" />
      <pointLight position={[-10, 6, 8]} intensity={1.6} distance={34} color="#22d3ee" />
      <pointLight position={[10, -3, -8]} intensity={1.1} distance={30} color="#a78bfa" />
      <pointLight position={[0, 8, -10]} intensity={0.9} distance={28} color="#f59e0b" />

      <AmbientStarfield />

      {/* Architectural Coordinate Floor */}
      <Grid
        position={[0, floorY, 0]}
        args={[48, 48]}
        cellSize={1}
        cellThickness={0.55}
        cellColor="#132038"
        sectionSize={4}
        sectionThickness={1.0}
        sectionColor="#1e3456"
        fadeDistance={34}
        fadeStrength={1.6}
        followCamera={false}
      />

      <OrbitControls
        ref={controlsRef}
        enableDamping
        dampingFactor={0.07}
        minDistance={5.5}
        maxDistance={26}
        maxPolarAngle={Math.PI * 0.72}
        minPolarAngle={0.18}
        onStart={() => {
          isTransitioning.current = false;
        }}
      />
    </>
  );
}
