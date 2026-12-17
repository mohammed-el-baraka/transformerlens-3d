# TransformerLens 3D

> **Feel how Transformers think — from scratch, in 60fps interactive 3D.**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-22d3ee?style=for-the-badge&logo=github)](https://mohammed-el-baraka.github.io/transformerlens-3d/)
[![Built with React Three Fiber](https://img.shields.io/badge/Three.js-React%20Three%20Fiber-a78bfa?style=for-the-badge)](https://docs.pmnd.rs/react-three-fiber)
[![100% Static](https://img.shields.io/badge/Client--Side-Zero%20API%20Keys-34d399?style=for-the-badge)](#)

**TransformerLens 3D** is an interactive, zero-backend visual explainer designed to take anyone who knows nothing about Transformers, LLMs, or RNNs and help them intuitively *see* and *feel* how modern language models work — inspired by 3Blue1Brown, Stripe Press, and Linear.

### Live Interactive Demo
**[https://mohammed-el-baraka.github.io/transformerlens-3d/](https://mohammed-el-baraka.github.io/transformerlens-3d/)**

---

## The 3 Interactive "Aha!" Modules

### 01 · Before Transformers — Why RNNs Failed vs. Parallel Attention
- **Side-by-Side 3D Live Race** on long-range linguistic puzzles (including the Winograd *"golden trophy / suitcase / it"* schema and a 12-word Mars astronaut reference).
- **RNN Mode (Sequential):** Watch a single hidden-state sphere crawl word-by-word while its live memory bar exponentially decays — retaining under 8% of `"trophy"` by the time it reaches `"it"`.
- **Transformer Mode (Parallel):** Watch every token ignite simultaneously in Step 1 as a pulsing 3D attention beam bridges `"it"` directly back to `"trophy"` with zero decay.
- Includes a **manual time scrubber**, speed controls (`0.5×` / `1×` / `2×`), and live plain-English takeaways.

### 02 · Inside the Brain — Tokenization, 3D Embeddings & Multi-Head Self-Attention
Explore 4 curated linguistic puzzles (including dual-meaning **"bank"** polysemy, Winograd pronoun resolution, royal semantic clusters, and cause-and-effect) — **or type your own custom sentence** for instant client-side analysis:
- **Step A — Tokenize & Positional Encoding:** Watch words split into numbered token chips wrapped in unique rotating 3D sinusoidal wave rings (`PE(pos, 2i)`), revealing how parallel models preserve word order.
- **Step B — 3D Embedding Space:** Tokens smoothly fly into an orbitable 3D semantic coordinate space with translucent concept clusters (*Royalty*, *Nature & Places*, *Actions*, *Objects*, *Modifiers*) and an interactive **8D Vector Inspector**.
- **Step C — Live Self-Attention Beams:** Curved 3D Bézier attention beams scaled by attention weight, complete with:
  - **Attention Head Selector:** Switch between *Head 1 (Grammar / Subject-Verb)*, *Head 2 (Pronoun & Meaning Clues)*, *Head 3 (Proximity & Local Phrases)*, or *Multi-Head Overlay*.
  - **Q / K / V Spotlight Mode:** Illuminates the selected token's cyan **Query** ring, gold **Key** compatibility scores, and streaming emerald **Value** energy orbs flowing back to contextualize the word.

### 03 · How It Generates Text — Next-Token Probability & Sampling Simulator
- **3D Decoder Core & Glowing Probability Pillars:** Watch the top 8 candidate next tokens rise and fall in real time with exact Softmax percentages and raw logit scores (`z`).
- **Temperature Slider (`0.10` – `2.00`):** Sharpen probabilities into a deterministic laser spike or flatten them into a creative, high-entropy skyline.
- **Top-p Nucleus Slider (`0.10` – `1.00`):** Watch a luminous violet cutoff curtain sweep across the 3D pillars, dynamically dimming excluded long-tail tokens.
- **Roll & Append + Auto-Generate:** Run a tactile probability roulette roll (or click any 3D pillar manually) to launch tokens directly into the live growing sentence.

---

## Beginner-Friendly Polish
- **Light & Dark Mode:** Switch seamlessly between obsidian Dark Mode and gallery-paper Light Mode — updating both the UI surfaces and 3D WebGL lighting, backdrop, floor grid, and token cards.
- **Minimal, Distraction-Free Layout:** Open centered 3D stage with a slim top switcher and single bottom dock (no cluttered sidebars).
- **"Explain Like I'm 12" (ELI12) Toggle:** Instantly switches all takeaways, labels, and concept cards between crisp ML intuition and everyday analogies.
- **Inline Micro-Tooltips & Glossary Drawer:** Hover or click dotted terms (*Token*, *Positional Encoding*, *Embedding*, *Self-Attention*, *Q/K/V*, *Logits*, *Softmax*, *Temperature*, *Top-p*) anywhere in the interface.
- **Keyboard Shortcuts:** Press `1`, `2`, `3` to jump between modules, and `Space` to play/pause the RNN race or roll the next token.

---

## Tech Stack
- **Vite + React 19 + TypeScript**
- **Three.js + React Three Fiber (`@react-three/fiber`, `@react-three/drei`)**
- **Tailwind CSS v4**
- **Framer Motion** & **Lucide React**
- **100% Static Offline Math Engine** (`src/data/`) — deterministic BPE-style tokenizer, sinusoidal positional encodings, semantic 3D embeddings, multi-head scaled dot-product attention, and exact Temperature + Top-p Softmax sampling.

---

## Project Structure

```text
transformerlens-3d/
├── .github/workflows/deploy.yml   # Automated GitHub Pages build & deployment
├── src/
│   ├── data/
│   │   ├── glossary.ts            # Standard & ELI12 concept glossary
│   │   ├── rnnPresets.ts          # Module 1 long-range race scenarios & decay math
│   │   ├── transformerEngine.ts   # Tokenizer, positional waves, 3D embeddings, multi-head attention
│   │   └── generationEngine.ts    # Branching logit trees, Temperature Softmax & Top-p sampling
│   ├── scenes/
│   │   ├── SceneEnvironment.tsx   # Lighting, starfield, grid & smooth OrbitControls camera rig
│   │   ├── RnnVsTransformerScene.tsx
│   │   ├── InsideBrainScene.tsx
│   │   └── TextGenerationScene.tsx
│   └── components/
│       ├── TopNavBar.tsx          # Stepper bar, ELI12 toggle, camera reset, glossary button
│       ├── GlossaryTooltip.tsx    # Inline micro-tooltips & slide-over Field Guide
│       ├── RaceHud.tsx            # Module 1 HUD & timeline scrubber
│       ├── BrainHud.tsx           # Module 2 HUD, Vector Inspector, Head & Q/K/V controls
│       ├── GenerateHud.tsx        # Module 3 live sentence builder & sampling sliders
│       └── CanvasErrorBoundary.tsx
└── vite.config.ts                 # Configured with base: '/transformerlens-3d/'
```

---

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
