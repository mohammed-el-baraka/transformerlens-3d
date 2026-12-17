# TransformerLens 3D

<p align="center">
  <a href="../README.md">English</a> ·
  <strong>中文</strong> ·
  <a href="README.pt.md">Português</a> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.fr.md">Français</a> ·
  <a href="README.ar.md">العربية</a> ·
  <a href="README.de.md">Deutsch</a>
</p>

> **以 60fps 交互式 3D 直观感受 Transformer 的思考方式。**
> 一款 100% 纯前端的 3D 可视化教学应用，帮助零机器学习基础的读者直观理解 RNN、位置编码、词嵌入、多头自注意力（Q/K/V）以及下一个词元采样机制。

### 在线体验
**[在 GitHub Pages 上打开 TransformerLens 3D →](https://mohammed-el-baraka.github.io/transformerlens-3d/)**

---

## 交互式箭头导览与多语言支持
- **动态箭头交互导览（导览）：** 首次访问（或随时点击顶部栏的 **导览**）可启动 10 步聚光灯引导教程，流畅的弯曲 SVG 箭头会直接指向每个按钮与滑块，并自动演示 3 个核心模块。
- **内置 7 种语言：** 一键切换 **English**、**中文**、**Português**、**Español**、**Français**、**العربية（完整 RTL 布局）** 与 **Deutsch**——完整翻译界面文案、3D 悬浮标签、术语表、核心结论与导览步骤；自定义句子同样支持中文与阿拉伯语分词。
- **浅色 / 深色模式：** 在深邃黑曜石暗色主题与清爽画廊浅色主题之间无缝切换，同步更新 UI 质感与 3D WebGL 光照、网格、背景和卡片配色。
- **极简无干扰布局：** 居中开阔的 3D 舞台搭配精简顶部导航栏与单底栏控制区。

---

## 3 个核心交互式“顿悟”模块

### 1. Transformer 之前 — RNN 对比并行注意力
- 在长距离语义谜题（如 *"The golden trophy didn't fit inside the tiny brown suitcase because **it** was too big"*）上运行实时 3D 竞速。
- **RNN 轨道（顺序）：** 观察单个隐藏状态光球逐词爬行，对 `"trophy"` 的记忆一路衰减至 8% 以下。
- **Transformer 轨道（并行）：** 所有词元同时点亮，一道 3D 注意力光弧在 1 步内无损将 `"it"` 直接连回 `"trophy"`。
- 支持时间轴拖动、`0.5× / 1× / 2×` 倍速切换与动态一句话总结。

### 2. 模型内部机制 — 分词、3D 词向量与自注意力
内置 4 组经典例句（*代词消歧*、*一词多义 “Bank”*、*语义聚类*、*因果推理*），也支持**输入你自己的任意语言短句**：
- **步骤 A · 分词与位置：** 词语拆分为彩色词元块与词表 ID，并环绕动态 3D 正弦位置编码波浪环。
- **步骤 B · 3D 词嵌入空间：** 词元飞入可自由旋转的 3D 语义空间，语义相近的词自然聚集成簇，并配备 8 维**向量查看器**。
- **步骤 C · 实时自注意力光束：** 弯曲 3D 贝塞尔光束的粗细与亮度随注意力权重动态变化。
  - **多头选择器：** 自由切换 *头 1：语法*、*头 2：指代*、*头 3：邻近* 或 *全部注意力头*。
  - **Q / K / V 聚光灯：** 点亮青色 *Query* 光环、金色 *Key* 匹配分数和流回的翡翠色 *Value* 光球。

### 3. 文本如何生成 — 下一个词元概率与采样模拟器
- 旋转的 3D 解码核心将候选词概率实时投射到 8 根发光晶体柱上。
- **温度滑块（`0.10 – 2.00`）：** 实时拉平概率柱激发创意，或拉尖分布锁定最稳妥的词。
- **Top-p 核采样滑块（`0.10 – 1.00`）：** 移动半透明紫色 3D 截断幕布，实时过滤低概率长尾词。
- **抽样生成与自动模式：** 按当前滑块设置逐词采样（或直接点击任意 3D 柱子！），观看新词飞入顶部句子条。

---

## 新手友好细节
- **通俗版（ELI12）开关：** 一键将所有说明、3D 标签、导览提示与术语表切换为生活化比喻。
- **内联术语提示与快速术语表：** 悬停或点击带虚线的技术术语（*Token*、*位置编码*、*Embedding*、*RNN*、*自注意力*、*Q/K/V*、*Logits*、*Softmax*、*温度*、*Top-p*）。
- **快捷键：** `1` / `2` / `3` 切换模块 · `Space` 播放/暂停或抽样 · `←` / `→` / `Esc` 控制导览。

---

## 本地运行

```bash
git clone https://github.com/mohammed-el-baraka/transformerlens-3d.git
cd transformerlens-3d
npm install
npm run dev
```

构建生产版本：

```bash
npm run build
npm run preview
```

## 自动部署
每次推送至 `main` 分支都会通过 [`.github/workflows/deploy.yml`](../.github/workflows/deploy.yml) 自动构建并部署到 GitHub Pages。
