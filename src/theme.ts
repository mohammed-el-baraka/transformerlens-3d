export type ThemeMode = 'dark' | 'light';

export interface SceneThemePalette {
  bg: string;
  fog: string;
  gridCell: string;
  gridSection: string;
  axisLine: string;
  railNeutral: string;
  nodeInactive: string;
  nodePassed: string;
  pedestalActive: string;
  pedestalInactive: string;
  cutoffWire: string;
  pulseCore: string;
  cyan: string;
  amber: string;
  emerald: string;
  violet: string;
  rose: string;
  emissiveScale: number;
}

export const SCENE_THEMES: Record<ThemeMode, SceneThemePalette> = {
  dark: {
    bg: '#05070c',
    fog: '#05070c',
    gridCell: '#132038',
    gridSection: '#1e3456',
    axisLine: '#334155',
    railNeutral: '#1e293b',
    nodeInactive: '#1e293b',
    nodePassed: '#475569',
    pedestalActive: '#0f172a',
    pedestalInactive: '#090d16',
    cutoffWire: '#334155',
    pulseCore: '#ffffff',
    cyan: '#22d3ee',
    amber: '#f59e0b',
    emerald: '#34d399',
    violet: '#a78bfa',
    rose: '#fb7185',
    emissiveScale: 1.0,
  },
  light: {
    bg: '#f4f7fb',
    fog: '#f4f7fb',
    gridCell: '#dce4ef',
    gridSection: '#c6d2e2',
    axisLine: '#94a3b8',
    railNeutral: '#cbd5e1',
    nodeInactive: '#cbd5e1',
    nodePassed: '#94a3b8',
    pedestalActive: '#e2e8f0',
    pedestalInactive: '#eef2f6',
    cutoffWire: '#94a3b8',
    pulseCore: '#0f172a',
    cyan: '#0284c7',
    amber: '#d97706',
    emerald: '#059669',
    violet: '#7c3aed',
    rose: '#e11d48',
    emissiveScale: 0.32,
  },
};
