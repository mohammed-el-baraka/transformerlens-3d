# TransformerLens 3D

<p align="center">
  <a href="../README.md">English</a> ·
  <a href="README.zh.md">中文</a> ·
  <strong>Português</strong> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.fr.md">Français</a> ·
  <a href="README.ar.md">العربية</a> ·
  <a href="README.de.md">Deutsch</a>
</p>

> **Sinta como os Transformers pensam — em 3D interativo a 60fps.**
> Um explicador visual 3D 100% client-side que leva qualquer pessoa sem base prévia em ML a desenvolver intuição real sobre RNNs, Codificação Posicional, Embeddings, Autoatenção Multi-Cabeça (Q/K/V) e Amostragem do Próximo Token.

### Demo ao Vivo
**[Abrir TransformerLens 3D no GitHub Pages →](https://mohammed-el-baraka.github.io/transformerlens-3d/)**

---

## Tour Guiado com Setas e Experiência Multilíngue
- **Tour Interativo com Setas Animadas (`Tour`):** Visitantes de primeira viagem (ou quem clicar em **Tour** no topo) percorrem 10 passos com destaque em foco e setas SVG curvas animadas apontando para cada controle enquanto a cena 3D navega automaticamente pelas 3 etapas.
- **7 Idiomas Integrados:** Alterne instantaneamente entre **English**, **中文**, **Português**, **Español**, **Français**, **العربية (com layout RTL completo)** e **Deutsch** — traduzindo botões, rótulos 3D flutuantes, glossário, conclusões e o tour. Frases personalizadas também aceitam caracteres Unicode, árabe e chinês.
- **Modo Claro e Modo Escuro:** Alterne suavemente entre o Modo Escuro obsidiana e o Modo Claro estilo galeria — atualizando tanto a interface quanto a iluminação 3D WebGL, fundo, grade e cartões.
- **Interface Minimalista:** Palco 3D centralizado e desobstruído com barra superior limpa e um único painel inferior.

---

## Os 3 Módulos Interativos

### 1. Antes dos Transformers — RNN vs. Atenção Paralela
- Corrida 3D ao vivo (lado a lado ou foco único) em frases longas como *"The golden trophy didn't fit inside the tiny brown suitcase because **it** was too big"*.
- **Trilha RNN (Sequencial):** Veja uma única esfera de estado oculto avançar palavra por palavra enquanto a memória de `"trophy"` cai abaixo de 8%.
- **Trilha Transformer (Paralela):** Todas as palavras acendem ao mesmo tempo e um arco 3D brilhante liga `"it"` direto a `"trophy"` em 1 passo sem perda.
- Inclui barra de tempo interativa, velocidades `0.5× / 1× / 2×` e resumo dinâmico.

### 2. Por Dentro da Mente — Tokenização, Embeddings 3D e Autoatenção
Escolha entre 4 exemplos prontos (*Resolução de Pronome*, *Duplo Sentido "Bank"*, *Grupos Semânticos*, *Causa e Efeito*) **ou digite sua própria frase curta em qualquer idioma**:
- **Passo A · Tokenizar:** Palavras se dividem em fichas coloridas com IDs numéricos envoltas por anéis de ondas senoidais de Codificação Posicional em 3D.
- **Passo B · Espaço 3D:** Tokens voam para um espaço semântico orbitável onde conceitos próximos se agrupam, com um **Inspetor de Vetor 8D**.
- **Passo C · Feixes de Autoatenção:** Curvas de Bézier 3D ajustam espessura e brilho conforme o peso de atenção.
  - **Seletor Multi-Cabeça:** Alterne entre *Cabeça 1: Gramática*, *Cabeça 2: Referência*, *Cabeça 3: Proximidade* ou *Todas*.
  - **Holofote Q / K / V:** Ilumina o anel ciano da *Query*, as pontuações douradas das *Keys* e os orbes esmeralda dos *Values*.

### 3. Como Gera Texto — Probabilidade e Amostragem do Próximo Token
- Observe o Núcleo Decodificador 3D projetar probabilidades em 8 pilares de cristal animados.
- **Temperatura (`0.10 – 2.00`):** Achate os pilares para criatividade ou afie em um único pico seguro em tempo real.
- **Top-p (`0.10 – 1.00`):** Deslize a cortina roxa 3D de corte para bloquear palavras improváveis.
- **Sortear Próximo & Auto:** Gere um token por vez (ou clique direto em qualquer pilar 3D!) e veja a frase crescer no topo.

---

## Recursos para Iniciantes
- **Modo Simples (ELI12):** Alterna explicações, rótulos 3D, dicas do tour e o glossário para analogias do dia a dia.
- **Dicas Inline & Glossário Rápido:** Passe o mouse ou clique em termos pontilhados (*Token*, *Codificação Posicional*, *Embedding*, *RNN*, *Autoatenção*, *Q/K/V*, *Logits*, *Softmax*, *Temperatura*, *Top-p*).
- **Atalhos de Teclado:** `1`, `2`, `3` trocam de módulo · `Espaço` inicia/pausa a corrida ou sorteia o próximo token · `←` / `→` / `Esc` controlam o tour.

---

## Executar Localmente

```bash
git clone https://github.com/mohammed-el-baraka/transformerlens-3d.git
cd transformerlens-3d
npm install
npm run dev
```

Build de produção:

```bash
npm run build
npm run preview
```

## Deploy
Compilado e publicado automaticamente no GitHub Pages a cada push em `main` via [`.github/workflows/deploy.yml`](../.github/workflows/deploy.yml).
