import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, Line } from '@react-three/drei';
import * as THREE from 'three';
import type { ComputedCandidate } from '../data/generationEngine';

interface TextGenerationSceneProps {
  candidates: ComputedCandidate[];
  nucleusCount: number;
  topP: number;
  rollingHighlightIdx: number | null;
  winnerIdx: number | null;
  launchToken: { text: string; fromIdx: number; nonce: number } | null;
  eli12: boolean;
  onClickCandidate: (idx: number) => void;
}

const VIBE_COLORS: Record<ComputedCandidate['vibe'], string> = {
  safe: '#22d3ee',
  creative: '#a78bfa',
  wild: '#f59e0b',
};

/**
 * Translucent rotating Transformer Decoder Core behind the probability pillars.
 */
function DecoderCorePrism({ pulseActive }: { pulseActive: boolean }) {
  const outerRef = useRef<THREE.Mesh>(null);
  const innerRef = useRef<THREE.Mesh>(null);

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
          color="#22d3ee"
          emissive="#22d3ee"
          emissiveIntensity={pulseActive ? 1.3 : 0.45}
          wireframe
          transparent
          opacity={pulseActive ? 0.65 : 0.28}
        />
      </mesh>
      <mesh ref={innerRef}>
        <icosahedronGeometry args={[0.72, 0]} />
        <meshStandardMaterial
          color={pulseActive ? '#34d399' : '#a78bfa'}
          emissive={pulseActive ? '#34d399' : '#a78bfa'}
          emissiveIntensity={pulseActive ? 1.8 : 0.75}
          roughness={0.18}
          metalness={0.5}
          transparent
          opacity={0.78}
        />
      </mesh>
      <Html position={[0, 2.0, 0]} center style={{ pointerEvents: 'none' }}>
        <div className="whitespace-nowrap rounded-full border border-cyan-400/25 bg-[#070d19]/75 px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-widest text-cyan-300/80 backdrop-blur-sm">
          Transformer Decoder Head
        </div>
      </Html>
    </group>
  );
}

/**
 * Individual animated glowing 3D probability pillar.
 */
function ProbabilityPillar({
  candidate,
  xPos,
  zPos,
  isRouletteHighlighted,
  isWinner,
  onClick,
}: {
  candidate: ComputedCandidate;
  xPos: number;
  zPos: number;
  isRouletteHighlighted: boolean;
  isWinner: boolean;
  onClick: () => void;
}) {
  const barRef = useRef<THREE.Mesh>(null);
  const capRef = useRef<THREE.Mesh>(null);
  const currentHeight = useRef(0.25);

  const prob = candidate.rawProb;
  const targetHeight = Math.max(0.18, Math.pow(prob, 0.72) * 5.6);
  const baseColor = candidate.inNucleus ? VIBE_COLORS[candidate.vibe] : '#334155';
  const activeColor = isWinner
    ? '#34d399'
    : isRouletteHighlighted
      ? '#ffffff'
      : baseColor;

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    currentHeight.current = THREE.MathUtils.damp(
      currentHeight.current,
      targetHeight,
      9,
      dt
    );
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
      {/* Obsidian Pedestal Plinth */}
      <mesh position={[0, -0.05, 0]}>
        <boxGeometry args={[1.18, 0.1, 1.18]} />
        <meshStandardMaterial
          color={candidate.inNucleus ? '#0f172a' : '#090d16'}
          emissive={isWinner ? '#34d399' : isRouletteHighlighted ? '#22d3ee' : '#000000'}
          emissiveIntensity={isWinner ? 1.2 : isRouletteHighlighted ? 0.8 : 0}
          roughness={0.35}
          metalness={0.6}
        />
      </mesh>

      {/* Main Crystal Pillar */}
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
            emissiveIntensity={isWinner ? 1.8 : isRouletteHighlighted ? 1.4 : 0.62 + prob * 0.8}
            roughness={0.18}
            metalness={0.28}
            transparent
            opacity={0.86}
          />
        ) : (
          <meshStandardMaterial
            color="#1e293b"
            wireframe
            transparent
            opacity={0.38}
          />
        )}
      </mesh>

      {/* Luminous Top Cap Plate */}
      <mesh ref={capRef} position={[0, 1.05, 0]}>
        <boxGeometry args={[0.92, 0.07, 0.92]} />
        <meshBasicMaterial
          color={candidate.inNucleus ? activeColor : '#334155'}
          transparent
          opacity={candidate.inNucleus ? 0.96 : 0.35}
        />
      </mesh>

      {/* Probability Readout Floating Above Pillar */}
      <Html
        position={[0, Math.max(0.8, targetHeight + 0.55), 0]}
        center
        style={{ pointerEvents: 'none' }}
      >
        <div className="flex flex-col items-center select-none">
          <div
            className={`whitespace-nowrap rounded-md px-2 py-0.5 font-mono text-[11px] font-bold backdrop-blur-md transition-colors ${
              isWinner
                ? 'border border-emerald-400 bg-emerald-500/30 text-emerald-100 shadow-[0_0_20px_rgba(52,211,153,0.6)]'
                : candidate.inNucleus
                  ? 'border border-slate-700/80 bg-[#080d1a]/88 text-white'
                  : 'border border-slate-800 bg-[#070a12]/70 text-slate-500 line-through'
            }`}
          >
            {pctText}
          </div>
          {!candidate.inNucleus && (
            <span className="mt-0.5 font-mono text-[8px] font-semibold uppercase tracking-widest text-rose-400/80">
              cut off
            </span>
          )}
        </div>
      </Html>

      {/* Token Label & Raw Logit at Pillar Foot */}
      <Html position={[0, -0.46, 0.62]} center style={{ pointerEvents: 'none' }}>
        <div className="flex flex-col items-center gap-0.5 select-none">
          <div
            className={`whitespace-nowrap rounded-md px-2 py-0.5 font-mono text-xs font-semibold ${
              isWinner
                ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/70'
                : candidate.inNucleus
                  ? 'bg-[#0a1020]/90 text-slate-100 border border-slate-700/70'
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

/**
 * Glowing launched orb that arcs upward when a next token is chosen and appended!
 */
function LaunchedTokenOrb({
  launchToken,
  startPos,
}: {
  launchToken: { text: string; fromIdx: number; nonce: number };
  startPos: [number, number, number];
}) {
  const orbRef = useRef<THREE.Group>(null);
  const progress = useRef(0);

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
        THREE.MathUtils.lerp(startPos[1] + 1.5, 6.2, ease) + Math.sin(p * Math.PI) * 1.1;
      orbRef.current.position.z = THREE.MathUtils.lerp(startPos[2], 1.2, ease);
      const scale = 1.0 - p * 0.35;
      orbRef.current.scale.setScalar(scale);
    }
  });

  return (
    <group ref={orbRef} position={startPos}>
      <mesh>
        <sphereGeometry args={[0.26, 20, 20]} />
        <meshStandardMaterial
          color="#34d399"
          emissive="#34d399"
          emissiveIntensity={2.2}
        />
      </mesh>
      <Html center style={{ pointerEvents: 'none' }}>
        <div className="whitespace-nowrap rounded-full border border-emerald-300 bg-emerald-500/35 px-2.5 py-0.5 font-mono text-xs font-bold text-white shadow-[0_0_24px_#34d399]">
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
  onClickCandidate,
}: TextGenerationSceneProps) {
  const count = candidates.length;
  const spacing = 1.48;
  const xStart = -((count - 1) * spacing) / 2;

  const positions = useMemo(() => {
    return candidates.map((_, idx) => {
      const x = xStart + idx * spacing;
      // Gentle subtle amphitheater curve
      const norm = count > 1 ? (idx / (count - 1)) * 2 - 1 : 0;
      const z = Math.abs(norm) * norm * 0 + (norm * norm) * 1.15 - 0.4;
      return [x, 0, z] as [number, number, number];
    });
  }, [candidates, count, xStart, spacing]);

  // Visual Top-p Cutoff Plane positioned cleanly between last surviving pillar & first cut-off pillar
  const cutoffPlaneX =
    nucleusCount < count
      ? xStart + (nucleusCount - 0.5) * spacing
      : null;

  return (
    <group>
      {/* Rotating Decoder Core behind the chart */}
      <DecoderCorePrism pulseActive={rollingHighlightIdx !== null || winnerIdx !== null} />

      {/* Feeding signal lines from Decoder Core to every surviving pillar */}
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
            color={VIBE_COLORS[cand.vibe]}
            lineWidth={1.2}
            transparent
            opacity={0.22 + cand.rawProb * 0.5}
          />
        );
      })}

      {/* Glowing 3D Probability Pillars */}
      {candidates.map((cand, idx) => (
        <ProbabilityPillar
          key={`pillar-${idx}-${cand.token}`}
          candidate={cand}
          xPos={positions[idx][0]}
          zPos={positions[idx][2]}
          isRouletteHighlighted={rollingHighlightIdx === idx}
          isWinner={winnerIdx === idx}
          onClick={() => onClickCandidate(idx)}
        />
      ))}

      {/* Translucent Top-p Nucleus Cutoff Gate */}
      {cutoffPlaneX !== null && (
        <group position={[cutoffPlaneX, 1.9, 0.1]}>
          <mesh rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[2.9, 4.9]} />
            <meshBasicMaterial
              color="#a78bfa"
              transparent
              opacity={0.14}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
          <Line
            points={[
              [0, -2.45, -1.45],
              [0, 2.45, -1.45],
              [0, 2.45, 1.45],
              [0, -2.45, 1.45],
              [0, -2.45, -1.45],
            ]}
            color="#a78bfa"
            lineWidth={1.6}
            dashed
            dashSize={0.22}
            gapSize={0.14}
            transparent
            opacity={0.78}
          />
          <Html position={[0, 2.75, 0]} center style={{ pointerEvents: 'none' }}>
            <div className="whitespace-nowrap rounded-full border border-violet-400/60 bg-[#120b24]/92 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-violet-200 shadow-[0_0_18px_rgba(167,139,250,0.4)]">
              {eli12
                ? `VIP Cutoff · Top ${Math.round(topP * 100)}%`
                : `Top-p = ${topP.toFixed(2)} Cutoff`}
            </div>
          </Html>
        </group>
      )}

      {/* Launched Token Orb Animation */}
      {launchToken && positions[launchToken.fromIdx] && (
        <LaunchedTokenOrb
          launchToken={launchToken}
          startPos={positions[launchToken.fromIdx]}
        />
      )}
    </group>
  );
}
