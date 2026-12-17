import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, Line } from '@react-three/drei';
import * as THREE from 'three';
import {
  computeRnnMemoryRetention,
  type RnnRaceScenario,
} from '../data/rnnPresets';
import { SCENE_THEMES, type ThemeMode } from '../theme';
import { formatTemplate, type TranslationBundle } from '../i18n';
import type { RnnViewMode } from './SceneEnvironment';

interface RnnVsTransformerSceneProps {
  scenario: RnnRaceScenario;
  mode: RnnViewMode;
  rnnProgress: number;
  hasStarted: boolean;
  eli12: boolean;
  theme: ThemeMode;
  t: TranslationBundle;
}

function AttentionBeamArc({
  start,
  end,
  height,
  color,
  weight,
  active,
  theme,
  pulseCount = 3,
  dashed = false,
}: {
  start: THREE.Vector3;
  end: THREE.Vector3;
  height: number;
  color: string;
  weight: number;
  active: boolean;
  theme: ThemeMode;
  pulseCount?: number;
  dashed?: boolean;
}) {
  const pulseRefs = useRef<Array<THREE.Mesh | null>>([]);
  const palette = SCENE_THEMES[theme];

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
        lineWidth={1.7}
        dashed
        dashSize={0.28}
        gapSize={0.24}
        transparent
        opacity={theme === 'dark' ? 0.55 : 0.75}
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
            emissiveIntensity={(1.1 + weight * 1.0) * palette.emissiveScale}
            transparent
            opacity={theme === 'dark' ? 0.38 + weight * 0.52 : 0.5 + weight * 0.42}
            roughness={0.22}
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
          <sphereGeometry args={[0.065 + weight * 0.05, 14, 14]} />
          <meshBasicMaterial color={theme === 'dark' ? '#ffffff' : color} />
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
  theme,
  t,
}: RnnVsTransformerSceneProps) {
  const palette = SCENE_THEMES[theme];
  const isLight = theme === 'light';

  const words = scenario.words;
  const count = words.length;
  const spacing = count > 13 ? 1.14 : 1.28;
  const xStart = -((count - 1) * spacing) / 2;
  const getX = (idx: number) => xStart + idx * spacing;

  const showRnn = mode === 'side-by-side' || mode === 'rnn';
  const showTransformer = mode === 'side-by-side' || mode === 'transformer';

  const rnnY = mode === 'side-by-side' ? 2.1 : 0.35;
  const tfY = mode === 'side-by-side' ? -1.45 : 0.35;

  const memoryRetention = computeRnnMemoryRetention(scenario, rnnProgress);
  const rnnAtOrPastTarget = rnnProgress >= scenario.targetIndex - 0.15;
  const rnnSphereX = getX(Math.min(rnnProgress, count - 1));

  const rnnMemoryColor = useMemo(() => {
    const strong = new THREE.Color(palette.rose);
    const faded = new THREE.Color(isLight ? '#94a3b8' : '#475569');
    return faded.clone().lerp(strong, Math.pow(memoryRetention, 0.7));
  }, [memoryRetention, palette.rose, isLight]);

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
        parallelWaveRef.current.scale.set(1 + p * 0.16, 1 + p * 3.6, 1);
        const mat = parallelWaveRef.current.material as THREE.MeshBasicMaterial;
        mat.opacity = (1 - p) * (isLight ? 0.28 : 0.4);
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
          <Html
            position={[xStart + 1.55, 1.15, 0]}
            center
            style={{ pointerEvents: 'none' }}
          >
            <div
              className={`whitespace-nowrap flex items-center gap-2 rounded-full border px-2.5 py-1 shadow-sm backdrop-blur-md ${
                isLight
                  ? 'border-rose-300 bg-white/90 text-rose-700'
                  : 'border-rose-500/35 bg-[#0a0f1d]/90 text-rose-200'
              }`}
            >
              <span className="h-2 w-2 rounded-full bg-rose-500" />
              <span className="font-display text-[11px] font-semibold">
                {eli12 ? t.race.rnnTrackLabelEli12 : t.race.rnnTrackLabel}
              </span>
            </div>
          </Html>

          <mesh position={[0, -0.35, 0]}>
            <boxGeometry args={[railHalfW * 2, 0.045, 0.08]} />
            <meshStandardMaterial
              color={palette.railNeutral}
              metalness={0.35}
              roughness={0.45}
            />
          </mesh>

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
                emissiveIntensity={0.6 * palette.emissiveScale}
              />
            </mesh>
          )}

          {words.map((word, idx) => {
            const x = getX(idx);
            const isSource = idx === scenario.sourceIndex;
            const isTarget = idx === scenario.targetIndex;
            const isPassed = hasStarted && rnnProgress >= idx;
            const isCurrent = hasStarted && Math.abs(rnnProgress - idx) < 0.45;

            const baseColor = isSource
              ? palette.amber
              : isTarget
                ? palette.rose
                : isCurrent
                  ? '#fb7185'
                  : isPassed
                    ? palette.nodePassed
                    : palette.nodeInactive;

            return (
              <group key={`rnn-${idx}`} position={[x, 0, 0]}>
                <mesh>
                  <boxGeometry args={[0.92, 0.56, 0.28]} />
                  <meshStandardMaterial
                    color={baseColor}
                    emissive={baseColor}
                    emissiveIntensity={
                      (isCurrent ? 0.9 : isSource ? 0.55 : isTarget && isPassed ? 0.55 : 0.14) *
                      palette.emissiveScale
                    }
                    roughness={0.28}
                    metalness={isLight ? 0.15 : 0.4}
                    transparent
                    opacity={isPassed || isSource || isTarget ? 0.94 : isLight ? 0.72 : 0.48}
                  />
                </mesh>

                <Html position={[0, -0.58, 0.15]} center style={{ pointerEvents: 'none' }}>
                  <div
                    className={`select-none font-mono text-[11px] font-medium px-1.5 py-0.5 rounded ${
                      isSource
                        ? isLight
                          ? 'text-amber-800 bg-amber-100 border border-amber-300'
                          : 'text-amber-300 bg-amber-500/15 border border-amber-400/40'
                        : isTarget
                          ? isLight
                            ? 'text-rose-700 bg-rose-100 border border-rose-300'
                            : 'text-rose-300 bg-rose-500/15 border border-rose-400/40'
                          : isCurrent
                            ? isLight
                              ? 'text-rose-900 bg-rose-200/80'
                              : 'text-white bg-rose-500/25'
                            : isLight
                              ? 'text-slate-600'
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

          {hasStarted && (
            <group position={[rnnSphereX, 0.72, 0.12]}>
              <mesh ref={rnnOrbRef}>
                <sphereGeometry args={[0.26, 24, 24]} />
                <meshStandardMaterial
                  color={rnnMemoryColor}
                  emissive={rnnMemoryColor}
                  emissiveIntensity={1.5 * palette.emissiveScale}
                  roughness={0.2}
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

              <Html position={[0, 0.92, 0]} center style={{ pointerEvents: 'none' }}>
                <div
                  className={`w-36 rounded-xl border px-2.5 py-1.5 shadow-md backdrop-blur-md ${
                    isLight
                      ? 'border-slate-200 bg-white/95 text-slate-800'
                      : 'border-slate-700/80 bg-[#070b14]/92 text-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] font-mono">
                    <span className={isLight ? 'text-slate-500 truncate' : 'text-slate-400 truncate'}>
                      "{words[scenario.sourceIndex]}" {t.race.memSuffix}
                    </span>
                    <span
                      className={
                        memoryRetention > 0.5
                          ? isLight
                            ? 'text-amber-700 font-semibold'
                            : 'text-amber-300 font-semibold'
                          : isLight
                            ? 'text-rose-600 font-semibold'
                            : 'text-rose-300 font-semibold'
                      }
                    >
                      {rnnProgress < scenario.sourceIndex
                        ? '—'
                        : `${Math.round(memoryRetention * 100)}%`}
                    </span>
                  </div>
                  <div
                    className={`mt-1 h-1.5 w-full overflow-hidden rounded-full ${
                      isLight ? 'bg-slate-200' : 'bg-slate-800'
                    }`}
                  >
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
                            : 'linear-gradient(90deg, #e11d48, #64748b)',
                      }}
                    />
                  </div>
                </div>
              </Html>
            </group>
          )}
        </group>
      )}

      {showRnn && hasStarted && rnnAtOrPastTarget && (
        <group>
          <AttentionBeamArc
            start={targetVecRnn}
            end={sourceVecRnn}
            height={1.45}
            color={palette.rose}
            weight={0.2}
            active
            theme={theme}
            dashed
          />
          <Html
            position={[(targetVecRnn.x + sourceVecRnn.x) / 2, rnnY + 1.48, 0.3]}
            center
            style={{ pointerEvents: 'none' }}
          >
            <div
              className={`whitespace-nowrap rounded-full border px-2.5 py-0.5 font-mono text-[10px] shadow-sm ${
                isLight
                  ? 'border-rose-300 bg-white/95 text-rose-700'
                  : 'border-rose-500/40 bg-[#0b0f1b]/90 text-rose-300'
              }`}
            >
              {eli12
                ? formatTemplate(t.race.fadedBadgeEli12, {
                    word: words[scenario.sourceIndex],
                    pct: Math.round(memoryRetention * 100),
                  })
                : formatTemplate(t.race.fadedBadge, {
                    pct: Math.round(memoryRetention * 100),
                  })}
            </div>
          </Html>
        </group>
      )}

      {/* ==================== TRANSFORMER PARALLEL TRACK ==================== */}
      {showTransformer && (
        <group position={[0, tfY, 0]}>
          <Html
            position={[xStart + 1.7, 1.15, 0]}
            center
            style={{ pointerEvents: 'none' }}
          >
            <div
              className={`whitespace-nowrap flex items-center gap-2 rounded-full border px-2.5 py-1 shadow-sm backdrop-blur-md ${
                isLight
                  ? 'border-sky-300 bg-white/90 text-sky-700'
                  : 'border-cyan-400/40 bg-[#07111e]/90 text-cyan-200'
              }`}
            >
              <span className="h-2 w-2 rounded-full bg-sky-500" />
              <span className="font-display text-[11px] font-semibold">
                {eli12 ? t.race.tfTrackLabelEli12 : t.race.tfTrackLabel}
              </span>
            </div>
          </Html>

          <mesh position={[0, -0.35, 0]}>
            <boxGeometry args={[railHalfW * 2, 0.05, 0.1]} />
            <meshStandardMaterial
              color={hasStarted ? palette.cyan : palette.railNeutral}
              emissive={hasStarted ? palette.cyan : '#000000'}
              emissiveIntensity={hasStarted ? 0.65 * palette.emissiveScale : 0}
              metalness={isLight ? 0.2 : 0.45}
              roughness={0.35}
            />
          </mesh>

          <mesh ref={parallelWaveRef} position={[0, 0.1, -0.15]} visible={false}>
            <planeGeometry args={[railHalfW * 2, 0.9]} />
            <meshBasicMaterial
              color={palette.cyan}
              transparent
              opacity={0.3}
              side={THREE.DoubleSide}
            />
          </mesh>

          {words.map((word, idx) => {
            const x = getX(idx);
            const isSource = idx === scenario.sourceIndex;
            const isTarget = idx === scenario.targetIndex;
            const isSecondary = scenario.secondaryLinks.some((s) => s.index === idx);

            const color = !hasStarted
              ? isSource
                ? palette.amber
                : isTarget
                  ? palette.cyan
                  : palette.nodeInactive
              : isSource
                ? palette.amber
                : isTarget
                  ? palette.cyan
                  : isSecondary
                    ? palette.violet
                    : isLight
                      ? '#38bdf8'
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
                      (!hasStarted
                        ? 0.16
                        : isSource || isTarget
                          ? 1.1
                          : isSecondary
                            ? 0.65
                            : 0.4) * palette.emissiveScale
                    }
                    roughness={0.22}
                    metalness={isLight ? 0.15 : 0.4}
                  />
                </mesh>

                {hasStarted && (
                  <mesh position={[0, -0.42, 0]} rotation={[Math.PI / 2, 0, 0]}>
                    <ringGeometry args={[0.26, 0.34, 24]} />
                    <meshBasicMaterial
                      color={isSource ? palette.amber : palette.cyan}
                      transparent
                      opacity={isSource || isTarget ? 0.8 : 0.28}
                      side={THREE.DoubleSide}
                    />
                  </mesh>
                )}

                <Html position={[0, -0.68, 0.15]} center style={{ pointerEvents: 'none' }}>
                  <div
                    className={`select-none font-mono text-[11px] font-medium px-1.5 py-0.5 rounded ${
                      isSource
                        ? isLight
                          ? 'text-amber-800 bg-amber-100 border border-amber-300'
                          : 'text-amber-300 bg-amber-500/20 border border-amber-400/50'
                        : isTarget
                          ? isLight
                            ? 'text-sky-800 bg-sky-100 border border-sky-300'
                            : 'text-cyan-200 bg-cyan-500/25 border border-cyan-400/60'
                          : isLight
                            ? 'text-slate-700'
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

      {showTransformer && hasStarted && (
        <group>
          <AttentionBeamArc
            start={targetVecTf}
            end={sourceVecTf}
            height={mode === 'side-by-side' ? 2.15 : 2.8}
            color={palette.cyan}
            weight={0.96}
            active
            theme={theme}
            pulseCount={4}
          />

          {scenario.secondaryLinks.map((sec) => {
            const secVec = new THREE.Vector3(getX(sec.index), tfY + 0.42, 0);
            return (
              <AttentionBeamArc
                key={sec.index}
                start={targetVecTf}
                end={secVec}
                height={1.0 + sec.weight * 1.4}
                color={palette.violet}
                weight={sec.weight}
                active
                theme={theme}
                pulseCount={2}
              />
            );
          })}

          <Html
            position={[
              (targetVecTf.x + sourceVecTf.x) / 2,
              tfY + (mode === 'side-by-side' ? 1.85 : 2.3),
              0.4,
            ]}
            center
            style={{ pointerEvents: 'none' }}
          >
            <div
              className={`whitespace-nowrap flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[11px] font-semibold shadow-sm backdrop-blur-md ${
                isLight
                  ? 'border-sky-300 bg-white/95 text-slate-800'
                  : 'border-cyan-400/55 bg-[#061220]/92 text-cyan-200'
              }`}
            >
              <span className={isLight ? 'text-amber-700' : 'text-amber-300'}>
                "{words[scenario.targetIndex]}"
              </span>
              <span className={isLight ? 'text-sky-600' : 'text-cyan-400'}>→</span>
              <span className={isLight ? 'text-amber-700' : 'text-amber-300'}>
                "{words[scenario.sourceIndex]}"
              </span>
              <span
                className={`ml-1 rounded px-1.5 py-0.5 text-[10px] ${
                  isLight ? 'bg-sky-100 text-sky-700' : 'bg-cyan-500/20 text-cyan-300'
                }`}
              >
                {eli12 ? t.race.instantBadgeEli12 : t.race.instantBadge}
              </span>
            </div>
          </Html>
        </group>
      )}
    </group>
  );
}
