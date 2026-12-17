# TransformerLens 3D

<p align="center">
  <a href="../README.md">English</a> ·
  <a href="README.zh.md">中文</a> ·
  <a href="README.pt.md">Português</a> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.fr.md">Français</a> ·
  <a href="README.ar.md">العربية</a> ·
  <strong>Deutsch</strong>
</p>

> **Erlebe, wie Transformer denken — in interaktivem 60fps-3D.**
> Ein 100 % clientseitiger 3D-Visualisierer, der Einsteiger ohne ML-Vorkenntnisse spielerisch zu echter Intuition für RNNs, Positionskodierung, Embeddings, Multi-Head Self-Attention (Q/K/V) und Next-Token-Sampling führt.

### Live-Demo
**[TransformerLens 3D auf GitHub Pages öffnen →](https://mohammed-el-baraka.github.io/transformerlens-3d/)**

---

## Interaktive Pfeil-Führung & 7 Sprachen
- **Geführte Tour mit animierten Pfeilen (`Tour`):** Erstbesucher (oder jeder Klick auf **Tour** oben) erhalten eine 10-stufige Spotlight-Führung mit geschwungenen, animierten SVG-Pfeilen, die direkt auf jedes Bedienelement zeigen und automatisch durch alle 3 Module führen.
- **7 Sprachen integriert:** Wechsle sofort zwischen **English**, **中文**, **Português**, **Español**, **Français**, **العربية (vollständiges RTL-Layout)** und **Deutsch** — inklusive aller Steuerelemente, 3D-Labels, Glossar-Karten, Zusammenfassungen und Tour-Schritte. Eigene Sätze unterstützen auch Unicode, Arabisch und Chinesisch.
- **Hell- & Dunkelmodus:** Nahtloser Wechsel zwischen Obsidian-Dark-Mode und hellem Galerie-Modus — synchronisiert für UI-Flächen und 3D-WebGL-Licht, Hintergrund, Gitter und Karten.
- **Klares, minimalistisches Layout:** Zentrierte, freie 3D-Bühne mit schlanker Kopfleiste und einer einzigen Steuerleiste am unteren Rand.

---

## Die 3 interaktiven „Aha!“-Module

### 1. Vor Transformern — RNN vs. Parallele Attention
- Live-3D-Rennen (nebeneinander oder einzeln) auf Langstrecken-Sätzen wie *"The golden trophy didn't fit inside the tiny brown suitcase because **it** was too big"*.
- **RNN-Spur (Sequenziell):** Eine einzelne Zustandskugel wandert Wort für Wort, während ihre Erinnerung an `"trophy"` unter 8 % fällt.
- **Transformer-Spur (Parallel):** Alle Wörter leuchten gleichzeitig auf und ein leuchtender 3D-Bogen verbindet `"it"` in 1 Schritt verlustfrei direkt mit `"trophy"`.
- Inklusive Zeitleisten-Regler, `0.5× / 1× / 2×`-Geschwindigkeit und dynamischer Kurzzusammenfassung.

### 2. Im Gehirn — Tokenisierung, 3D-Embeddings & Self-Attention
Wähle aus 4 Beispielen (*Pronomen-Bezug*, *Doppelbedeutung „Bank“*, *Bedeutungs-Cluster*, *Ursache & Wirkung*) **oder gib deinen eigenen kurzen Satz in jeder Sprache ein**:
- **Schritt A · Tokenisieren:** Wörter teilen sich in farbige Token-Bausteine mit IDs und animierten 3D-Sinuswellenringen für die Positionskodierung.
- **Schritt B · 3D-Raum:** Tokens fliegen in einen drehbaren 3D-Bedeutungsraum, in dem ähnliche Konzepte Cluster bilden — inklusive **8D-Vektor-Inspektor**.
- **Schritt C · Live-Self-Attention:** Gebogene 3D-Bézier-Strahlen skalieren Dicke und Leuchtkraft nach dem Attention-Gewicht.
  - **Multi-Head-Auswahl:** Wechsle zwischen *Kopf 1: Grammatik*, *Kopf 2: Bezug*, *Kopf 3: Nähe* oder *Alle Köpfe*.
  - **Q / K / V-Spotlight:** Zeigt den cyanfarbenen *Query*-Ring, goldene *Key*-Treffer und smaragdgrüne *Value*-Impulse.

### 3. Wie Text entsteht — Next-Token-Wahrscheinlichkeit & Sampling
- Ein rotierender 3D-Decoder-Kern projiziert Wahrscheinlichkeiten auf 8 animierte Kristallsäulen.
- **Temperatur-Regler (`0.10 – 2.00`):** Flacht die Säulen für kreative Überraschungen ab oder fokussiert das sicherste Wort in Echtzeit.
- **Top-p-Regler (`0.10 – 1.00`):** Verschiebt den violetten 3D-Trennvorhang und schließt unwahrscheinliche Ausreißer aus.
- **Nächstes würfeln & Auto:** Würfle Wort für Wort (oder klicke direkt auf eine 3D-Säule!) und verfolge, wie der Satz oben wächst.

---

## Einsteigerfreundliche Extras
- **Einfach-Modus (ELI12):** Schaltet alle Texte, 3D-Labels, Tour-Hinweise und Glossar-Karten auf alltagsnahe Vergleiche um.
- **Inline-Tooltips & Kurz-Glossar:** Fahre über oder klicke auf gepunktete Fachbegriffe (*Token*, *Positionskodierung*, *Embedding*, *RNN*, *Self-Attention*, *Q/K/V*, *Logits*, *Softmax*, *Temperatur*, *Top-p*).
- **Tastenkürzel:** `1`, `2`, `3` wechseln das Modul · `Leertaste` startet/pausiert das Rennen oder würfelt das nächste Wort · `←` / `→` / `Esc` steuern die Tour.

---

## Lokal ausführen

```bash
git clone https://github.com/mohammed-el-baraka/transformerlens-3d.git
cd transformerlens-3d
npm install
npm run dev
```

Produktions-Build erstellen:

```bash
npm run build
npm run preview
```

## Deployment
Automatischer Build & Deployment auf GitHub Pages bei jedem Push auf `main` über [`.github/workflows/deploy.yml`](../.github/workflows/deploy.yml).
