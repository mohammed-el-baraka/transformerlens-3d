import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Sparkles,
  X,
} from 'lucide-react';
import type { ThemeMode } from '../theme';
import { formatTemplate, type TranslationBundle } from '../i18n';
import { TOUR_STEPS } from '../data/tourSteps';

interface RectBox {
  left: number;
  top: number;
  width: number;
  height: number;
  right: number;
  bottom: number;
}

interface GuidedTourProps {
  open: boolean;
  stepIndex: number;
  t: TranslationBundle;
  eli12: boolean;
  theme: ThemeMode;
  isRtl: boolean;
  onChangeStep: (nextIndex: number) => void;
  onClose: () => void;
}

function findVisibleRect(selectors: string[]): RectBox | null {
  for (const sel of selectors) {
    const el = document.querySelector<HTMLElement>(sel);
    if (!el) continue;
    const r = el.getBoundingClientRect();
    if (r.width > 4 && r.height > 4) {
      return {
        left: r.left,
        top: r.top,
        width: r.width,
        height: r.height,
        right: r.right,
        bottom: r.bottom,
      };
    }
  }
  return null;
}

export function GuidedTour({
  open,
  stepIndex,
  t,
  eli12,
  theme,
  isRtl,
  onChangeStep,
  onClose,
}: GuidedTourProps) {
  const isLight = theme === 'light';
  const [targetRect, setTargetRect] = useState<RectBox | null>(null);
  const [viewport, setViewport] = useState({ w: 1280, h: 800 });

  const stepConfig = TOUR_STEPS[stepIndex] ?? TOUR_STEPS[0];
  const stepCopy = t.tour.steps[stepIndex] ?? t.tour.steps[0];
  const totalSteps = TOUR_STEPS.length;

  const measure = useCallback(() => {
    setViewport({ w: window.innerWidth, h: window.innerHeight });
    const rect = findVisibleRect(stepConfig.selectors);
    setTargetRect(rect);
  }, [stepConfig.selectors]);

  useLayoutEffect(() => {
    if (!open) return;
    // Measure immediately and again after module/HUD animations settle
    const raf = requestAnimationFrame(measure);
    const t1 = window.setTimeout(measure, 120);
    const t2 = window.setTimeout(measure, 340);

    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, true);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure, true);
    };
  }, [open, stepIndex, measure]);

  // Keyboard navigation while tour is open
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (stepIndex < totalSteps - 1) onChangeStep(stepIndex + 1);
        else onClose();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (stepIndex > 0) onChangeStep(stepIndex - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, stepIndex, totalSteps, onChangeStep, onClose]);

  if (!open) return null;

  const cardWidth = Math.min(340, viewport.w - 24);
  const estimatedCardHeight = 196;
  const pad = 7;

  // Compute smart non-overlapping tour card coordinates & curved SVG arrow path
  let cardLeft = (viewport.w - cardWidth) / 2;
  let cardTop = (viewport.h - estimatedCardHeight) / 2;
  let arrowData: {
    path: string;
    tipX: number;
    tipY: number;
    angleDeg: number;
  } | null = null;

  if (targetRect) {
    const spotLeft = Math.max(4, targetRect.left - pad);
    const spotTop = Math.max(4, targetRect.top - pad);
    const spotRight = Math.min(viewport.w - 4, targetRect.right + pad);
    const spotBottom = Math.min(viewport.h - 4, targetRect.bottom + pad);
    const spotCenterX = (spotLeft + spotRight) / 2;

    const spaceBelow = viewport.h - spotBottom;
    const spaceAbove = spotTop;

    const placeBelow =
      stepConfig.preferredPlacement === 'below'
        ? spaceBelow >= estimatedCardHeight + 52 || spaceBelow >= spaceAbove
        : spaceAbove < estimatedCardHeight + 52 && spaceBelow > spaceAbove;

    const gapY = viewport.h < 680 ? 52 : 76;

    // Slight horizontal offset so the curved arrow looks stylish & readable
    const shiftX =
      spotCenterX > viewport.w * 0.68
        ? -48
        : spotCenterX < viewport.w * 0.32
          ? 48
          : 0;

    cardLeft = Math.max(
      12,
      Math.min(viewport.w - cardWidth - 12, spotCenterX - cardWidth / 2 + shiftX)
    );
    cardTop = placeBelow
      ? Math.min(viewport.h - estimatedCardHeight - 14, spotBottom + gapY)
      : Math.max(14, spotTop - estimatedCardHeight - gapY);

    // Arrow starts from card edge facing the spotlight and arcs cleanly to the spotlight edge
    const startX = Math.max(
      cardLeft + 28,
      Math.min(cardLeft + cardWidth - 28, spotCenterX - shiftX * 0.25)
    );
    const startY = placeBelow ? cardTop - 2 : cardTop + estimatedCardHeight + 2;

    const endX = Math.max(spotLeft + 16, Math.min(spotRight - 16, spotCenterX));
    const endY = placeBelow ? spotBottom + 5 : spotTop - 5;

    // Curved control point with a smooth graceful bend
    const dx = endX - startX;
    const dy = endY - startY;
    const bend = Math.abs(dx) < 28 ? (spotCenterX > viewport.w * 0.5 ? -36 : 36) : dx * 0.28;
    const ctrlX = (startX + endX) / 2 + bend;
    const ctrlY = (startY + endY) / 2 - dy * 0.08;

    const angleDeg = (Math.atan2(endY - ctrlY, endX - ctrlX) * 180) / Math.PI;

    arrowData = {
      path: `M ${startX.toFixed(1)} ${startY.toFixed(1)} Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${endX.toFixed(1)} ${endY.toFixed(1)}`,
      tipX: endX,
      tipY: endY,
      angleDeg,
    };
  }

  const arrowColor = isLight ? '#0284c7' : '#22d3ee';
  const arrowGlow = isLight ? 'rgba(2, 132, 199, 0.28)' : 'rgba(34, 211, 238, 0.45)';

  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {/* Soft Dim Mask with Spotlight Cutout (lets the 3D scene & highlighted control shine!) */}
      <svg
        className="pointer-events-none fixed inset-0 h-full w-full"
        width={viewport.w}
        height={viewport.h}
      >
        <defs>
          <mask id="tour-spotlight-mask">
            <rect x="0" y="0" width={viewport.w} height={viewport.h} fill="white" />
            {targetRect && (
              <rect
                x={Math.max(4, targetRect.left - pad)}
                y={Math.max(4, targetRect.top - pad)}
                width={targetRect.width + pad * 2}
                height={targetRect.height + pad * 2}
                rx="16"
                ry="16"
                fill="black"
              />
            )}
          </mask>
        </defs>

        <rect
          x="0"
          y="0"
          width={viewport.w}
          height={viewport.h}
          fill={isLight ? 'rgba(15, 23, 42, 0.26)' : 'rgba(2, 5, 12, 0.52)'}
          mask="url(#tour-spotlight-mask)"
        />

        {/* Animated Pulsing Spotlight Ring around the Target Control */}
        {targetRect && (
          <>
            <rect
              x={Math.max(4, targetRect.left - pad)}
              y={Math.max(4, targetRect.top - pad)}
              width={targetRect.width + pad * 2}
              height={targetRect.height + pad * 2}
              rx="16"
              ry="16"
              fill="none"
              stroke={arrowGlow}
              strokeWidth="7"
            />
            <rect
              x={Math.max(4, targetRect.left - pad)}
              y={Math.max(4, targetRect.top - pad)}
              width={targetRect.width + pad * 2}
              height={targetRect.height + pad * 2}
              rx="16"
              ry="16"
              fill="none"
              stroke={arrowColor}
              strokeWidth="2.2"
              strokeDasharray="6 4"
            >
              <animate
                attributeName="stroke-dashoffset"
                from="0"
                to="-20"
                dur="1.4s"
                repeatCount="indefinite"
              />
            </rect>
          </>
        )}

        {/* Curved Animated Pointing Arrow from Tour Card -> Target Control */}
        {arrowData && (
          <g>
            {/* Soft outer halo */}
            <path
              d={arrowData.path}
              fill="none"
              stroke={arrowGlow}
              strokeWidth="8"
              strokeLinecap="round"
            />
            {/* Crisp animated dashed shaft */}
            <path
              d={arrowData.path}
              fill="none"
              stroke={arrowColor}
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeDasharray="8 6"
            >
              <animate
                attributeName="stroke-dashoffset"
                from="28"
                to="0"
                dur="0.95s"
                repeatCount="indefinite"
              />
            </path>
            {/* Arrowhead precisely aligned to curve tangent */}
            <g
              transform={`translate(${arrowData.tipX.toFixed(1)}, ${arrowData.tipY.toFixed(1)}) rotate(${arrowData.angleDeg.toFixed(1)})`}
            >
              <polygon points="2,0 -13,-7.5 -9.5,0 -13,7.5" fill={arrowColor} />
            </g>
            {/* Pulsing beacon dot at arrow tip */}
            <circle cx={arrowData.tipX} cy={arrowData.tipY} r="4.5" fill={arrowColor}>
              <animate
                attributeName="r"
                values="4;9;4"
                dur="1.5s"
                repeatCount="indefinite"
              />
              <animate
                attributeName="opacity"
                values="0.85;0.15;0.85"
                dur="1.5s"
                repeatCount="indefinite"
              />
            </circle>
          </g>
        )}
      </svg>

      {/* Floating Glassmorphic Walkthrough Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={stepIndex}
          initial={{ opacity: 0, scale: 0.95, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: -4 }}
          transition={{ duration: 0.18 }}
          style={{
            left: cardLeft,
            top: cardTop,
            width: cardWidth,
          }}
          className="pointer-events-auto fixed rounded-2xl p-4 lens-surface-strong"
        >
          {/* Step Progress Header */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-[var(--accent-cyan)]" />
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--accent-cyan)]">
                {formatTemplate(t.tour.stepOf, {
                  current: stepIndex + 1,
                  total: totalSteps,
                })}
              </span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={t.tour.skip}
              className="flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <span>{t.tour.skip}</span>
              <X className="h-3 w-3" />
            </button>
          </div>

          {/* Step Dots Bar */}
          <div className="mt-2 flex items-center gap-1">
            {TOUR_STEPS.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => onChangeStep(idx)}
                aria-label={`Step ${idx + 1}`}
                className={`h-1 flex-1 rounded-full transition-all cursor-pointer ${
                  idx === stepIndex
                    ? 'bg-[var(--accent-cyan)]'
                    : idx < stepIndex
                      ? isLight
                        ? 'bg-sky-300'
                        : 'bg-cyan-400/45'
                      : isLight
                        ? 'bg-slate-200'
                        : 'bg-slate-700/70'
                }`}
              />
            ))}
          </div>

          {/* Title & Friendly Copy */}
          <h3 className="mt-3 font-display text-sm font-bold text-[var(--text-primary)]">
            {stepCopy.title}
          </h3>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
            {eli12 ? stepCopy.eli12Body : stepCopy.body}
          </p>

          {/* Back / Next Controls */}
          <div className="mt-3.5 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => onChangeStep(Math.max(0, stepIndex - 1))}
              disabled={stepIndex === 0}
              className="flex items-center gap-1 rounded-full border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
            >
              {isRtl ? (
                <ChevronRight className="h-3.5 w-3.5" />
              ) : (
                <ChevronLeft className="h-3.5 w-3.5" />
              )}
              <span>{t.tour.back}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (stepIndex < totalSteps - 1) {
                  onChangeStep(stepIndex + 1);
                } else {
                  onClose();
                }
              }}
              className={`flex items-center gap-1 rounded-full px-4 py-1.5 font-display text-xs font-semibold transition-all active:scale-[0.98] cursor-pointer ${
                isLight
                  ? 'bg-sky-600 text-white hover:bg-sky-700 shadow-sm'
                  : 'bg-cyan-400 text-slate-950 hover:bg-cyan-300 shadow-[0_0_18px_rgba(34,211,238,0.3)]'
              }`}
            >
              <span>{stepIndex === totalSteps - 1 ? t.tour.finish : t.tour.next}</span>
              {stepIndex < totalSteps - 1 &&
                (isRtl ? (
                  <ChevronLeft className="h-3.5 w-3.5" />
                ) : (
                  <ChevronRight className="h-3.5 w-3.5" />
                ))}
            </button>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
