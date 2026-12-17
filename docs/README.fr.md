# TransformerLens 3D

<p align="center">
  <a href="../README.md">English</a> ·
  <a href="README.zh.md">中文</a> ·
  <a href="README.pt.md">Português</a> ·
  <a href="README.es.md">Español</a> ·
  <strong>Français</strong> ·
  <a href="README.ar.md">العربية</a> ·
  <a href="README.de.md">Deutsch</a>
</p>

> **Ressentez comment pensent les Transformers — en 3D interactive à 60 fps.**
> Une application visuelle 3D 100 % côté client qui permet à toute personne sans prérequis en IA de comprendre intuitivement les RNN, l’Encodage Positionnel, les Embeddings, l’Auto-Attention Multi-Têtes (Q/K/V) et l’Échantillonnage du Token Suivant.

### Démo en Direct
**[Ouvrir TransformerLens 3D sur GitHub Pages →](https://mohammed-el-baraka.github.io/transformerlens-3d/)**

---

## Visite Guidée par Flèches & 7 Langues
- **Visite Guidée avec Flèches Animées (`Visite`) :** Les nouveaux visiteurs (ou toute personne cliquant sur **Visite** en haut) suivent un parcours en 10 étapes avec projecteur et flèches SVG courbées pointant directement vers chaque commande tout en animant les 3 modules.
- **7 Langues Intégrées :** Basculez instantanément entre **English**, **中文**, **Português**, **Español**, **Français**, **العربية (avec mise en page RTL complète)** et **Deutsch** — traduisant chaque contrôle, étiquette 3D, glossaire, synthèse et étape de visite. Les phrases libres prennent aussi en charge Unicode, l’arabe et le chinois.
- **Mode Clair & Mode Sombre :** Passez sans transition entre le Mode Sombre obsidienne et le Mode Clair façon galerie — adaptant l’interface ainsi que l’éclairage 3D WebGL, le fond, la grille et les cartes.
- **Interface Épurée :** Scène 3D centrée et dégagée avec une barre supérieure fine et un seul panneau inférieur.

---

## Les 3 Modules Interactifs

### 1. Avant les Transformers — RNN vs. Attention Parallèle
- Course 3D en direct (côte à côte ou vue isolée) sur des phrases longue distance comme *"The golden trophy didn't fit inside the tiny brown suitcase because **it** was too big"*.
- **Piste RNN (Séquentielle) :** Une sphère d’état caché avance mot après mot tandis que le souvenir de `"trophy"` chute sous 8 %.
- **Piste Transformer (Parallèle) :** Tous les mots s’illuminent ensemble et un arc 3D relie `"it"` directement à `"trophy"` en 1 étape sans perte.
- Inclut curseur temporel, vitesses `0.5× / 1× / 2×` et résumé dynamique.

### 2. Dans le Cerveau — Tokenisation, Embeddings 3D & Auto-Attention
Choisissez parmi 4 exemples (*Résolution de Pronom*, *Double Sens « Bank »*, *Groupes Sémantiques*, *Cause & Effet*) **ou saisissez votre propre phrase courte dans n’importe quelle langue** :
- **Étape A · Tokeniser :** Les mots se découpent en jetons colorés avec identifiants numériques entourés d’ondes sinusoïdales 3D d’Encodage Positionnel.
- **Étape B · Espace 3D :** Les tokens volent dans un espace sémantique orbitable où les concepts proches se regroupent, avec un **Inspecteur de Vecteur 8D**.
- **Étape C · Faisceaux d’Auto-Attention :** Des courbes de Bézier 3D adaptent épaisseur et intensité au poids d’attention.
  - **Sélecteur Multi-Têtes :** Alternez entre *Tête 1 : Grammaire*, *Tête 2 : Référence*, *Tête 3 : Proximité* ou *Toutes*.
  - **Projecteur Q / K / V :** Met en lumière l’anneau cyan *Query*, les scores dorés *Key* et les sphères émeraude *Value*.

### 3. Comment il Génère du Texte — Probabilités & Échantillonnage
- Observez le Cœur Décodeur 3D projeter les probabilités sur 8 piliers de cristal animés.
- **Température (`0.10 – 2.00`) :** Aplatissez les piliers pour plus de créativité ou concentrez-les sur le choix le plus sûr en temps réel.
- **Top-p (`0.10 – 1.00`) :** Déplacez le rideau violet 3D de seuil pour exclure les mots improbables.
- **Tirer le Suivant & Auto :** Tirez un mot à la fois (ou cliquez directement sur un pilier 3D !) et regardez la phrase se construire.

---

## Pensé pour les Débutants
- **Mode Simple (ELI12) :** Bascule explications, étiquettes 3D, guide et glossaire vers des analogies du quotidien.
- **Info-bulles & Glossaire Rapide :** Survolez ou cliquez sur les termes soulignés (*Token*, *Encodage Positionnel*, *Embedding*, *RNN*, *Auto-Attention*, *Q/K/V*, *Logits*, *Softmax*, *Température*, *Top-p*).
- **Raccourcis Clavier :** `1`, `2`, `3` changent de module · `Espace` lance/met en pause la course ou tire le mot suivant · `←` / `→` / `Esc` pilotent la visite.

---

## Lancer en Local

```bash
git clone https://github.com/mohammed-el-baraka/transformerlens-3d.git
cd transformerlens-3d
npm install
npm run dev
```

Compiler pour la production :

```bash
npm run build
npm run preview
```

## Déploiement
Compilé et déployé automatiquement sur GitHub Pages à chaque push sur `main` via [`.github/workflows/deploy.yml`](../.github/workflows/deploy.yml).
