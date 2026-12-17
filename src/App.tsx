import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { MousePointerClick } from 'lucide-react';
import { RNN_SCENARIOS } from './data/rnnPresets';
import {
  BRAIN_PRESETS,
  analyzeSentence,
  type AttentionHeadId,
  type BrainPreset,
} from './data/transformerEngine';
import {
  GENERATION_PROMPTS,
  computeSamplingDistribution,
  sampleFromCandidates,
  type ComputedCandidate,
  type GenerationPrompt,
} from './data/generationEngine';
import {
  SceneEnvironment,
  type ActiveModule,
  type BrainStep,
  type RnnViewMode,
} from './scenes/SceneEnvironment';
import { RnnVsTransformerScene } from './scenes/RnnVsTransformerScene';
import { InsideBrainScene } from './scenes/InsideBrainScene';
import { TextGenerationScene } from './scenes/TextGenerationScene';
import { TopNavBar } from './components/TopNavBar';
import { GlossaryDrawer } from './components/GlossaryTooltip';
import { RaceHud } from './components/RaceHud';
import { BrainHud } from './components/BrainHud';
import { GenerateHud, type GeneratedTokenEntry } from './components/GenerateHud';
import { CanvasErrorBoundary } from './components/CanvasErrorBoundary';

interface HistoryEntry {
  nodeId: string;
  tokenEntry: GeneratedTokenEntry;
}

export default function App() {
  // Global Navigation & Modes
  const [activeModule, setActiveModule] = useState<ActiveModule>('race');
  const [eli12, setEli12] = useState(false);
  const [glossaryOpen, setGlossaryOpen] = useState(false);
  const [resetCameraNonce, setResetCameraNonce] = useState(0);

  // ==================== MODULE 1: RNN vs TRANSFORMER RACE ====================
  const [raceScenarioId, setRaceScenarioId] = useState(RNN_SCENARIOS[0].id);
  const [rnnMode, setRnnMode] = useState<RnnViewMode>('side-by-side');
  const [rnnProgress, setRnnProgress] = useState(0);
  const [raceHasStarted, setRaceHasStarted] = useState(false);
  const [racePlaying, setRacePlaying] = useState(false);
  const [raceSpeed, setRaceSpeed] = useState(1);

  const raceScenario = useMemo(
    () => RNN_SCENARIOS.find((s) => s.id === raceScenarioId) ?? RNN_SCENARIOS[0],
    [raceScenarioId]
  );

  // Auto-kickoff the live race shortly after initial load for an immediate "Aha!" landing
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setRaceHasStarted(true);
      setRacePlaying(true);
    }, 700);
    return () => window.clearTimeout(timer);
  }, []);

  // Smooth requestAnimationFrame driver for RNN sequential progress
  useEffect(() => {
    if (!racePlaying || activeModule !== 'race') return;
    let rafId = 0;
    let lastTime = performance.now();
    const maxStep = raceScenario.words.length - 1;

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.06);
      lastTime = now;
      setRnnProgress((prev) => {
        const next = prev + dt * 1.85 * raceSpeed;
        if (next >= maxStep) {
          setRacePlaying(false);
          return maxStep;
        }
        return next;
      });
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [racePlaying, activeModule, raceSpeed, raceScenario.words.length]);

  const handleToggleRacePlay = useCallback(() => {
    const maxStep = raceScenario.words.length - 1;
    if (racePlaying) {
      setRacePlaying(false);
      return;
    }
    if (rnnProgress >= maxStep - 0.05) {
      setRnnProgress(0);
    }
    setRaceHasStarted(true);
    setRacePlaying(true);
  }, [racePlaying, rnnProgress, raceScenario.words.length]);

  const handleResetRace = useCallback(() => {
    setRacePlaying(false);
    setRaceHasStarted(false);
    setRnnProgress(0);
  }, []);

  const handleSelectRaceScenario = useCallback((id: string) => {
    setRaceScenarioId(id);
    setRnnProgress(0);
    setRaceHasStarted(true);
    setRacePlaying(true);
  }, []);

  const handleScrubRace = useCallback((val: number) => {
    setRacePlaying(false);
    setRaceHasStarted(true);
    setRnnProgress(val);
  }, []);

  // ==================== MODULE 2: INSIDE THE BRAIN ====================
  const [brainStep, setBrainStep] = useState<BrainStep>('attention');
  const [activePresetId, setActivePresetId] = useState<string | null>(
    BRAIN_PRESETS[0].id
  );
  const [brainAnalysis, setBrainAnalysis] = useState(() =>
    analyzeSentence(BRAIN_PRESETS[0].sentence, BRAIN_PRESETS[0])
  );
  const [selectedTokenIndex, setSelectedTokenIndex] = useState(
    () => analyzeSentence(BRAIN_PRESETS[0].sentence, BRAIN_PRESETS[0]).defaultFocusIndex
  );
  const [hoveredTokenIndex, setHoveredTokenIndex] = useState<number | null>(null);
  const [activeHead, setActiveHead] = useState<AttentionHeadId>(
    BRAIN_PRESETS[0].defaultHead
  );
  const [qkvMode, setQkvMode] = useState(true);
  const [showPosWaves, setShowPosWaves] = useState(true);

  const handleSelectBrainPreset = useCallback((preset: BrainPreset) => {
    const nextAnalysis = analyzeSentence(preset.sentence, preset);
    setActivePresetId(preset.id);
    setBrainAnalysis(nextAnalysis);
    setSelectedTokenIndex(nextAnalysis.defaultFocusIndex);
    setHoveredTokenIndex(null);
    setActiveHead(preset.defaultHead);
  }, []);

  const handleSubmitCustomSentence = useCallback((sentence: string) => {
    const nextAnalysis = analyzeSentence(sentence);
    setActivePresetId(null);
    setBrainAnalysis(nextAnalysis);
    setSelectedTokenIndex(nextAnalysis.defaultFocusIndex);
    setHoveredTokenIndex(null);
    setActiveHead(nextAnalysis.defaultHead);
  }, []);

  // ==================== MODULE 3: TEXT GENERATION ====================
  const [genPrompt, setGenPrompt] = useState<GenerationPrompt>(GENERATION_PROMPTS[0]);
  const [currentNodeId, setCurrentNodeId] = useState(GENERATION_PROMPTS[0].rootNodeId);
  const [genHistory, setGenHistory] = useState<HistoryEntry[]>([]);
  const [temperature, setTemperature] = useState(0.85);
  const [topP, setTopP] = useState(0.9);
  const [isRolling, setIsRolling] = useState(false);
  const [autoGenerate, setAutoGenerate] = useState(false);
  const [rollingHighlightIdx, setRollingHighlightIdx] = useState<number | null>(null);
  const [winnerIdx, setWinnerIdx] = useState<number | null>(null);
  const [launchToken, setLaunchToken] = useState<{
    text: string;
    fromIdx: number;
    nonce: number;
  } | null>(null);

  const rollTimersRef = useRef<number[]>([]);

  const clearRollTimers = useCallback(() => {
    rollTimersRef.current.forEach((id) => window.clearTimeout(id));
    rollTimersRef.current = [];
  }, []);

  useEffect(() => clearRollTimers, [clearRollTimers]);

  const { candidates, nucleusCount, entropyBits } = useMemo(
    () => computeSamplingDistribution(currentNodeId, temperature, topP),
    [currentNodeId, temperature, topP]
  );

  const commitChosenCandidate = useCallback(
    (chosen: ComputedCandidate, chosenIdx: number) => {
      setWinnerIdx(chosenIdx);
      setRollingHighlightIdx(null);
      setLaunchToken((prev) => ({
        text: chosen.token,
        fromIdx: chosenIdx,
        nonce: (prev?.nonce ?? 0) + 1,
      }));

      const finishTimer = window.setTimeout(() => {
        setGenHistory((prev) => [
          ...prev,
          {
            nodeId: currentNodeId,
            tokenEntry: {
              token: chosen.token,
              probWhenChosen: chosen.renormProb > 0 ? chosen.renormProb : chosen.rawProb,
              vibe: chosen.vibe,
            },
          },
        ]);
        setCurrentNodeId(chosen.nextNodeId ?? 'restart_pool');
        setWinnerIdx(null);
        setIsRolling(false);
      }, 420);

      rollTimersRef.current.push(finishTimer);
    },
    [currentNodeId]
  );

  const handleRollNext = useCallback(() => {
    if (isRolling) return;
    clearRollTimers();
    setIsRolling(true);

    const activeIndices = candidates
      .map((c, idx) => (c.inNucleus ? idx : -1))
      .filter((i) => i >= 0);

    const chosen = sampleFromCandidates(candidates);
    const chosenIdx = Math.max(
      0,
      candidates.findIndex((c) => c.token === chosen.token)
    );

    // Quick tactile roulette flash across surviving nucleus pillars
    const flashes = Math.min(6, Math.max(3, activeIndices.length + 1));
    for (let step = 0; step < flashes; step++) {
      const tId = window.setTimeout(() => {
        const highlight = activeIndices[step % activeIndices.length] ?? 0;
        setRollingHighlightIdx(highlight);
      }, step * 68);
      rollTimersRef.current.push(tId);
    }

    const landTimer = window.setTimeout(() => {
      commitChosenCandidate(chosen, chosenIdx);
    }, flashes * 68 + 40);
    rollTimersRef.current.push(landTimer);
  }, [isRolling, clearRollTimers, candidates, commitChosenCandidate]);

  const handleManualPickCandidate = useCallback(
    (idx: number) => {
      if (isRolling) return;
      const cand = candidates[idx];
      if (!cand) return;
      clearRollTimers();
      setIsRolling(true);
      commitChosenCandidate(cand, idx);
    },
    [isRolling, candidates, clearRollTimers, commitChosenCandidate]
  );

  // Auto-Generate loop
  useEffect(() => {
    if (!autoGenerate || activeModule !== 'generate') return;
    if (genHistory.length >= 14) {
      setAutoGenerate(false);
      return;
    }
    if (isRolling) return;

    const timer = window.setTimeout(() => {
      handleRollNext();
    }, 950);
    return () => window.clearTimeout(timer);
  }, [autoGenerate, activeModule, isRolling, genHistory.length, handleRollNext]);

  // Stop auto-generation cleanly when switching modules
  const handleSelectModule = useCallback(
    (mod: ActiveModule) => {
      if (mod !== 'generate') {
        setAutoGenerate(false);
      }
      setActiveModule(mod);
    },
    []
  );

  const handleSelectGenPrompt = useCallback(
    (p: GenerationPrompt) => {
      clearRollTimers();
      setAutoGenerate(false);
      setIsRolling(false);
      setRollingHighlightIdx(null);
      setWinnerIdx(null);
      setGenPrompt(p);
      setCurrentNodeId(p.rootNodeId);
      setGenHistory([]);
    },
    [clearRollTimers]
  );

  const handleUndoGen = useCallback(() => {
    if (genHistory.length === 0 || isRolling) return;
    const last = genHistory[genHistory.length - 1];
    setCurrentNodeId(last.nodeId);
    setGenHistory((prev) => prev.slice(0, -1));
  }, [genHistory, isRolling]);

  const handleResetGen = useCallback(() => {
    clearRollTimers();
    setAutoGenerate(false);
    setIsRolling(false);
    setRollingHighlightIdx(null);
    setWinnerIdx(null);
    setCurrentNodeId(genPrompt.rootNodeId);
    setGenHistory([]);
  }, [clearRollTimers, genPrompt.rootNodeId]);

  const generatedTokens = useMemo(
    () => genHistory.map((h) => h.tokenEntry),
    [genHistory]
  );

  // Keyboard shortcuts: 1/2/3 to switch modules, Space to play/pause race or roll next token
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === '1') handleSelectModule('race');
      else if (e.key === '2') handleSelectModule('brain');
      else if (e.key === '3') handleSelectModule('generate');
      else if (e.code === 'Space') {
        if (activeModule === 'race') {
          e.preventDefault();
          handleToggleRacePlay();
        } else if (activeModule === 'generate') {
          e.preventDefault();
          handleRollNext();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeModule, handleSelectModule, handleToggleRacePlay, handleRollNext]);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#05070c] select-none">
      {/* Subtle Ambient Background Radial Glow */}
      <div
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(circle at 50% 30%, rgba(34,211,238,0.08) 0%, rgba(167,139,250,0.04) 36%, rgba(5,7,12,0) 70%)',
        }}
      />

      {/* Full-Viewport Interactive 60fps 3D WebGL Canvas */}
      <div className="fixed inset-0 z-10">
        <CanvasErrorBoundary>
          <Canvas
            dpr={[1, 2]}
            camera={{ position: [-2.25, 2.2, 16.6], fov: 44, near: 0.1, far: 120 }}
            gl={{ antialias: true, powerPreference: 'high-performance' }}
          >
            <SceneEnvironment
              activeModule={activeModule}
              brainStep={brainStep}
              rnnMode={rnnMode}
              resetCameraNonce={resetCameraNonce}
            />

            {activeModule === 'race' && (
              <RnnVsTransformerScene
                scenario={raceScenario}
                mode={rnnMode}
                rnnProgress={rnnProgress}
                hasStarted={raceHasStarted}
                eli12={eli12}
              />
            )}

            {activeModule === 'brain' && (
              <InsideBrainScene
                analysis={brainAnalysis}
                step={brainStep}
                selectedIndex={selectedTokenIndex}
                hoveredIndex={hoveredTokenIndex}
                activeHead={activeHead}
                qkvMode={qkvMode}
                showPosWaves={showPosWaves}
                eli12={eli12}
                onSelectToken={setSelectedTokenIndex}
                onHoverToken={setHoveredTokenIndex}
              />
            )}

            {activeModule === 'generate' && (
              <TextGenerationScene
                candidates={candidates}
                nucleusCount={nucleusCount}
                topP={topP}
                rollingHighlightIdx={rollingHighlightIdx}
                winnerIdx={winnerIdx}
                launchToken={launchToken}
                eli12={eli12}
                onClickCandidate={handleManualPickCandidate}
              />
            )}
          </Canvas>
        </CanvasErrorBoundary>
      </div>

      {/* Top Navigation & Global Controls */}
      <TopNavBar
        activeModule={activeModule}
        onSelectModule={handleSelectModule}
        eli12={eli12}
        onToggleEli12={() => setEli12((v) => !v)}
        onResetCamera={() => setResetCameraNonce((n) => n + 1)}
        onOpenGlossary={() => setGlossaryOpen(true)}
      />

      {/* Active Module Floating HUD */}
      {activeModule === 'race' && (
        <RaceHud
          scenario={raceScenario}
          onSelectScenario={handleSelectRaceScenario}
          mode={rnnMode}
          onChangeMode={setRnnMode}
          rnnProgress={rnnProgress}
          isPlaying={racePlaying}
          hasStarted={raceHasStarted}
          speed={raceSpeed}
          eli12={eli12}
          onTogglePlay={handleToggleRacePlay}
          onReset={handleResetRace}
          onScrub={handleScrubRace}
          onChangeSpeed={setRaceSpeed}
        />
      )}

      {activeModule === 'brain' && (
        <BrainHud
          analysis={brainAnalysis}
          activePresetId={activePresetId}
          step={brainStep}
          selectedIndex={selectedTokenIndex}
          activeHead={activeHead}
          qkvMode={qkvMode}
          showPosWaves={showPosWaves}
          eli12={eli12}
          onSelectStep={setBrainStep}
          onSelectPreset={handleSelectBrainPreset}
          onSubmitCustomSentence={handleSubmitCustomSentence}
          onSelectToken={setSelectedTokenIndex}
          onSelectHead={setActiveHead}
          onToggleQkv={() => setQkvMode((v) => !v)}
          onTogglePosWaves={() => setShowPosWaves((v) => !v)}
        />
      )}

      {activeModule === 'generate' && (
        <GenerateHud
          prompt={genPrompt}
          generatedTokens={generatedTokens}
          candidates={candidates}
          nucleusCount={nucleusCount}
          entropyBits={entropyBits}
          temperature={temperature}
          topP={topP}
          isRolling={isRolling}
          autoGenerate={autoGenerate}
          eli12={eli12}
          onSelectPrompt={handleSelectGenPrompt}
          onChangeTemperature={setTemperature}
          onChangeTopP={setTopP}
          onRollNext={handleRollNext}
          onToggleAuto={() => setAutoGenerate((v) => !v)}
          onUndo={handleUndoGen}
          onReset={handleResetGen}
        />
      )}

      {/* Subtle Orbit Hint (Desktop Bottom Right) */}
      <div className="pointer-events-none fixed right-4 bottom-4 z-20 hidden xl:flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[10px] text-slate-400 glass-pill">
        <MousePointerClick className="h-3 w-3 text-cyan-400" />
        <span>Drag to orbit · Scroll to zoom</span>
      </div>

      {/* Glossary Slide-Over Field Guide */}
      <GlossaryDrawer
        open={glossaryOpen}
        onClose={() => setGlossaryOpen(false)}
        eli12={eli12}
        onToggleEli12={() => setEli12((v) => !v)}
      />
    </div>
  );
}
