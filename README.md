# TransformerLens 3D

<p align="center">
  <strong>English</strong> ·
  <a href="docs/README.zh.md">中文</a> ·
  <a href="docs/README.pt.md">Português</a> ·
  <a href="docs/README.es.md">Español</a> ·
  <a href="docs/README.fr.md">Français</a> ·
  <a href="docs/README.ar.md">العربية</a> ·
  <a href="docs/README.de.md">Deutsch</a>
</p>

> **Feel how Transformers think — in 60fps interactive 3D.**
> An interactive, 100% client-side 3D visual explainer that takes anyone from zero ML background to genuine intuition for RNNs, Positional Encoding, Embeddings, Multi-Head Self-Attention (Q/K/V), and Next-Token Sampling.

### Live Demo
**[Launch TransformerLens 3D on GitHub Pages →](https://mohammed-el-baraka.github.io/transformerlens-3d/)**

---

## Interactive Guided Walkthrough & Multilingual Experience
- **Animated Arrow Walkthrough (`Tour`):** First-time visitors (or anyone clicking **Tour** in the top bar) get a 10-step spotlight guide with smooth curved SVG arrows pointing directly to each control while automatically animating through all 3 stages.
- **7 Languages Built In:** Switch instantly between **English**, **中文 (Chinese)**, **Português**, **Español**, **Français**, **العربية (Arabic with full RTL layout)**, and **Deutsch** — translating every control, 3D floating label, glossary card, takeaway, and walkthrough step. Custom sentences also support Unicode, Arabic, and Chinese tokenization.
- **Light & Dark Mode:** Switch seamlessly between obsidian Dark Mode and gallery-paper Light Mode — adapting both UI surfaces and 3D WebGL studio lighting, backdrop, grid, and token cards.
- **Minimal, Distraction-Free Layout:** Open centered 3D stage with a slim top switcher and a single bottom dock.

---

## The 3 Interactive "Aha!" Modules

### 1. Before Transformers — RNN vs. Parallel Attention
- Run a live 3D race (side-by-side or single-track) on long-range linguistic puzzles like *"The golden trophy didn't fit inside the tiny brown suitcase because **it** was too big"*.
- **RNN Track (Sequential):** Watch a single hidden-state orb crawl word-by-word while its memory of `"trophy"` decays below 8%.
- **Transformer Track (Parallel):** Watch every token ignite simultaneously as a bright 3D attention arc links `"it"` directly back to `"trophy"` in 1 step with zero decay.
- Includes timeline scrubbing, `0.5× / 1× / 2×` speed controls, and a dynamic plain-English takeaway.

### 2. Inside the Brain — Tokenization, 3D Embeddings & Self-Attention
Pick from 4 curated presets (*Pronoun Resolution*, *Dual-Meaning "Bank"*, *Semantic Clusters*, *Cause & Effect*) **or type your own short sentence in any language**:
- **Step A · Tokenize & Order:** Words split into color-coded token chips with numeric IDs wrapped in animated 3D sinusoidal Positional Encoding wave rings.
- **Step B · 3D Embedding Space:** Tokens fly into an orbitable 3D semantic space where related concepts cluster together, with an interactive 8-dimension **Vector Inspector**.
- **Step C · Live Self-Attention Beams:** Curved 3D Bézier beams scale thickness and brightness by attention weight.
  - **Multi-Head Selector:** Flip between *Head 1: Grammar*, *Head 2: Reference*, *Head 3: Proximity*, or *All Heads*.
  - **Q / K / V Spotlight Toggle:** Illuminates the cyan *Query* ring, gold *Key* match badges, and streaming emerald *Value* orbs.

### 3. How It Generates Text — Next-Token Probability & Sampling
- Watch a rotating 3D Decoder Core project probabilities onto 8 animated crystal pillars.
- **Temperature Slider (`0.10 – 2.00`):** Flatten the pillars for creative surprises or sharpen them into a single safe spike in real time.
- **Top-p Nucleus Slider (`0.10 – 1.00`):** Slide a translucent violet 3D cutoff curtain across the pillars to block low-probability outliers.
- **Roll Next & Auto-Generate:** Sample one token at a time (or click any 3D pillar directly!) and watch it launch into the growing sentence strip.

---

## Beginner-Friendly Polish
- **"Explain Like I'm 12" (ELI12) Toggle:** Switches takeaways, 3D labels, tour hints, and glossary cards between ML intuition and everyday analogies.
- **Inline Micro-Tooltips & Quick Glossary:** Hover or click dotted terms (*Token*, *Positional Encoding*, *Embedding*, *RNN*, *Self-Attention*, *Q/K/V*, *Logits*, *Softmax*, *Temperature*, *Top-p*).
- **Keyboard Shortcuts:** `1`, `2`, `3` switch modules · `Space` plays/pauses the race or rolls the next token · `←` / `→` / `Esc` navigate the guided tour.

---

## Tech Stack
- **Vite + React + TypeScript**
- **Three.js / React Three Fiber (`@react-three/fiber`, `@react-three/drei`)**
- **Tailwind CSS v4**
- **Framer Motion** & **Lucide React**
- **100% Static & Offline-Ready** — deterministic client-side embeddings, attention matrices, and sampling engine (no backend or API keys).

## Run Locally

```bash
git clone https://github.com/mohammed-el-baraka/transformerlens-3d.git
cd transformerlens-3d
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Project Structure

```text
src/
├── components/
│   ├── TopNavBar.tsx            # Minimal nav bar with Language, Theme, Tour & ELI12
│   ├── GuidedTour.tsx           # 10-step spotlight + animated curved SVG arrow tour
│   ├── RaceHud.tsx              # Module 1 playback, scrubber & memory pills
│   ├── BrainHud.tsx             # Module 2 stepper, presets/custom input, vector & heads
│   ├── GenerateHud.tsx          # Module 3 live sentence strip & sampling sliders
│   ├── GlossaryTooltip.tsx      # Inline micro-tooltips & slide-over glossary drawer
│   └── CanvasErrorBoundary.tsx  # WebGL error fallback
├── scenes/
│   ├── SceneEnvironment.tsx     # Adaptive light/dark studio lighting, grid & camera
│   ├── RnnVsTransformerScene.tsx
│   ├── InsideBrainScene.tsx
│   └── TextGenerationScene.tsx
├── data/
│   ├── rnnPresets.ts            # Long-range race scenarios & memory decay math
│   ├── transformerEngine.ts     # Unicode BPE tokenizer, sinusoidal PE, embeddings & heads
│   ├── generationEngine.ts      # Branching logit trees, Temperature & Top-p sampling
│   └── glossary.ts              # Concept metadata & formulas
├── i18n/
│   ├── types.ts & index.ts      # Typed i18n engine & RTL language metadata
│   └── locales/                 # en, zh, pt, es, fr, ar, de
└── theme.ts                     # Synchronized Dark & Light 3D WebGL palettes
```

## Deployment
Automatically built and deployed to GitHub Pages on every push to `main` via [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml).
