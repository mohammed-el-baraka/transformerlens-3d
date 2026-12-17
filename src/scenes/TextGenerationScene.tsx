import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, Line } from '@react-three/drei';
import * as THREE from 'three';
import type { ComputedCandidate } from '../data/generationEngine';
import { SCENE_THEMES, type ThemeMode } from '../theme';
import { formatTemplate, type TranslationBundle } from '../i18n';

interface TextGenerationSceneProps {
  candidates: ComputedCandidate[];
  nucleusCount: number;
  topP: number;
  rollingHighlightIdx: number | null;
  winnerIdx: number | null;
  launchToken: { text: string; fromIdx: number; nonce: number } | null;
  eli12: boolean;
  theme: ThemeMode;
  t: TranslationBundle;
  onClickCandidate: (idx: number) => void;
}

function getVibeColor(vibe: ComputedCandidate['vibe'], theme: ThemeMode): string {
  const p = SCENE_THEMES[theme];
  if (vibe === 'safe') return p.cyan;
  if (vibe === 'creative') return p.violet;
  return p.amber;
}

function DecoderCorePrism({
  pulseActive,
  theme,
  label,
}: {
  pulseActive: boolean;
  theme: ThemeMode;
  label: string;
}) {
  const outerRef = useRef<THREE.Mesh>(null);
  const innerRef = useRef<THREE.Mesh>(null);
  const palette = SCENE_THEMES[theme];
  const isLight = theme === 'light';

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();
    if (outerRef.current) {
      outerRef.current.rotation.y += dt * (pulseActive ? 1.8 : 0.35);
      outerRef.current.rotation.x = Math.sin(t * 0.5) * 0.2;
    }
    if (innerRef.current) {
      innerRef.current.rotation.y -= dt * (pulseActive ? 2.4 : 0.6);
      const s = pulseActive ? 1.22 + Math.sin(t * 20) * 0.08 : 1.0 + Math.sin(t * 2) * 0.04;
      innerRef.current.scale.setScalar(s);
    }
  });

  return (
    <group position={[0, 2.2, -4.6]}>
      <mesh ref={outerRef}>
        <octahedronGeometry args={[1.55, 0]} />
        <meshStandardMaterial
          color={palette.cyan}
          emissive={palette.cyan}
          emissiveIntensity={(pulseActive ? 1.2 : 0.45) * palette.emissiveScale}
          wireframe
          transparent
          opacity={pulseActive ? 0.65 : isLight ? 0.38 : 0.28}
        />
      </mesh>
      <mesh ref={innerRef}>
        <icosahedronGeometry args={[0.72, 0]} />
        <meshStandardMaterial
          color={pulseActive ? palette.emerald : palette.violet}
          emissive={pulseActive ? palette.emerald : palette.violet}
          emissiveIntensity={(pulseActive ? 1.6 : 0.7) * palette.emissiveScale}
          roughness={0.2}
          metalness={isLight ? 0.2 : 0.45}
          transparent
          opacity={0.82}
        />
      </mesh>
      <Html position={[0, 2.0, 0]} center style={{ pointerEvents: 'none' }}>
        <div
          className={`whitespace-nowrap rounded-full border px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-widest backdrop-blur-sm ${
            isLight
              ? 'border-slate-300 bg-white/85 text-slate-600'
              : 'border-cyan-400/25 bg-[#070d19]/75 text-cyan-300/80'
          }`}
        >
          {label}
        </div>
      </Html>
    </group>
  );
}

function ProbabilityPillar({
  candidate,
  xPos,
  zPos,
  isRouletteHighlighted,
  isWinner,
  theme,
  cutOffLabel,
  onClick,
}: {
  candidate: ComputedCandidate;
  xPos: number;
  zPos: number;
  isRouletteHighlighted: boolean;
  isWinner: boolean;
  theme: ThemeMode;
  cutOffLabel: string;
  onClick: () => void;
}) {
  const barRef = useRef<THREE.Mesh>(null);
  const capRef = useRef<THREE.Mesh>(null);
  const currentHeight = useRef(0.25);

  const palette = SCENE_THEMES[theme];
  const isLight = theme === 'light';
  const prob = candidate.rawProb;
  const targetHeight = Math.max(0.18, Math.pow(prob, 0.72) * 5.2);
  const baseColor = candidate.inNucleus
    ? getVibeColor(candidate.vibe, theme)
    : palette.cutoffWire;
  const activeColor = isWinner
    ? palette.emerald
    : isRouletteHighlighted
      ? isLight
        ? '#0f172a'
        : '#ffffff'
      : baseColor;

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    currentHeight.current = THREE.MathUtils.damp(currentHeight.current, targetHeight, 9, dt);
    const h = currentHeight.current;
    if (barRef.current) {
      barRef.current.scale.y = h;
      barRef.current.position.y = h / 2;
    }
    if (capRef.current) {
      capRef.current.position.y = h + 0.05;
    }
  });

  const pctText =
    prob >= 0.01 ? `${(prob * 100).toFixed(1)}%` : `${(prob * 100).toFixed(2)}%`;

  return (
    <group position={[xPos, -0.35, zPos]}>
      <mesh position={[0, -0.05, 0]}>
        <boxGeometry args={[1.18, 0.1, 1.18]} />
        <meshStandardMaterial
          color={candidate.inNucleus ? palette.pedestalActive : palette.pedestalInactive}
          emissive={isWinner ? palette.emerald : isRouletteHighlighted ? palette.cyan : '#000000'}
          emissiveIntensity={(isWinner ? 1.1 : isRouletteHighlighted ? 0.75 : 0) * palette.emissiveScale}
          roughness={0.35}
          metalness={isLight ? 0.12 : 0.55}
        />
      </mesh>

      <mesh
        ref={barRef}
        position={[0, 0.5, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onClick();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <boxGeometry args={[0.88, 1, 0.88]} />
        {candidate.inNucleus ? (
          <meshStandardMaterial
            color={activeColor}
            emissive={activeColor}
            emissiveIntensity={
              (isWinner ? 1.6 : isRouletteHighlighted ? 1.2 : 0.6 + prob * 0.7) *
              palette.emissiveScale
            }
            roughness={0.2}
            metalness={isLight ? 0.14 : 0.28}
            transparent
            opacity={isLight ? 0.9 : 0.86}
          />
        ) : (
          <meshStandardMaterial
            color={palette.cutoffWire}
            wireframe
            transparent
            opacity={isLight ? 0.55 : 0.38}
          />
        )}
      </mesh>

      <mesh ref={capRef} position={[0, 1.05, 0]}>
        <boxGeometry args={[0.92, 0.07, 0.92]} />
        <meshBasicMaterial
          color={candidate.inNucleus ? activeColor : palette.cutoffWire}
          transparent
          opacity={candidate.inNucleus ? 0.96 : 0.38}
        />
      </mesh>

      <Html
        position={[0, Math.max(0.8, targetHeight + 0.55), 0]}
        center
        style={{ pointerEvents: 'none' }}
      >
        <div className="flex flex-col items-center select-none">
          <div
            className={`whitespace-nowrap rounded-md px-2 py-0.5 font-mono text-[11px] font-bold backdrop-blur-md transition-colors ${
              isWinner
                ? isLight
                  ? 'border border-emerald-500 bg-emerald-100 text-emerald-900'
                  : 'border border-emerald-400 bg-emerald-500/30 text-emerald-100'
                : candidate.inNucleus
                  ? isLight
                    ? 'border border-slate-200 bg-white/94 text-slate-900 shadow-xs'
                    : 'border border-slate-700/80 bg-[#080d1a]/88 text-white'
                  : isLight
                    ? 'border border-slate-200 bg-slate-100/80 text-slate-400 line-through'
                    : 'border border-slate-800 bg-[#070a12]/70 text-slate-500 line-through'
            }`}
          >
            {pctText}
          </div>
          {!candidate.inNucleus && (
            <span className="mt-0.5 font-mono text-[8px] font-semibold uppercase tracking-widest text-rose-500">
              {cutOffLabel}
            </span>
          )}
        </div>
      </Html>

      <Html position={[0, -0.46, 0.62]} center style={{ pointerEvents: 'none' }}>
        <div className="flex flex-col items-center gap-0.5 select-none">
          <div
            className={`whitespace-nowrap rounded-md px-2 py-0.5 font-mono text-xs font-semibold ${
              isWinner
                ? isLight
                  ? 'bg-emerald-100 text-emerald-900 border border-emerald-400'
                  : 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/70'
                : candidate.inNucleus
                  ? isLight
                    ? 'bg-white/94 text-slate-800 border border-slate-200 shadow-xs'
                    : 'bg-[#0a1020]/90 text-slate-100 border border-slate-700/70'
                  : isLight
                    ? 'bg-slate-100/70 text-slate-400 border border-slate-200/70'
                    : 'bg-[#070a12]/60 text-slate-500 border border-slate-800/60'
            }`}
          >
            {candidate.token}
          </div>
          <span className="font-mono text-[9px] text-slate-500">
            z={candidate.logit.toFixed(1)}
          </span>
        </div>
      </Html>
    </group>
  );
}

function LaunchedTokenOrb({
  launchToken,
  startPos,
  theme,
}: {
  launchToken: { text: string; fromIdx: number; nonce: number };
  startPos: [number, number, number];
  theme: ThemeMode;
}) {
  const orbRef = useRef<THREE.Group>(null);
  const progress = useRef(0);
  const palette = SCENE_THEMES[theme];
  const isLight = theme === 'light';

  useEffect(() => {
    progress.current = 0;
  }, [launchToken.nonce]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    progress.current = Math.min(1, progress.current + dt * 1.9);
    const p = progress.current;
    const ease = 1 - Math.pow(1 - p, 3);

    if (orbRef.current) {
      orbRef.current.visible = p < 0.99;
      orbRef.current.position.x = THREE.MathUtils.lerp(startPos[0], 0, ease);
      orbRef.current.position.y =
        THREE.MathUtils.lerp(startPos[1] + 1.5, 6.0, ease) + Math.sin(p * Math.PI) * 1.0;
      orbRef.current.position.z = THREE.MathUtils.lerp(startPos[2], 1.2, ease);
      orbRef.current.scale.setScalar(1.0 - p * 0.35);
    }
  });

  return (
    <group ref={orbRef} position={startPos}>
      <mesh>
        <sphereGeometry args={[0.25, 20, 20]} />
        <meshStandardMaterial
          color={palette.emerald}
          emissive={palette.emerald}
          emissiveIntensity={2.0 * palette.emissiveScale}
        />
      </mesh>
      <Html center style={{ pointerEvents: 'none' }}>
        <div
          className={`whitespace-nowrap rounded-full border px-2.5 py-0.5 font-mono text-xs font-bold ${
            isLight
              ? 'border-emerald-500 bg-emerald-600 text-white shadow-md'
              : 'border-emerald-300 bg-emerald-500/35 text-white shadow-[0_0_24px_#34d399]'
          }`}
        >
          +{launchToken.text}
        </div>
      </Html>
    </group>
  );
}

export function TextGenerationScene({
  candidates,
  nucleusCount,
  topP,
  rollingHighlightIdx,
  winnerIdx,
  launchToken,
  eli12,
  theme,
  t,
  onClickCandidate,
}: TextGenerationSceneProps) {
  const palette = SCENE_THEMES[theme];
  const isLight = theme === 'light';

  const count = candidates.length;
  const spacing = 1.52;
  const xStart = -((count - 1) * spacing) / 2;

  const positions = useMemo(() => {
    return candidates.map((_, idx) => {
      const x = xStart + idx * spacing;
      const norm = count > 1 ? (idx / (count - 1)) * 2 - 1 : 0;
      const z = norm * norm * 1.1 - 0.4;
      return [x, 0, z] as [number, number, number];
    });
  }, [candidates, count, xStart, spacing]);

  const cutoffPlaneX =
    nucleusCount < count ? xStart + (nucleusCount - 0.5) * spacing : null;

  return (
    <group>
      <DecoderCorePrism
        pulseActive={rollingHighlightIdx !== null || winnerIdx !== null}
        theme={theme}
        label={t.generate.decoderHead}
      />

      {candidates.map((cand, idx) => {
        if (!cand.inNucleus) return null;
        const [px, , pz] = positions[idx];
        return (
          <Line
            key={`feed-${cand.token}-${idx}`}
            points={[
              [0, 1.5, -4.2],
              [px * 0.5, 0.3, -2.2],
              [px, -0.35, pz],
            ]}
            color={getVibeColor(cand.vibe, theme)}
            lineWidth={1.2}
            transparent
            opacity={(isLight ? 0.26 : 0.2) + cand.rawProb * 0.48}
          />
        );
      })}

      {candidates.map((cand, idx) => (
        <ProbabilityPillar
          key={`pillar-${idx}-${cand.token}`}
          candidate={cand}
          xPos={positions[idx][0]}
          zPos={positions[idx][2]}
          isRouletteHighlighted={rollingHighlightIdx === idx}
          isWinner={winnerIdx === idx}
          theme={theme}
          cutOffLabel={t.generate.cutOff}
          onClick={() => onClickCandidate(idx)}
        />
      ))}

      {cutoffPlaneX !== null && (
        <group position={[cutoffPlaneX, 1.9, 0.1]}>
          <mesh rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[2.9, 4.7]} />
            <meshBasicMaterial
              color={palette.violet}
              transparent
              opacity={isLight ? 0.12 : 0.14}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
          <Line
            points={[
              [0, -2.35, -1.45],
              [0, 2.35, -1.45],
              [0, 2.35, 1.45],
              [0, -2.35, 1.45],
              [0, -2.35, -1.45],
            ]}
            color={palette.violet}
            lineWidth={1.6}
            dashed
            dashSize={0.22}
            gapSize={0.14}
            transparent
            opacity={0.78}
          />
          <Html position={[0, 2.65, 0]} center style={{ pointerEvents: 'none' }}>
            <div
              className={`whitespace-nowrap rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold shadow-sm ${
                isLight
                  ? 'border-violet-300 bg-white/95 text-violet-800'
                  : 'border-violet-400/60 bg-[#120b24]/92 text-violet-200'
              }`}
            >
              {eli12
                ? formatTemplate(t.generate.vipCutoff, {
                    pct: Math.round(topP * 100),
                  })
                : formatTemplate(t.generate.topPCutoff, {
                    p: topP.toFixed(2),
                  })}
            </div>
          </Html>
        </group>
      )}

      {launchToken && positions[launchToken.fromIdx] && (
        <LaunchedTokenOrb
          launchToken={launchToken}
          startPos={positions[launchToken.fromIdx]}
          theme={theme}
        />
      )}
    </group>
  );
}
