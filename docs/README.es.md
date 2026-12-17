# TransformerLens 3D

<p align="center">
  <a href="../README.md">English</a> ·
  <a href="README.zh.md">中文</a> ·
  <a href="README.pt.md">Português</a> ·
  <strong>Español</strong> ·
  <a href="README.fr.md">Français</a> ·
  <a href="README.ar.md">العربية</a> ·
  <a href="README.de.md">Deutsch</a>
</p>

> **Siente cómo piensan los Transformers — en 3D interactivo a 60fps.**
> Un visualizador 3D 100% del lado del cliente que lleva a cualquier persona sin conocimientos previos de ML a comprender de forma intuitiva las RNN, la Codificación Posicional, los Embeddings, la Autoatención Multicabeza (Q/K/V) y el Muestreo del Siguiente Token.

### Demo en Vivo
**[Abrir TransformerLens 3D en GitHub Pages →](https://mohammed-el-baraka.github.io/transformerlens-3d/)**

---

## Recorrido Guiado con Flechas y 7 Idiomas
- **Recorrido Interactivo con Flechas (`Tour`):** Quienes visitan el sitio por primera vez (o pulsan **Tour** en la barra superior) disfrutan de una guía de 10 pasos con foco luminoso y flechas SVG curvas animadas que señalan cada control mientras recorren las 3 etapas.
- **7 Idiomas Integrados:** Cambia al instante entre **English**, **中文**, **Português**, **Español**, **Français**, **العربية (con diseño RTL completo)** y **Deutsch** — traduciendo toda la interfaz, etiquetas 3D, glosario, resúmenes y el recorrido. Las frases personalizadas también admiten Unicode, árabe y chino.
- **Modo Claro y Modo Oscuro:** Cambia fluidamente entre Modo Oscuro obsidiana y Modo Claro estilo galería — actualizando la interfaz y la iluminación 3D WebGL, fondo, cuadrícula y fichas.
- **Diseño Minimalista:** Escenario 3D centrado y despejado con una barra superior limpia y un único panel inferior.

---

## Los 3 Módulos Interactivos

### 1. Antes de los Transformers — RNN vs. Atención Paralela
- Carrera 3D en vivo (lado a lado o vista individual) sobre acertijos largos como *"The golden trophy didn't fit inside the tiny brown suitcase because **it** was too big"*.
- **Pista RNN (Secuencial):** Una esfera de estado oculto avanza palabra por palabra mientras su memoria de `"trophy"` cae por debajo del 8%.
- **Pista Transformer (Paralela):** Todas las palabras se iluminan a la vez y un arco 3D conecta `"it"` directamente con `"trophy"` en 1 paso sin decaimiento.
- Incluye línea de tiempo interactiva, velocidades `0.5× / 1× / 2×` y conclusión dinámica.

### 2. Dentro del Cerebro — Tokenización, Embeddings 3D y Autoatención
Elige entre 4 ejemplos (*Resolución de Pronombre*, *Doble Sentido "Bank"*, *Grupos Semánticos*, *Causa y Efecto*) **o escribe tu propia frase corta en cualquier idioma**:
- **Paso A · Tokenizar:** Las palabras se dividen en fichas de colores con IDs numéricos rodeadas de ondas senoidales 3D de Codificación Posicional.
- **Paso B · Espacio 3D:** Los tokens vuelan a un espacio semántico orbitable donde los significados afines se agrupan, junto a un **Inspector de Vectores 8D**.
- **Paso C · Haces de Autoatención:** Curvas de Bézier 3D escalan grosor y brillo según el peso de atención.
  - **Selector Multicabeza:** Alterna entre *Cabeza 1: Gramática*, *Cabeza 2: Referencia*, *Cabeza 3: Cercanía* o *Todas*.
  - **Foco Q / K / V:** Ilumina el anillo cian de *Query*, las puntuaciones doradas de *Key* y los orbes esmeralda de *Value*.

### 3. Cómo Genera Texto — Probabilidad y Muestreo del Siguiente Token
- Observa cómo el Núcleo Decodificador 3D proyecta probabilidades en 8 pilares de cristal animados.
- **Temperatura (`0.10 – 2.00`):** Aplana los pilares para respuestas creativas o concentra la probabilidad en la opción más segura en tiempo real.
- **Top-p (`0.10 – 1.00`):** Desliza la cortina violeta 3D de corte para descartar palabras improbables.
- **Elegir Siguiente y Auto:** Muestra un token a la vez (¡o haz clic directamente en cualquier pilar 3D!) y mira crecer la oración.

---

## Detalles para Principiantes
- **Modo Fácil (ELI12):** Cambia resúmenes, etiquetas 3D, pasos del tour y el glosario a analogías cotidianas.
- **Tooltips y Glosario Rápido:** Pasa el cursor o haz clic en términos subrayados (*Token*, *Codificación Posicional*, *Embedding*, *RNN*, *Autoatención*, *Q/K/V*, *Logits*, *Softmax*, *Temperatura*, *Top-p*).
- **Atajos de Teclado:** `1`, `2`, `3` cambian de módulo · `Espacio` inicia/pausa la carrera o elige el siguiente token · `←` / `→` / `Esc` controlan el tour.

---

## Ejecutar en Local

```bash
git clone https://github.com/mohammed-el-baraka/transformerlens-3d.git
cd transformerlens-3d
npm install
npm run dev
```

Compilar para producción:

```bash
npm run build
npm run preview
```

## Despliegue
Compilado y desplegado automáticamente en GitHub Pages en cada push a `main` mediante [`.github/workflows/deploy.yml`](../.github/workflows/deploy.yml).
