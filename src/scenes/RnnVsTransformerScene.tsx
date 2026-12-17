import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, Line } from '@react-three/drei';
import * as THREE from 'three';
import {
  computeRnnMemoryRetention,
  type RnnRaceScenario,
} from '../data/rnnPresets';
import type { RnnViewMode } from './SceneEnvironment';

interface RnnVsTransformerSceneProps {
  scenario: RnnRaceScenario;
  mode: RnnViewMode;
  rnnProgress: number; // Continuous 0 .. words.length - 1
  hasStarted: boolean;
  eli12: boolean;
}

/**
 * Animated glowing photon pulses traveling along a 3D Bézier curve.
 */
function AttentionBeamArc({
  start,
  end,
  height,
  color,
  weight,
  active,
  pulseCount = 3,
  dashed = false,
}: {
  start: THREE.Vector3;
  end: THREE.Vector3;
  height: number;
  color: string;
  weight: number;
  active: boolean;
  pulseCount?: number;
  dashed?: boolean;
}) {
  const pulseRefs = useRef<Array<THREE.Mesh | null>>([]);

  const { curve, linePoints } = useMemo(() => {
    const mid = start.clone().add(end).multiplyScalar(0.5);
    mid.y += height;
    mid.z += 0.35;
    const c = new THREE.QuadraticBezierCurve3(start, mid, end);
    const pts = c.getPoints(48);
    return { curve: c, linePoints: pts };
  }, [start, end, height]);

  const tubeGeometry = useMemo(() => {
    if (dashed) return null;
    const radius = 0.02 + weight * 0.055;
    return new THREE.TubeGeometry(curve, 44, radius, 10, false);
  }, [curve, weight, dashed]);

  useEffect(() => {
    return () => {
      tubeGeometry?.dispose();
    };
  }, [tubeGeometry]);

  useFrame(({ clock }) => {
    if (!active || dashed) return;
    const tBase = clock.getElapsedTime() * (0.45 + weight * 0.35);
    for (let i = 0; i < pulseCount; i++) {
      const mesh = pulseRefs.current[i];
      if (!mesh) continue;
      const u = (tBase + i / pulseCount) % 1;
      const p = curve.getPointAt(u);
      mesh.position.copy(p);
      const scale = 0.75 + Math.sin(u * Math.PI) * 0.65;
      mesh.scale.setScalar(scale);
    }
  });

  if (!active) return null;

  if (dashed) {
    return (
      <Line
        points={linePoints}
        color={color}
        lineWidth={1.6}
        dashed
        dashSize={0.28}
        gapSize={0.24}
        transparent
        opacity={0.55}
      />
    );
  }

  return (
    <group>
      {tubeGeometry && (
        <mesh geometry={tubeGeometry}>
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={1.2 + weight * 1.1}
            transparent
            opacity={0.35 + weight * 0.55}
            roughness={0.2}
          />
        </mesh>
      )}
      {Array.from({ length: pulseCount }).map((_, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            pulseRefs.current[idx] = el;
          }}
        >
          <sphereGeometry args={[0.065 + weight * 0.055, 14, 14]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      ))}
    </group>
  );
}

export function RnnVsTransformerScene({
  scenario,
  mode,
  rnnProgress,
  hasStarted,
  eli12,
}: RnnVsTransformerSceneProps) {
  const words = scenario.words;
  const count = words.length;
  const spacing = count > 13 ? 1.08 : 1.24;
  const xStart = -((count - 1) * spacing) / 2;

  const getX = (idx: number) => xStart + idx * spacing;

  const showRnn = mode === 'side-by-side' || mode === 'rnn';
  const showTransformer = mode === 'side-by-side' || mode === 'transformer';

  const rnnY = mode === 'side-by-side' ? 2.15 : 0.35;
  const tfY = mode === 'side-by-side' ? -1.45 : 0.35;

  const memoryRetention = computeRnnMemoryRetention(scenario, rnnProgress);
  const rnnAtOrPastTarget = rnnProgress >= scenario.targetIndex - 0.15;
  const rnnSphereX = getX(Math.min(rnnProgress, count - 1));

  // Color shifts smoothly from radiant rose-amber (strong memory) -> muted gray-red (faded memory)
  const rnnMemoryColor = useMemo(() => {
    const strong = new THREE.Color('#fb7185');
    const faded = new THREE.Color('#475569');
    return faded.clone().lerp(strong, Math.pow(memoryRetention, 0.7));
  }, [memoryRetention]);

  const rnnOrbRef = useRef<THREE.Mesh>(null);
  const rnnHaloRef = useRef<THREE.Mesh>(null);
  const parallelWaveRef = useRef<THREE.Mesh>(null);
  const tfFlashTime = useRef(0);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();

    if (rnnOrbRef.current) {
      const pulse = 1 + Math.sin(t * 7) * 0.08;
      const sizeScale = 0.72 + memoryRetention * 0.48;
      rnnOrbRef.current.scale.setScalar(sizeScale * pulse);
    }
    if (rnnHaloRef.current) {
      rnnHaloRef.current.rotation.z = t * 1.8;
      rnnHaloRef.current.rotation.x = Math.PI * 0.35;
    }

    if (hasStarted) {
      tfFlashTime.current = Math.min(tfFlashTime.current + dt, 2.5);
    } else {
      tfFlashTime.current = 0;
    }

    if (parallelWaveRef.current) {
      if (hasStarted && tfFlashTime.current < 1.2) {
        const p = tfFlashTime.current / 1.2;
        parallelWaveRef.current.visible = true;
        parallelWaveRef.current.scale.set(1 + p * 0.16, 1 + p * 3.8, 1);
        const mat = parallelWaveRef.current.material as THREE.MeshBasicMaterial;
        mat.opacity = (1 - p) * 0.42;
      } else {
        parallelWaveRef.current.visible = false;
      }
    }
  });

  const sourceVecTf = useMemo(
    () => new THREE.Vector3(xStart + scenario.sourceIndex * spacing, tfY + 0.42, 0),
    [xStart, scenario.sourceIndex, spacing, tfY]
  );
  const targetVecTf = useMemo(
    () => new THREE.Vector3(xStart + scenario.targetIndex * spacing, tfY + 0.42, 0),
    [xStart, scenario.targetIndex, spacing, tfY]
  );
  const sourceVecRnn = useMemo(
    () => new THREE.Vector3(xStart + scenario.sourceIndex * spacing, rnnY + 0.42, 0),
    [xStart, scenario.sourceIndex, spacing, rnnY]
  );
  const targetVecRnn = useMemo(
    () => new THREE.Vector3(xStart + scenario.targetIndex * spacing, rnnY + 0.42, 0),
    [xStart, scenario.targetIndex, spacing, rnnY]
  );

  const railHalfW = ((count - 1) * spacing) / 2 + 0.85;

  return (
    <group>
      {/* ==================== RNN SEQUENTIAL TRACK ==================== */}
      {showRnn && (
        <group position={[0, rnnY, 0]}>
          {/* Track Label Above Start */}
          <Html
            position={[xStart + 1.55, 1.15, 0]}
            center
            style={{ pointerEvents: 'none' }}
          >
            <div className="whitespace-nowrap flex items-center gap-2 rounded-lg border border-rose-500/35 bg-[#0a0f1d]/90 px-2.5 py-1 shadow-lg backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-rose-400 shadow-[0_0_8px_#fb7185]" />
              <span className="font-display text-[11px] font-semibold uppercase tracking-wider text-rose-200">
                {eli12 ? 'Old Way: RNN (1 Word at a Time)' : 'RNN · Sequential O(n)'}
              </span>
            </div>
          </Html>

          {/* Sequential Rail */}
          <mesh position={[0, -0.35, 0]}>
            <boxGeometry args={[railHalfW * 2, 0.045, 0.08]} />
            <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.4} />
          </mesh>

          {/* Traversed Fading Progress Trail */}
          {hasStarted && (
            <mesh
              position={[
                xStart + (Math.min(rnnProgress, count - 1) * spacing) / 2,
                -0.31,
                0,
              ]}
            >
              <boxGeometry
                args={[
                  Math.max(0.05, Math.min(rnnProgress, count - 1) * spacing),
                  0.06,
                  0.12,
                ]}
              />
              <meshStandardMaterial
                color={rnnMemoryColor}
                emissive={rnnMemoryColor}
                emissiveIntensity={0.65}
              />
            </mesh>
          )}

          {/* Word Nodes along RNN Track */}
          {words.map((word, idx) => {
            const x = getX(idx);
            const isSource = idx === scenario.sourceIndex;
            const isTarget = idx === scenario.targetIndex;
            const isPassed = hasStarted && rnnProgress >= idx;
            const isCurrent = hasStarted && Math.abs(rnnProgress - idx) < 0.45;

            const baseColor = isSource
              ? '#f59e0b'
              : isTarget
                ? '#fb7185'
                : isCurrent
                  ? '#fda4af'
                  : isPassed
                    ? '#475569'
                    : '#1e293b';

            return (
              <group key={`rnn-${idx}`} position={[x, 0, 0]}>
                <mesh position={[0, 0, 0]}>
                  <boxGeometry args={[0.92, 0.56, 0.28]} />
                  <meshStandardMaterial
                    color={baseColor}
                    emissive={baseColor}
                    emissiveIntensity={
                      isCurrent ? 0.9 : isSource ? 0.55 : isTarget && isPassed ? 0.55 : 0.14
                    }
                    roughness={0.3}
                    metalness={0.4}
                    transparent
                    opacity={isPassed || isSource || isTarget ? 0.92 : 0.48}
                  />
                </mesh>

                <Html
                  position={[0, -0.58, 0.15]}
                  center
                  style={{ pointerEvents: 'none' }}
                >
                  <div
                    className={`select-none font-mono text-[11px] font-medium px-1.5 py-0.5 rounded transition-colors ${
                      isSource
                        ? 'text-amber-300 bg-amber-500/15 border border-amber-400/40'
                        : isTarget
                          ? 'text-rose-300 bg-rose-500/15 border border-rose-400/40'
                          : isCurrent
                            ? 'text-white bg-rose-500/25'
                            : isPassed
                              ? 'text-slate-400'
                              : 'text-slate-500'
                    }`}
                  >
                    {word}
                  </div>
                </Html>
              </group>
            );
          })}

          {/* Crawling Hidden-State Data Sphere + Live Fading Memory Bar */}
          {hasStarted && (
            <group position={[rnnSphereX, 0.72, 0.12]}>
              <mesh ref={rnnOrbRef}>
                <sphereGeometry args={[0.26, 24, 24]} />
                <meshStandardMaterial
                  color={rnnMemoryColor}
                  emissive={rnnMemoryColor}
                  emissiveIntensity={1.6}
                  roughness={0.15}
                />
              </mesh>
              <mesh ref={rnnHaloRef}>
                <torusGeometry args={[0.38, 0.025, 12, 32]} />
                <meshBasicMaterial
                  color={rnnMemoryColor}
                  transparent
                  opacity={0.35 + memoryRetention * 0.55}
                />
              </mesh>

              {/* Floating 3D Memory Bar above the crawling sphere */}
              <Html
                position={[0, 0.92, 0]}
                center
                style={{ pointerEvents: 'none' }}
              >
                <div className="w-36 rounded-lg border border-slate-700/80 bg-[#070b14]/92 px-2.5 py-1.5 shadow-xl backdrop-blur-md">
                  <div className="flex items-center justify-between text-[10px] font-mono">
                    <span className="text-slate-400 truncate">
                      "{words[scenario.sourceIndex]}" mem
                    </span>
                    <span
                      className={
                        memoryRetention > 0.5
                          ? 'text-amber-300 font-semibold'
                          : memoryRetention > 0.2
                            ? 'text-rose-300 font-semibold'
                            : 'text-slate-400 font-semibold'
                      }
                    >
                      {rnnProgress < scenario.sourceIndex
                        ? '—'
                        : `${Math.round(memoryRetention * 100)}%`}
                    </span>
                  </div>
                  <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full transition-all duration-100"
                      style={{
                        width: `${
                          rnnProgress < scenario.sourceIndex
                            ? 0
                            : Math.round(memoryRetention * 100)
                        }%`,
                        background:
                          memoryRetention > 0.45
                            ? 'linear-gradient(90deg, #f59e0b, #fb7185)'
                            : 'linear-gradient(90deg, #fb7185, #475569)',
                      }}
                    />
                  </div>
                </div>
              </Html>
            </group>
          )}
        </group>
      )}

      {/* Weak Broken RNN Attempt Arc when RNN reaches target */}
      {showRnn && hasStarted && rnnAtOrPastTarget && (
        <group>
          <AttentionBeamArc
            start={targetVecRnn}
            end={sourceVecRnn}
            height={1.45}
            color="#fb7185"
            weight={0.2}
            active
            dashed
          />
          <Html
            position={[
              (targetVecRnn.x + sourceVecRnn.x) / 2,
              rnnY + 1.48,
              0.3,
            ]}
            center
            style={{ pointerEvents: 'none' }}
          >
            <div className="whitespace-nowrap rounded-full border border-rose-500/40 bg-[#0b0f1b]/90 px-2.5 py-0.5 font-mono text-[10px] text-rose-300 shadow-lg">
              {eli12
                ? `Barely remembers "${words[scenario.sourceIndex]}" (${Math.round(memoryRetention * 100)}%)`
                : `Vanishing memory · ${Math.round(memoryRetention * 100)}% retained`}
            </div>
          </Html>
        </group>
      )}

      {/* ==================== TRANSFORMER PARALLEL TRACK ==================== */}
      {showTransformer && (
        <group position={[0, tfY, 0]}>
          {/* Track Label Above Start */}
          <Html
            position={[xStart + 1.7, 1.15, 0]}
            center
            style={{ pointerEvents: 'none' }}
          >
            <div className="whitespace-nowrap flex items-center gap-2 rounded-lg border border-cyan-400/40 bg-[#07111e]/90 px-2.5 py-1 shadow-lg backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-cyan-400 shadow-[0_0_10px_#22d3ee]" />
              <span className="font-display text-[11px] font-semibold uppercase tracking-wider text-cyan-200">
                {eli12 ? 'New Way: Transformer (All at Once!)' : 'Transformer · Parallel O(1)'}
              </span>
            </div>
          </Html>

          {/* Parallel Light Bus */}
          <mesh position={[0, -0.35, 0]}>
            <boxGeometry args={[railHalfW * 2, 0.05, 0.1]} />
            <meshStandardMaterial
              color={hasStarted ? '#0891b2' : '#1e293b'}
              emissive={hasStarted ? '#22d3ee' : '#000000'}
              emissiveIntensity={hasStarted ? 0.75 : 0}
              metalness={0.5}
              roughness={0.3}
            />
          </mesh>

          {/* Simultaneous Flash Plane */}
          <mesh ref={parallelWaveRef} position={[0, 0.1, -0.15]} visible={false}>
            <planeGeometry args={[railHalfW * 2, 0.9]} />
            <meshBasicMaterial
              color="#22d3ee"
              transparent
              opacity={0.3}
              side={THREE.DoubleSide}
            />
          </mesh>

          {/* Word Nodes along Transformer Track — ALL ignite simultaneously */}
          {words.map((word, idx) => {
            const x = getX(idx);
            const isSource = idx === scenario.sourceIndex;
            const isTarget = idx === scenario.targetIndex;
            const isSecondary = scenario.secondaryLinks.some((s) => s.index === idx);

            const color = !hasStarted
              ? isSource
                ? '#b45309'
                : isTarget
                  ? '#0e7490'
                  : '#1e293b'
              : isSource
                ? '#f59e0b'
                : isTarget
                  ? '#22d3ee'
                  : isSecondary
                    ? '#a78bfa'
                    : '#0ea5e9';

            const liftY = hasStarted ? (isSource || isTarget ? 0.24 : 0.12) : 0;

            return (
              <group key={`tf-${idx}`} position={[x, liftY, 0]}>
                <mesh>
                  <boxGeometry args={[0.92, 0.56, 0.28]} />
                  <meshStandardMaterial
                    color={color}
                    emissive={color}
                    emissiveIntensity={
                      !hasStarted
                        ? 0.16
                        : isSource || isTarget
                          ? 1.15
                          : isSecondary
                            ? 0.7
                            : 0.42
                    }
                    roughness={0.2}
                    metalness={0.45}
                  />
                </mesh>

                {/* Subtle parallel beacon ring under every lit node */}
                {hasStarted && (
                  <mesh position={[0, -0.42, 0]} rotation={[Math.PI / 2, 0, 0]}>
                    <ringGeometry args={[0.26, 0.34, 24]} />
                    <meshBasicMaterial
                      color={isSource ? '#f59e0b' : '#22d3ee'}
                      transparent
                      opacity={isSource || isTarget ? 0.85 : 0.3}
                      side={THREE.DoubleSide}
                    />
                  </mesh>
                )}

                <Html
                  position={[0, -0.68, 0.15]}
                  center
                  style={{ pointerEvents: 'none' }}
                >
                  <div
                    className={`select-none font-mono text-[11px] font-medium px-1.5 py-0.5 rounded transition-colors ${
                      isSource
                        ? 'text-amber-300 bg-amber-500/20 border border-amber-400/50 shadow-[0_0_12px_rgba(245,158,11,0.35)]'
                        : isTarget
                          ? 'text-cyan-200 bg-cyan-500/25 border border-cyan-400/60 shadow-[0_0_12px_rgba(34,211,238,0.4)]'
                          : hasStarted
                            ? 'text-cyan-100/90'
                            : 'text-slate-400'
                    }`}
                  >
                    {word}
                  </div>
                </Html>
              </group>
            );
          })}
        </group>
      )}

      {/* Instantaneous Direct Attention Beams on Transformer Track */}
      {showTransformer && hasStarted && (
        <group>
          {/* Primary beam: Target ("it") -> Source ("trophy") */}
          <AttentionBeamArc
            start={targetVecTf}
            end={sourceVecTf}
            height={mode === 'side-by-side' ? 2.15 : 2.8}
            color="#22d3ee"
            weight={0.96}
            active
            pulseCount={4}
          />

          {/* Secondary contextual beams */}
          {scenario.secondaryLinks.map((sec) => {
            const secVec = new THREE.Vector3(getX(sec.index), tfY + 0.42, 0);
            return (
              <AttentionBeamArc
                key={sec.index}
                start={targetVecTf}
                end={secVec}
                height={1.0 + sec.weight * 1.4}
                color="#a78bfa"
                weight={sec.weight}
                active
                pulseCount={2}
              />
            );
          })}

          {/* Crisp 0% Decay Pill Badge on Primary Beam */}
          <Html
            position={[
              (targetVecTf.x + sourceVecTf.x) / 2,
              tfY + (mode === 'side-by-side' ? 1.85 : 2.3),
              0.4,
            ]}
            center
            style={{ pointerEvents: 'none' }}
          >
            <div className="whitespace-nowrap flex items-center gap-1.5 rounded-full border border-cyan-400/55 bg-[#061220]/92 px-3 py-1 font-mono text-[11px] font-semibold text-cyan-200 shadow-[0_0_24px_rgba(34,211,238,0.35)] backdrop-blur-md">
              <span className="text-amber-300">"{words[scenario.targetIndex]}"</span>
              <span className="text-cyan-400">→</span>
              <span className="text-amber-300">"{words[scenario.sourceIndex]}"</span>
              <span className="ml-1 rounded bg-cyan-500/20 px-1.5 py-0.5 text-[10px] text-cyan-300">
                {eli12 ? 'Instant · 0% forgotten' : 'Step 1 · 96% direct'}
              </span>
            </div>
          </Html>
        </group>
      )}
    </group>
  );
}
