import { useMemo, useRef, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Grid, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { SCENE_THEMES, type ThemeMode } from '../theme';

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
  isMobile: boolean
): CameraPreset {
  const distScale = isMobile ? 1.24 : 1.0;

  if (module === 'race') {
    if (rnnMode === 'side-by-side') {
      return {
        position: [0, 1.9, 15.6 * distScale],
        target: [0, 0.2, 0],
      };
    }
    return {
      position: [0, 2.0, 13.6 * distScale],
      target: [0, 0.25, 0],
    };
  }
  if (module === 'brain') {
    if (brainStep === 'tokenize') {
      return {
        position: [0, 1.7, 13.8 * distScale],
        target: [0, 0.0, 0],
      };
    }
    if (brainStep === 'embed') {
      return {
        position: [7.2 * distScale, 4.4, 10.2 * distScale],
        target: [0, 0.1, 0],
      };
    }
    return {
      position: [0, 5.4, 12.6 * distScale],
      target: [0, 0.5, 0.25],
    };
  }
  // module === 'generate'
  return {
    position: [0, 3.8, 13.8 * distScale],
    target: [0, 1.75, 0],
  };
}

function AmbientParticles({ theme }: { theme: ThemeMode }) {
  const pointsRef = useRef<THREE.Points>(null);

  const { positions, colors } = useMemo(() => {
    const count = 340;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const palette =
      theme === 'dark'
        ? [
            new THREE.Color('#38bdf8'),
            new THREE.Color('#a78bfa'),
            new THREE.Color('#64748b'),
            new THREE.Color('#f59e0b'),
          ]
        : [
            new THREE.Color('#94a3b8'),
            new THREE.Color('#38bdf8'),
            new THREE.Color('#a78bfa'),
            new THREE.Color('#cbd5e1'),
          ];

    let seed = 1337;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };

    for (let i = 0; i < count; i++) {
      const r = 18 + rand() * 32;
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
  }, [theme]);

  useFrame((_, delta) => {
    if (pointsRef.current) {
      const dt = Math.min(delta, 0.05);
      pointsRef.current.rotation.y += dt * 0.01;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={theme === 'dark' ? 0.085 : 0.075}
        vertexColors
        transparent
        opacity={theme === 'dark' ? 0.48 : 0.34}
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
  theme: ThemeMode;
  resetCameraNonce: number;
}

export function SceneEnvironment({
  activeModule,
  brainStep,
  rnnMode,
  theme,
  resetCameraNonce,
}: SceneEnvironmentProps) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const { camera, size } = useThree();
  const isMobile = size.width < 768;
  const palette = SCENE_THEMES[theme];

  const desiredPos = useRef(new THREE.Vector3(0, 1.9, 15.6));
  const desiredTarget = useRef(new THREE.Vector3(0, 0.2, 0));
  const isTransitioning = useRef(true);

  useEffect(() => {
    const preset = getCameraPreset(activeModule, brainStep, rnnMode, isMobile);
    desiredPos.current.set(...preset.position);
    desiredTarget.current.set(...preset.target);
    isTransitioning.current = true;
  }, [activeModule, brainStep, rnnMode, isMobile, resetCameraNonce]);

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

  const floorY =
    activeModule === 'generate'
      ? -0.45
      : activeModule === 'brain' && brainStep === 'embed'
        ? -3.8
        : -3.4;

  return (
    <>
      <color attach="background" args={[palette.bg]} />
      <fogExp2 attach="fog" args={[palette.fog, theme === 'dark' ? 0.022 : 0.018]} />

      {/* Studio Lighting adapted to Dark / Light theme */}
      <ambientLight
        intensity={theme === 'dark' ? 0.5 : 0.92}
        color={theme === 'dark' ? '#cbd5e1' : '#ffffff'}
      />
      <directionalLight
        position={[10, 14, 12]}
        intensity={theme === 'dark' ? 1.15 : 1.35}
        color="#ffffff"
      />
      <pointLight
        position={[-10, 6, 8]}
        intensity={theme === 'dark' ? 1.5 : 0.65}
        distance={34}
        color={palette.cyan}
      />
      <pointLight
        position={[10, -3, -8]}
        intensity={theme === 'dark' ? 1.0 : 0.5}
        distance={30}
        color={palette.violet}
      />
      <pointLight
        position={[0, 8, -10]}
        intensity={theme === 'dark' ? 0.85 : 0.45}
        distance={28}
        color={palette.amber}
      />

      <AmbientParticles theme={theme} />

      <Grid
        position={[0, floorY, 0]}
        args={[48, 48]}
        cellSize={1}
        cellThickness={0.55}
        cellColor={palette.gridCell}
        sectionSize={4}
        sectionThickness={0.95}
        sectionColor={palette.gridSection}
        fadeDistance={34}
        fadeStrength={1.65}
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
