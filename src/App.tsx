import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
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
import { GuidedTour } from './components/GuidedTour';
import { TOUR_STEPS } from './data/tourSteps';
import { CanvasErrorBoundary } from './components/CanvasErrorBoundary';
import type { ThemeMode } from './theme';
import {
  getInitialLanguage,
  getLanguageMeta,
  getTranslations,
  saveLanguage,
  type LanguageCode,
} from './i18n';

interface HistoryEntry {
  nodeId: string;
  tokenEntry: GeneratedTokenEntry;
}

const THEME_STORAGE_KEY = 'transformerlens-theme';
const TOUR_DONE_STORAGE_KEY = 'transformerlens-tour-done';

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'dark';
  const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
  if (saved === 'light' || saved === 'dark') return saved;
  return 'dark';
}

export default function App() {
  // Global Navigation, Theme, Language & Tour
  const [activeModule, setActiveModule] = useState<ActiveModule>('race');
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [lang, setLang] = useState<LanguageCode>(getInitialLanguage);
  const [eli12, setEli12] = useState(false);
  const [glossaryOpen, setGlossaryOpen] = useState(false);
  const [resetCameraNonce, setResetCameraNonce] = useState(0);

  // Interactive Arrow Walkthrough Tour (auto-starts gently on first visit)
  const [tourOpen, setTourOpen] = useState(false);
  const [tourStep, setTourStep] = useState(0);

  const t = useMemo(() => getTranslations(lang), [lang]);
  const langMeta = useMemo(() => getLanguageMeta(lang), [lang]);
  const isRtl = langMeta.dir === 'rtl';

  // Sync theme attribute to <html>
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.classList.toggle('dark', theme === 'dark');
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

  // Sync language, RTL direction & page title
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = langMeta.dir;
    document.title = t.meta.pageTitle;
    saveLanguage(lang);
  }, [lang, langMeta.dir, t.meta.pageTitle]);

  // Launch the guided tour gently for first-time visitors
  useEffect(() => {
    if (window.localStorage.getItem(TOUR_DONE_STORAGE_KEY)) return;
    const timer = window.setTimeout(() => {
      setTourStep(0);
      setTourOpen(true);
    }, 900);
    return () => window.clearTimeout(timer);
  }, []);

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

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setRaceHasStarted(true);
      setRacePlaying(true);
    }, 650);
    return () => window.clearTimeout(timer);
  }, []);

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

  const handleSelectModule = useCallback((mod: ActiveModule) => {
    if (mod !== 'generate') {
      setAutoGenerate(false);
    }
    setActiveModule(mod);
  }, []);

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

  // ==================== GUIDED WALKTHROUGH NAVIGATION ====================
  const goToTourStep = useCallback(
    (idx: number) => {
      const clamped = Math.max(0, Math.min(idx, TOUR_STEPS.length - 1));
      const cfg = TOUR_STEPS[clamped];
      setTourStep(clamped);
      handleSelectModule(cfg.module);
      if (cfg.brainStep) {
        setBrainStep(cfg.brainStep);
      }
      if (cfg.module === 'race') {
        setRaceHasStarted(true);
      }
    },
    [handleSelectModule]
  );

  const handleStartTour = useCallback(() => {
    setGlossaryOpen(false);
    setTourOpen(true);
    goToTourStep(0);
  }, [goToTourStep]);

  const handleCloseTour = useCallback(() => {
    setTourOpen(false);
    window.localStorage.setItem(TOUR_DONE_STORAGE_KEY, '1');
  }, []);

  // Keyboard shortcuts: 1/2/3 switch modules, Space plays/rolls (paused during tour)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (tourOpen) return;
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
  }, [tourOpen, activeModule, handleSelectModule, handleToggleRacePlay, handleRollNext]);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[var(--bg-canvas)] select-none">
      {/* Subtle Ambient Background Radial Tint */}
      <div
        className="pointer-events-none fixed inset-0 z-0"
        style={{ background: 'var(--radial-glow)' }}
      />

      {/* Full-Viewport Interactive 60fps 3D WebGL Canvas */}
      <div className="fixed inset-0 z-10">
        <CanvasErrorBoundary
          title={t.error.webglTitle}
          description={t.error.webglDesc}
        >
          <Canvas
            dpr={[1, 2]}
            camera={{ position: [0, 1.9, 15.6], fov: 44, near: 0.1, far: 120 }}
            gl={{ antialias: true, powerPreference: 'high-performance' }}
          >
            <SceneEnvironment
              activeModule={activeModule}
              brainStep={brainStep}
              rnnMode={rnnMode}
              theme={theme}
              resetCameraNonce={resetCameraNonce}
            />

            {activeModule === 'race' && (
              <RnnVsTransformerScene
                scenario={raceScenario}
                mode={rnnMode}
                rnnProgress={rnnProgress}
                hasStarted={raceHasStarted}
                eli12={eli12}
                theme={theme}
                t={t}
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
                theme={theme}
                t={t}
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
                theme={theme}
                t={t}
                onClickCandidate={handleManualPickCandidate}
              />
            )}
          </Canvas>
        </CanvasErrorBoundary>
      </div>

      {/* Minimal Top Navigation */}
      <TopNavBar
        activeModule={activeModule}
        onSelectModule={handleSelectModule}
        eli12={eli12}
        onToggleEli12={() => setEli12((v) => !v)}
        theme={theme}
        onToggleTheme={() => setTheme((cur) => (cur === 'dark' ? 'light' : 'dark'))}
        lang={lang}
        onChangeLang={setLang}
        t={t}
        onStartTour={handleStartTour}
        onResetCamera={() => setResetCameraNonce((n) => n + 1)}
        onOpenGlossary={() => setGlossaryOpen(true)}
      />

      {/* Simplified Centered Bottom Dock + Slim Top Context Strip */}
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
          theme={theme}
          t={t}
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
          theme={theme}
          t={t}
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
          theme={theme}
          t={t}
          onSelectPrompt={handleSelectGenPrompt}
          onChangeTemperature={setTemperature}
          onChangeTopP={setTopP}
          onRollNext={handleRollNext}
          onToggleAuto={() => setAutoGenerate((v) => !v)}
          onUndo={handleUndoGen}
          onReset={handleResetGen}
        />
      )}

      {/* Quick Glossary Drawer */}
      <GlossaryDrawer
        open={glossaryOpen}
        onClose={() => setGlossaryOpen(false)}
        eli12={eli12}
        theme={theme}
        t={t}
        onToggleEli12={() => setEli12((v) => !v)}
      />

      {/* Interactive Arrow Walkthrough Overlay */}
      <GuidedTour
        open={tourOpen}
        stepIndex={tourStep}
        t={t}
        eli12={eli12}
        theme={theme}
        isRtl={isRtl}
        onChangeStep={goToTourStep}
        onClose={handleCloseTour}
      />
    </div>
  );
}
