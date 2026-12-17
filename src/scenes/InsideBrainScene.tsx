import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, Line } from '@react-three/drei';
import * as THREE from 'three';
import {
  ATTENTION_HEADS,
  SEMANTIC_CLUSTERS,
  getAttentionWeightsForToken,
  type AttentionHeadId,
  type SemanticClusterId,
  type SentenceAnalysis,
  type TokenAnalysis,
} from '../data/transformerEngine';
import { SCENE_THEMES, type ThemeMode } from '../theme';
import type { TranslationBundle } from '../i18n';
import type { BrainStep } from './SceneEnvironment';

interface InsideBrainSceneProps {
  analysis: SentenceAnalysis;
  step: BrainStep;
  selectedIndex: number;
  hoveredIndex: number | null;
  activeHead: AttentionHeadId;
  qkvMode: boolean;
  showPosWaves: boolean;
  eli12: boolean;
  theme: ThemeMode;
  t: TranslationBundle;
  onSelectToken: (idx: number) => void;
  onHoverToken: (idx: number | null) => void;
}

function PositionalWaveRing({
  posIndex,
  peVector,
  color,
  highlighted,
  theme,
}: {
  posIndex: number;
  peVector: number[];
  color: string;
  highlighted: boolean;
  theme: ThemeMode;
}) {
  const ringRef = useRef<THREE.Mesh>(null);
  const palette = SCENE_THEMES[theme];

  const geometry = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const segments = 64;
    const baseRadius = 0.66;
    const freq = 2 + (posIndex % 5);
    const phase = posIndex * 0.85;
    const amp = 0.14 + Math.abs(peVector[0] ?? 0.3) * 0.08;

    for (let i = 0; i <= segments; i++) {
      const theta = (i / segments) * Math.PI * 2;
      const waveY = Math.sin(theta * freq + phase) * amp;
      const radialMod = Math.cos(theta * 2 + phase) * 0.05;
      pts.push(
        new THREE.Vector3(
          Math.cos(theta) * (baseRadius + radialMod),
          waveY,
          Math.sin(theta) * (baseRadius + radialMod)
        )
      );
    }
    const curve = new THREE.CatmullRomCurve3(pts, true);
    return new THREE.TubeGeometry(curve, 64, highlighted ? 0.028 : 0.02, 8, true);
  }, [posIndex, peVector, highlighted]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useFrame(({ clock }) => {
    if (ringRef.current) {
      const t = clock.getElapsedTime();
      ringRef.current.rotation.y = t * (0.55 + (posIndex % 3) * 0.12);
      ringRef.current.rotation.x = Math.sin(t * 0.6 + posIndex) * 0.25 + 0.38;
    }
  });

  return (
    <mesh ref={ringRef} geometry={geometry}>
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={(highlighted ? 1.4 : 0.8) * palette.emissiveScale}
        transparent
        opacity={highlighted ? 0.95 : 0.72}
        roughness={0.22}
      />
    </mesh>
  );
}

function SelfAttentionArc({
  queryPos,
  keyPos,
  weight,
  color,
  qkvMode,
  isPrimary,
  theme,
  headOffset = 0,
}: {
  queryPos: [number, number, number];
  keyPos: [number, number, number];
  weight: number;
  color: string;
  qkvMode: boolean;
  isPrimary: boolean;
  theme: ThemeMode;
  headOffset?: number;
}) {
  const orbRefs = useRef<Array<THREE.Mesh | null>>([]);
  const palette = SCENE_THEMES[theme];
  const isLight = theme === 'light';

  const { curve, tubeGeo, midPoint } = useMemo(() => {
    const start = new THREE.Vector3(...keyPos);
    const end = new THREE.Vector3(...queryPos);
    const dist = start.distanceTo(end);
    const mid = start.clone().add(end).multiplyScalar(0.5);
    mid.y += 1.0 + Math.min(dist * 0.36, 3.3) + headOffset * 0.45;
    mid.z += headOffset * 0.28;
    const c = new THREE.QuadraticBezierCurve3(start, mid, end);
    const radius = 0.015 + weight * 0.078;
    const geo = new THREE.TubeGeometry(c, 40, radius, 10, false);
    return { curve: c, tubeGeo: geo, midPoint: c.getPointAt(0.5) };
  }, [queryPos, keyPos, weight, headOffset]);

  useEffect(() => {
    return () => {
      tubeGeo.dispose();
    };
  }, [tubeGeo]);

  const orbCount = weight > 0.32 ? 3 : weight > 0.16 ? 2 : 1;

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() * (0.36 + weight * 0.55);
    for (let i = 0; i < orbCount; i++) {
      const m = orbRefs.current[i];
      if (!m) continue;
      const u = (t + i / orbCount) % 1;
      const p = curve.getPointAt(u);
      m.position.copy(p);
      const pulse = 0.75 + Math.sin(u * Math.PI) * 0.65;
      m.scale.setScalar(pulse);
    }
  });

  const beamColor = qkvMode ? palette.emerald : color;

  return (
    <group>
      <mesh geometry={tubeGeo}>
        <meshStandardMaterial
          color={beamColor}
          emissive={beamColor}
          emissiveIntensity={(0.85 + weight * 1.3) * palette.emissiveScale}
          transparent
          opacity={Math.min(0.92, (isLight ? 0.34 : 0.2) + weight * 0.85)}
          roughness={0.22}
        />
      </mesh>

      {Array.from({ length: orbCount }).map((_, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            orbRefs.current[idx] = el;
          }}
        >
          <sphereGeometry
            args={[qkvMode ? 0.075 + weight * 0.05 : 0.05 + weight * 0.045, 12, 12]}
          />
          <meshBasicMaterial
            color={qkvMode ? (isLight ? '#059669' : '#6ee7b7') : isLight ? beamColor : '#ffffff'}
          />
        </mesh>
      ))}

      {isPrimary && (
        <Html
          position={[midPoint.x, midPoint.y + 0.25, midPoint.z]}
          center
          style={{ pointerEvents: 'none' }}
        >
          <div
            className="whitespace-nowrap rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold shadow-sm backdrop-blur-md"
            style={{
              borderColor: `${beamColor}80`,
              backgroundColor: isLight ? 'rgba(255, 255, 255, 0.94)' : 'rgba(7, 11, 20, 0.9)',
              color: isLight ? '#0f172a' : qkvMode ? '#6ee7b7' : '#e2e8f0',
            }}
          >
            {qkvMode ? `V × ${Math.round(weight * 100)}%` : `${Math.round(weight * 100)}%`}
          </div>
        </Html>
      )}
    </group>
  );
}

function AnimatedTokenNode({
  token,
  targetPos,
  step,
  isSelected,
  isHovered,
  attentionWeight,
  qkvMode,
  showPosWaves,
  eli12,
  theme,
  t,
  onSelect,
  onHover,
}: {
  token: TokenAnalysis;
  targetPos: [number, number, number];
  step: BrainStep;
  isSelected: boolean;
  isHovered: boolean;
  attentionWeight: number;
  qkvMode: boolean;
  showPosWaves: boolean;
  eli12: boolean;
  theme: ThemeMode;
  t: TranslationBundle;
  onSelect: () => void;
  onHover: (hovered: boolean) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const queryRingRef = useRef<THREE.Mesh>(null);

  const palette = SCENE_THEMES[theme];
  const isLight = theme === 'light';
  const clusterMeta = SEMANTIC_CLUSTERS[token.cluster];
  const color = clusterMeta.color;

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();

    if (groupRef.current) {
      const bobY = Math.sin(t * 1.7 + token.index * 0.7) * 0.065;
      groupRef.current.position.x = THREE.MathUtils.damp(
        groupRef.current.position.x,
        targetPos[0],
        5.5,
        dt
      );
      groupRef.current.position.y = THREE.MathUtils.damp(
        groupRef.current.position.y,
        targetPos[1] + bobY,
        5.5,
        dt
      );
      groupRef.current.position.z = THREE.MathUtils.damp(
        groupRef.current.position.z,
        targetPos[2],
        5.5,
        dt
      );
    }

    if (coreRef.current) {
      const targetScale = isSelected
        ? 1.22
        : isHovered
          ? 1.14
          : step === 'attention'
            ? 0.92 + attentionWeight * 0.45
            : 1.0;
      const next = THREE.MathUtils.damp(coreRef.current.scale.x, targetScale, 8, dt);
      coreRef.current.scale.setScalar(next);

      if (step === 'embed') {
        coreRef.current.rotation.y += dt * 0.55;
        coreRef.current.rotation.x += dt * 0.25;
      } else {
        coreRef.current.rotation.y = THREE.MathUtils.damp(coreRef.current.rotation.y, 0, 6, dt);
        coreRef.current.rotation.x = THREE.MathUtils.damp(coreRef.current.rotation.x, 0, 6, dt);
      }
    }

    if (queryRingRef.current) {
      queryRingRef.current.rotation.z = t * 1.4;
    }
  });

  const isKeyMatch = step === 'attention' && qkvMode && !isSelected && attentionWeight >= 0.09;
  const activeColor =
    step === 'attention' && qkvMode && isSelected
      ? palette.cyan
      : isKeyMatch
        ? palette.amber
        : color;

  const emissiveIntensity =
    (isSelected
      ? 1.3
      : isHovered
        ? 0.95
        : step === 'attention'
          ? 0.22 + attentionWeight * 1.25
          : 0.5) * palette.emissiveScale;

  return (
    <group ref={groupRef} position={targetPos}>
      <mesh
        ref={coreRef}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
          onHover(true);
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
          onHover(false);
        }}
      >
        {step === 'embed' ? (
          <octahedronGeometry args={[0.36, 0]} />
        ) : (
          <boxGeometry args={[0.92, 0.54, 0.28]} />
        )}
        <meshStandardMaterial
          color={activeColor}
          emissive={activeColor}
          emissiveIntensity={emissiveIntensity}
          roughness={0.22}
          metalness={isLight ? 0.16 : 0.42}
          transparent
          opacity={step === 'attention' && !isSelected && attentionWeight < 0.06 ? 0.55 : 0.95}
        />
      </mesh>

      {step === 'tokenize' && showPosWaves && (
        <PositionalWaveRing
          posIndex={token.index}
          peVector={token.positionalEncoding}
          color={isSelected ? palette.cyan : palette.violet}
          highlighted={isSelected || isHovered}
          theme={theme}
        />
      )}

      {step === 'attention' && isSelected && (
        <group rotation={[Math.PI / 2, 0, 0]}>
          <mesh ref={queryRingRef}>
            <torusGeometry args={[0.72, 0.032, 12, 40]} />
            <meshBasicMaterial color={palette.cyan} />
          </mesh>
          <mesh>
            <ringGeometry args={[0.78, 0.96, 36]} />
            <meshBasicMaterial
              color={palette.cyan}
              transparent
              opacity={0.22}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      )}

      {isKeyMatch && (
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.35, 0]}>
          <ringGeometry args={[0.45, 0.56 + attentionWeight * 0.3, 32]} />
          <meshBasicMaterial
            color={palette.amber}
            transparent
            opacity={0.35 + attentionWeight * 0.6}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      <Html
        position={[0, step === 'embed' ? 0.62 : -0.62, 0.12]}
        center
        style={{ pointerEvents: 'none' }}
      >
        <div className="flex flex-col items-center gap-0.5 select-none">
          <div
            className={`whitespace-nowrap rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold backdrop-blur-md transition-all ${
              isSelected
                ? isLight
                  ? 'border border-sky-400 bg-sky-50 text-sky-900 shadow-sm'
                  : 'border border-cyan-400/80 bg-cyan-950/90 text-cyan-100 shadow-[0_0_16px_rgba(34,211,238,0.45)]'
                : isKeyMatch
                  ? isLight
                    ? 'border border-amber-400 bg-amber-50 text-amber-900'
                    : 'border border-amber-400/70 bg-amber-950/85 text-amber-200'
                  : isLight
                    ? 'border border-slate-200 bg-white/92 text-slate-800 shadow-xs'
                    : 'border border-slate-700/70 bg-[#080d18]/88 text-slate-200'
            }`}
          >
            {token.text}
          </div>

          {step === 'tokenize' && (
            <div className="flex items-center gap-1 font-mono text-[9px]">
              <span
                className={`rounded px-1 py-0.5 ${
                  isLight ? 'bg-sky-100 text-sky-800' : 'bg-slate-800/90 text-cyan-300'
                }`}
              >
                #{token.tokenId}
              </span>
              <span
                className={`rounded px-1 py-0.5 ${
                  isLight ? 'bg-violet-100 text-violet-800' : 'bg-violet-950/90 text-violet-300'
                }`}
              >
                p{token.index}
              </span>
            </div>
          )}

          {step === 'attention' && qkvMode && isSelected && (
            <div
              className={`mt-0.5 whitespace-nowrap rounded-full border px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider ${
                isLight
                  ? 'border-sky-400 bg-sky-100 text-sky-800'
                  : 'border-cyan-400/70 bg-cyan-500/20 text-cyan-200'
              }`}
            >
              {eli12 ? t.brain.queryBadgeEli12 : t.brain.queryBadge}
            </div>
          )}

          {isKeyMatch && (
            <div
              className={`mt-0.5 whitespace-nowrap rounded-full border px-1.5 py-0.5 font-mono text-[9px] font-semibold ${
                isLight
                  ? 'border-amber-400 bg-amber-100 text-amber-900'
                  : 'border-amber-400/60 bg-amber-500/20 text-amber-200'
              }`}
            >
              K · {Math.round(attentionWeight * 100)}%
            </div>
          )}
        </div>
      </Html>
    </group>
  );
}

function EmbeddingSpaceBackdrop({
  analysis,
  focusIndex,
  eli12,
  theme,
  t,
}: {
  analysis: SentenceAnalysis;
  focusIndex: number;
  eli12: boolean;
  theme: ThemeMode;
  t: TranslationBundle;
}) {
  const palette = SCENE_THEMES[theme];
  const isLight = theme === 'light';

  const activeClusters = useMemo(() => {
    const present = new Set<SemanticClusterId>();
    for (const t of analysis.tokens) {
      present.add(t.cluster);
    }
    return Array.from(present).map((id) => SEMANTIC_CLUSTERS[id]);
  }, [analysis]);

  const neighborLines = useMemo(() => {
    const focused = analysis.tokens[focusIndex];
    if (!focused) return [];
    const fVec = new THREE.Vector3(...focused.embedding3D);

    return analysis.tokens
      .filter((t) => t.index !== focusIndex)
      .map((t) => {
        const tVec = new THREE.Vector3(...t.embedding3D);
        return { token: t, dist: fVec.distanceTo(tVec), pos: tVec };
      })
      .sort((a, b) => a.dist - b.dist)
      .slice(0, 3)
      .map((item) => ({
        id: item.token.index,
        points: [fVec, item.pos],
      }));
  }, [analysis, focusIndex]);

  return (
    <group>
      <Line
        points={[
          [-5.5, 0, 0],
          [5.5, 0, 0],
        ]}
        color={palette.axisLine}
        lineWidth={1}
        transparent
        opacity={0.45}
      />
      <Line
        points={[
          [0, -3.5, 0],
          [0, 3.8, 0],
        ]}
        color={palette.axisLine}
        lineWidth={1}
        transparent
        opacity={0.45}
      />
      <Line
        points={[
          [0, 0, -5],
          [0, 0, 5],
        ]}
        color={palette.axisLine}
        lineWidth={1}
        transparent
        opacity={0.45}
      />

      <Html position={[5.8, 0, 0]} center style={{ pointerEvents: 'none' }}>
        <span className="font-mono text-[9px] uppercase tracking-widest text-slate-500">
          {eli12 ? t.brain.axes.xEli12 : t.brain.axes.x}
        </span>
      </Html>
      <Html position={[0, 4.1, 0]} center style={{ pointerEvents: 'none' }}>
        <span className="font-mono text-[9px] uppercase tracking-widest text-slate-500">
          {eli12 ? t.brain.axes.yEli12 : t.brain.axes.y}
        </span>
      </Html>
      <Html position={[0, 0, 5.2]} center style={{ pointerEvents: 'none' }}>
        <span className="font-mono text-[9px] uppercase tracking-widest text-slate-500">
          {eli12 ? t.brain.axes.zEli12 : t.brain.axes.z}
        </span>
      </Html>

      {activeClusters.map((cluster) => (
        <group key={cluster.id} position={cluster.center}>
          <mesh>
            <icosahedronGeometry args={[1.55, 1]} />
            <meshBasicMaterial
              color={cluster.color}
              wireframe
              transparent
              opacity={isLight ? 0.22 : 0.14}
            />
          </mesh>
          <mesh>
            <sphereGeometry args={[1.45, 24, 24]} />
            <meshBasicMaterial
              color={cluster.color}
              transparent
              opacity={isLight ? 0.08 : 0.05}
              depthWrite={false}
            />
          </mesh>
          <Html position={[0, 1.75, 0]} center style={{ pointerEvents: 'none' }}>
            <div
              className="whitespace-nowrap rounded-full border px-2 py-0.5 font-display text-[10px] font-semibold tracking-wide backdrop-blur-sm"
              style={{
                borderColor: `${cluster.color}55`,
                backgroundColor: isLight ? 'rgba(255, 255, 255, 0.88)' : 'rgba(6, 10, 18, 0.72)',
                color: isLight ? '#1e293b' : cluster.color,
              }}
            >
              {eli12
                ? t.brain.clusters[cluster.id].eli12
                : t.brain.clusters[cluster.id].label}
            </div>
          </Html>
        </group>
      ))}

      {neighborLines.map((line) => (
        <Line
          key={line.id}
          points={line.points}
          color={palette.cyan}
          lineWidth={1.4}
          dashed
          dashSize={0.18}
          gapSize={0.14}
          transparent
          opacity={0.62}
        />
      ))}
    </group>
  );
}

export function InsideBrainScene({
  analysis,
  step,
  selectedIndex,
  hoveredIndex,
  activeHead,
  qkvMode,
  showPosWaves,
  eli12,
  theme,
  t,
  onSelectToken,
  onHoverToken,
}: InsideBrainSceneProps) {
  const palette = SCENE_THEMES[theme];
  const tokens = analysis.tokens;
  const count = tokens.length;
  const safeSelected = Math.max(0, Math.min(selectedIndex, count - 1));
  const focusIdx = hoveredIndex !== null ? hoveredIndex : safeSelected;

  const tokenPositions = useMemo<Array<[number, number, number]>>(() => {
    const linearSpacing = count > 12 ? 1.12 : 1.3;
    const xOffset = -((count - 1) * linearSpacing) / 2;

    return tokens.map((tok, i) => {
      if (step === 'tokenize') {
        return [xOffset + i * linearSpacing, 0.15, 0];
      }
      if (step === 'embed') {
        return tok.embedding3D;
      }
      const frac = count > 1 ? i / (count - 1) : 0.5;
      const angle = (frac - 0.5) * Math.PI * 0.92;
      const radiusX = Math.min(6.6, 3.4 + count * 0.28);
      const radiusZ = 3.1;
      return [Math.sin(angle) * radiusX, -0.4, -Math.cos(angle) * radiusZ + 2.0];
    });
  }, [tokens, count, step]);

  const activeWeights = useMemo(
    () => getAttentionWeightsForToken(analysis, focusIdx, activeHead),
    [analysis, focusIdx, activeHead]
  );

  const carrierWavePoints = useMemo(() => {
    if (step !== 'tokenize' || !showPosWaves) return [];
    const pts: THREE.Vector3[] = [];
    const width = Math.max(8, count * 1.24);
    for (let i = 0; i <= 120; i++) {
      const u = i / 120;
      const x = (u - 0.5) * width;
      const y = -1.45 + Math.sin(u * Math.PI * 6) * 0.28 * Math.cos(u * Math.PI * 1.5);
      pts.push(new THREE.Vector3(x, y, 0));
    }
    return pts;
  }, [step, showPosWaves, count]);

  const attentionBeams = useMemo(() => {
    if (step !== 'attention') return [];
    const queryPos = tokenPositions[focusIdx];
    if (!queryPos) return [];

    if (activeHead !== 'all') {
      const headColor = ATTENTION_HEADS[activeHead].color;
      const weights = analysis.attention[activeHead][focusIdx] ?? [];
      const ranked = weights
        .map((w, idx) => ({ idx, weight: w }))
        .filter((item) => item.idx !== focusIdx && item.weight >= 0.065)
        .sort((a, b) => b.weight - a.weight)
        .slice(0, 6);

      return ranked.map((item, rankIdx) => ({
        key: `${activeHead}-${focusIdx}-${item.idx}`,
        queryPos,
        keyPos: tokenPositions[item.idx],
        weight: item.weight,
        color: headColor,
        isPrimary: rankIdx < 2 && item.weight >= 0.14,
        headOffset: 0,
      }));
    }

    const headIds: Array<'grammar' | 'pronoun' | 'proximity'> = [
      'grammar',
      'pronoun',
      'proximity',
    ];
    const beams: Array<{
      key: string;
      queryPos: [number, number, number];
      keyPos: [number, number, number];
      weight: number;
      color: string;
      isPrimary: boolean;
      headOffset: number;
    }> = [];

    headIds.forEach((hId, hIdx) => {
      const weights = analysis.attention[hId][focusIdx] ?? [];
      const top = weights
        .map((w, idx) => ({ idx, weight: w }))
        .filter((item) => item.idx !== focusIdx && item.weight >= 0.12)
        .sort((a, b) => b.weight - a.weight)
        .slice(0, 2);

      top.forEach((item, rIdx) => {
        beams.push({
          key: `${hId}-${focusIdx}-${item.idx}`,
          queryPos,
          keyPos: tokenPositions[item.idx],
          weight: item.weight,
          color: ATTENTION_HEADS[hId].color,
          isPrimary: rIdx === 0 && item.weight >= 0.22,
          headOffset: hIdx - 1,
        });
      });
    });

    return beams;
  }, [step, analysis, focusIdx, activeHead, tokenPositions]);

  return (
    <group>
      {step === 'tokenize' && showPosWaves && carrierWavePoints.length > 0 && (
        <Line
          points={carrierWavePoints}
          color={palette.violet}
          lineWidth={1.6}
          transparent
          opacity={0.48}
        />
      )}

      {step === 'embed' && (
        <EmbeddingSpaceBackdrop
          analysis={analysis}
          focusIndex={focusIdx}
          eli12={eli12}
          theme={theme}
          t={t}
        />
      )}

      {step === 'attention' &&
        attentionBeams.map((beam) => (
          <SelfAttentionArc
            key={beam.key}
            queryPos={beam.queryPos}
            keyPos={beam.keyPos}
            weight={beam.weight}
            color={beam.color}
            qkvMode={qkvMode}
            isPrimary={beam.isPrimary}
            theme={theme}
            headOffset={beam.headOffset}
          />
        ))}

      {step === 'attention' && tokenPositions.length > 1 && (
        <Line
          points={tokenPositions.map(([x, y, z]) => [x, y - 0.38, z])}
          color={palette.railNeutral}
          lineWidth={1.4}
          transparent
          opacity={0.75}
        />
      )}

      {tokens.map((tok, idx) => (
        <AnimatedTokenNode
          key={`${analysis.id}-${idx}`}
          token={tok}
          targetPos={tokenPositions[idx]}
          step={step}
          isSelected={idx === safeSelected}
          isHovered={idx === hoveredIndex}
          attentionWeight={activeWeights[idx] ?? 0}
          qkvMode={qkvMode}
          showPosWaves={showPosWaves}
          eli12={eli12}
          theme={theme}
          t={t}
          onSelect={() => onSelectToken(idx)}
          onHover={(h) => onHoverToken(h ? idx : null)}
        />
      ))}
    </group>
  );
}
