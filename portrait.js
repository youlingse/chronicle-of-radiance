/* ============================================================
   程序化二次元立绘生成引擎（v2）
   显著提升眼/发/服饰/细节质量，5 种发型 × 6 种制服 × 14 配饰
   ============================================================ */
(function (global) {
  "use strict";

  const ELEM_HEX = { fire: "#ff6b4a", water: "#4aa8ff", wind: "#5fd08a", earth: "#c9a06a", light: "#ffe9a8", dark: "#a98cf7" };

  function hashStr(s) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const HAIR = [
    ["#f0f0f8", "#c0c0d8", "#ffffff"], // 银
    ["#f4d97e", "#c9a64a", "#fff5cc"], // 金
    ["#3a3344", "#1a1626", "#5a5266"], // 黑
    ["#8a6655", "#5a3f30", "#b08875"], // 棕
    ["#e04a5a", "#a82a3a", "#ff7a8c"], // 红
    ["#f08840", "#c06020", "#ffb070"], // 橙
    ["#5080e0", "#3050a0", "#80b0ff"], // 蓝
    ["#4ad0e0", "#2090a0", "#90f0ff"], // 青
    ["#5aa860", "#306838", "#90d090"], // 绿
    ["#f06aa0", "#b03068", "#ff90c0"], // 粉
    ["#9060e0", "#5030a0", "#c090ff"], // 紫
    ["#f0f0ff", "#a0a0d0", "#ffffff"], // 白
  ];

  const SKIN = [
    ["#fde2d0", "#e0bda0"],
    ["#ffdac0", "#e0b098"],
    ["#f5cca8", "#d0a078"],
    ["#f8e4d8", "#e0c0b0"],
  ];

  const EYES = ["#5080e0", "#d04a5a", "#5aa860", "#e8c060", "#9060e0", "#f06aa0", "#3ac0c0", "#d0884c"];

  const OUTFIT = [
    ["#4a5a8c", "#2a3558", "#7a8cc0"],
    ["#8c4a5a", "#582a38", "#c07a8c"],
    ["#4a8c6a", "#2a5840", "#7ac09a"],
    ["#8c7a3a", "#585028", "#c0b07a"],
    ["#5a4a8c", "#382a58", "#8a7ac0"],
    ["#3a6a8c", "#224458", "#6a9ac0"],
    ["#7a7a8a", "#4a4a58", "#a0a0b0"],
    ["#8c5a2a", "#583820", "#c08a5a"],
  ];

  const ACC = ["none", "ribbon", "hairclip", "crown", "hood", "horns", "halo", "glasses", "flower", "earring", "mask", "hat", "butterfly", "star"];

  /* ---------- 脸型（三种基础）---------- */
  function facePath(shape) {
    if (shape === 0) {
      return "M150 100 C122 100 100 124 100 154 C100 196 122 218 150 218 C178 218 200 196 200 154 C200 124 178 100 150 100 Z";
    }
    if (shape === 1) {
      return "M150 102 C124 102 104 124 104 156 C104 200 124 220 150 220 C176 220 196 200 196 156 C196 124 176 102 150 102 Z";
    }
    return "M150 100 C126 100 108 124 108 156 C108 192 128 224 150 224 C172 224 192 192 192 156 C192 124 174 100 150 100 Z";
  }

  /* ---------- 后发（5 种发型）---------- */
  function hairBack(style) {
    const g = "url(#hg)";
    if (style === 0) { // 长直
      return `<path d="M96 144 C88 184 84 270 96 360 C104 392 146 398 150 398 C154 398 196 392 204 360 C216 270 212 184 204 144 C204 118 180 96 150 96 C120 96 96 118 96 144 Z" fill="${g}"/>
        <path d="M100 200 C92 240 92 290 102 330" stroke="#000" stroke-width="0.6" fill="none" opacity="0.18"/>`;
    }
    if (style === 1) { // 双马尾
      return `<path d="M108 144 C100 176 104 226 132 246 C144 254 156 254 168 246 C196 226 200 176 192 144 C190 118 174 96 150 96 C126 96 110 118 108 144 Z" fill="${g}"/>
        <path d="M108 146 C86 178 56 250 46 330 C42 358 78 366 90 338 C96 300 112 222 124 184 Z" fill="${g}"/>
        <path d="M192 146 C214 178 244 250 254 330 C258 358 222 366 210 338 C204 300 188 222 176 184 Z" fill="${g}"/>
        <circle cx="96" cy="170" r="4" fill="#e86aa0"/><circle cx="204" cy="170" r="4" fill="#e86aa0"/>`;
    }
    if (style === 2) { // 短发波波头
      return `<path d="M100 144 C92 184 110 226 150 226 C190 226 208 184 200 144 C198 118 176 96 150 96 C124 96 102 118 100 144 Z" fill="${g}"/>
        <path d="M100 184 C108 220 132 226 150 226 C168 226 192 220 200 184" stroke="#000" stroke-width="0.6" fill="none" opacity="0.2"/>`;
    }
    if (style === 3) { // 高马尾
      return `<path d="M108 142 C104 174 120 204 150 214 C180 204 196 174 192 142 C190 118 174 96 150 96 C126 96 110 118 108 142 Z" fill="${g}"/>
        <path d="M150 214 C172 246 192 308 190 366 C188 392 154 396 152 366 C150 326 144 266 138 222 Z" fill="${g}"/>
        <circle cx="150" cy="216" r="4" fill="#e8c878"/>`;
    }
    // 侧分长直（一侧遮眼）
    return `<path d="M98 144 C92 184 88 264 102 344 C112 380 154 392 204 384 C232 364 222 304 212 224 C206 184 200 150 198 142 C198 116 176 96 150 96 C122 96 98 116 98 144 Z" fill="${g}"/>
      <path d="M198 142 C186 138 174 142 164 152 C156 162 150 174 148 188 C146 196 148 204 152 210" stroke="#000" stroke-width="0.6" fill="none" opacity="0.18"/>`;
  }

  /* ---------- 前发 ---------- */
  function hairFront(style) {
    const g = "url(#hg)";
    if (style === 4) {
      return `<path d="M102 144 C102 112 122 92 150 92 C178 92 198 112 198 144 C188 130 178 124 162 124 C150 124 140 130 130 140 C124 148 114 154 106 152 Z" fill="${g}"/>
        <path d="M196 142 C184 134 172 132 160 138 C148 146 142 158 138 170 C136 176 138 182 142 186 L142 154 C146 148 154 142 166 138 C178 136 142 142 196 142 Z" fill="${g}" opacity="0.95"/>`;
    }
    if (style === 2) {
      return `<path d="M102 144 C102 112 122 92 150 92 C178 92 198 112 198 144 C188 128 176 122 150 122 C124 122 112 128 102 144 Z" fill="${g}"/>
        <path d="M150 92 L140 120 L150 134 L160 120 Z" fill="${g}" opacity="0.6"/>`;
    }
    return `<path d="M102 144 C102 112 122 92 150 92 C178 92 198 112 198 144 C188 128 178 124 150 124 C124 124 112 128 102 144 Z" fill="${g}"/>
      <path d="M150 92 C148 114 146 130 140 146 L138 152 L150 140 L162 152 L160 146 C154 130 152 114 150 92 Z" fill="${g}" opacity="0.85"/>`;
  }

  /* ---------- 眼睛（含眉/睫毛/虹膜）---------- */
  function eyeDetailed(color, expr) {
    if (expr === 3) {
      return `<path d="M115 168 q12 -7 24 0" stroke="#1a1424" stroke-width="2.5" fill="none" stroke-linecap="round"/>
        <path d="M161 168 q12 -7 24 0" stroke="#1a1424" stroke-width="2.5" fill="none" stroke-linecap="round"/>
        <path d="M114 156 q10 -4 22 -2" stroke="#3a2a2a" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.7"/>
        <path d="M164 154 q10 -2 22 3" stroke="#3a2a2a" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.7"/>`;
    }
    return `<g>
      <!-- 眉 -->
      <path d="M112 156 q10 -5 22 -3" stroke="#3a2a2a" stroke-width="2" fill="none" stroke-linecap="round"/>
      <path d="M166 153 q10 -2 22 3" stroke="#3a2a2a" stroke-width="2" fill="none" stroke-linecap="round"/>
      <!-- 眼白 -->
      <ellipse cx="127" cy="168" rx="11" ry="7.5" fill="#ffffff"/>
      <ellipse cx="175" cy="168" rx="11" ry="7.5" fill="#ffffff"/>
      <!-- 虹膜 -->
      <circle cx="127" cy="168" r="6.5" fill="${color}"/>
      <circle cx="175" cy="168" r="6.5" fill="${color}"/>
      <circle cx="127" cy="168" r="6.5" fill="none" stroke="#000" stroke-width="0.7" opacity="0.35"/>
      <circle cx="175" cy="168" r="6.5" fill="none" stroke="#000" stroke-width="0.7" opacity="0.35"/>
      <!-- 瞳孔 -->
      <circle cx="127" cy="168" r="3" fill="#0a0a14"/>
      <circle cx="175" cy="168" r="3" fill="#0a0a14"/>
      <!-- 高光 -->
      <circle cx="130" cy="165" r="2.2" fill="#ffffff"/>
      <circle cx="178" cy="165" r="2.2" fill="#ffffff"/>
      <circle cx="124" cy="170" r="0.9" fill="#ffffff"/>
      <circle cx="172" cy="170" r="0.9" fill="#ffffff"/>
      <!-- 上眼睑线 -->
      <path d="M115 162 q12 -9 24 0" stroke="#1a1424" stroke-width="2" fill="none" stroke-linecap="round"/>
      <path d="M163 162 q12 -9 24 0" stroke="#1a1424" stroke-width="2" fill="none" stroke-linecap="round"/>
      <!-- 睫毛 -->
      <path d="M118 160 l-1 -3" stroke="#1a1424" stroke-width="1.2" stroke-linecap="round"/>
      <path d="M139 160 l1 -3" stroke="#1a1424" stroke-width="1.2" stroke-linecap="round"/>
      <path d="M166 160 l-1 -3" stroke="#1a1424" stroke-width="1.2" stroke-linecap="round"/>
      <path d="M187 160 l1 -3" stroke="#1a1424" stroke-width="1.2" stroke-linecap="round"/>
      <!-- 下眼睑 -->
      <path d="M118 174 q9 4 18 0" stroke="#3a2a2a" stroke-width="0.5" fill="none" opacity="0.45"/>
      <path d="M166 174 q9 4 18 0" stroke="#3a2a2a" stroke-width="0.5" fill="none" opacity="0.45"/>
    </g>`;
  }

  /* ---------- 嘴 ---------- */
  function mouthDetailed(expr) {
    if (expr === 0) return `<path d="M141 198 q9 7 18 0" stroke="#a05050" stroke-width="2" fill="none" stroke-linecap="round"/>
      <path d="M143 200 q7 4 14 0" stroke="#ff9ab0" stroke-width="0.6" fill="none" opacity="0.5"/>`;
    if (expr === 1) return `<line x1="142" y1="200" x2="158" y2="200" stroke="#a05050" stroke-width="2" stroke-linecap="round"/>`;
    if (expr === 2) return `<path d="M140 197 q10 9 20 3" stroke="#a05050" stroke-width="2" fill="none" stroke-linecap="round"/>`;
    return `<path d="M143 200 q3 2 6 0 q3 2 6 0" stroke="#c06868" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
  }

  /* ---------- 配饰 ---------- */
  function accessorySVG(acc, el) {
    const ehex = ELEM_HEX[el];
    if (acc === "none") return "";
    if (acc === "ribbon") return `<path d="M138 100 L114 86 L130 108 Z" fill="#e86aa0"/><path d="M162 100 L186 86 L170 108 Z" fill="#e86aa0"/><circle cx="150" cy="104" r="5" fill="#ff8ab0"/><circle cx="150" cy="104" r="2" fill="#fff"/>`;
    if (acc === "hairclip") return `<rect x="118" y="108" width="64" height="9" rx="4" fill="#e8c878" stroke="#a8863f" stroke-width="0.6" transform="rotate(-6 150 113)"/><circle cx="150" cy="113" r="3" fill="#ff8ab0"/>`;
    if (acc === "crown") return `<path d="M126 104 L132 84 L144 98 L150 80 L156 98 L168 84 L174 104 Z" fill="#e8c878" stroke="#a8863f" stroke-width="1"/><circle cx="150" cy="94" r="2.5" fill="#ff5f5f"/><circle cx="132" cy="92" r="1.5" fill="#5fd0ff"/><circle cx="168" cy="92" r="1.5" fill="#5fd0ff"/>`;
    if (acc === "hood") return `<path d="M104 150 C100 110 126 90 150 90 C174 90 200 110 196 150 L196 170 C174 176 126 176 104 170 Z" fill="${ehex}" opacity="0.85"/>
      <path d="M150 90 L150 170" stroke="#000" stroke-width="0.5" opacity="0.3"/>`;
    if (acc === "horns") return `<path d="M112 116 Q98 100 104 80" stroke="#e8e0d0" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M188 116 Q202 100 196 80" stroke="#e8e0d0" stroke-width="7" fill="none" stroke-linecap="round"/>
      <ellipse cx="104" cy="80" rx="3" ry="2" fill="#a82a3a"/><ellipse cx="196" cy="80" rx="3" ry="2" fill="#a82a3a"/>`;
    if (acc === "halo") return `<ellipse cx="150" cy="84" rx="24" ry="7" fill="none" stroke="#ffe9a8" stroke-width="3.5" opacity="0.9"/>
      <ellipse cx="150" cy="84" rx="28" ry="9" fill="none" stroke="#ffe9a8" stroke-width="0.8" opacity="0.4"/>`;
    if (acc === "glasses") return `<circle cx="127" cy="168" r="14" fill="none" stroke="#2a2a3a" stroke-width="2.2"/><circle cx="175" cy="168" r="14" fill="none" stroke="#2a2a3a" stroke-width="2.2"/><line x1="141" y1="168" x2="161" y2="168" stroke="#2a2a3a" stroke-width="2.2"/>
      <path d="M110 158 L116 162" stroke="#2a2a3a" stroke-width="2"/><path d="M192 158 L186 162" stroke="#2a2a3a" stroke-width="2"/>`;
    if (acc === "flower") return `<g transform="translate(150,100)"><circle cx="-8" cy="0" r="5" fill="#ff9ab0"/><circle cx="8" cy="0" r="5" fill="#ff9ab0"/><circle cx="0" cy="-8" r="5" fill="#ff9ab0"/><circle cx="0" cy="8" r="5" fill="#ff9ab0"/><circle r="4" fill="#ffe9a8"/><circle r="2" fill="#fff"/></g>`;
    if (acc === "earring") return `<circle cx="196" cy="180" r="3.5" fill="#e8c878"/><circle cx="196" cy="180" r="1.5" fill="#ff5f5f"/><circle cx="104" cy="180" r="3.5" fill="#e8c878"/><circle cx="104" cy="180" r="1.5" fill="#ff5f5f"/>`;
    if (acc === "mask") return `<path d="M150 174 L172 188 L150 208 L128 188 Z" fill="#2a2a38" stroke="#000" stroke-width="0.6" opacity="0.85"/><circle cx="142" cy="186" r="2" fill="${ehex}"/><circle cx="158" cy="186" r="2" fill="${ehex}"/>`;
    if (acc === "hat") return `<path d="M118 108 C118 76 182 76 182 108 Z" fill="${ehex}" opacity="0.9"/><rect x="106" y="106" width="88" height="12" rx="6" fill="${ehex}"/>
      <path d="M150 76 L150 96" stroke="#a8863f" stroke-width="1.5"/>`;
    if (acc === "butterfly") return `<g transform="translate(150,100)"><path d="M-10 -4 Q-14 -12 -4 -8 Q2 -6 -4 2 Z" fill="#e86aa0" stroke="#a82a3a" stroke-width="0.5"/><path d="M10 -4 Q14 -12 4 -8 Q-2 -6 4 2 Z" fill="#e86aa0" stroke="#a82a3a" stroke-width="0.5"/><line x1="-2" y1="-4" x2="2" y2="-4" stroke="#2a1424" stroke-width="0.8"/><circle r="1.5" fill="#2a1424"/></g>`;
    if (acc === "star") return `<g transform="translate(150,98)"><path d="M0 -10 L3 -3 L10 -3 L4 5 L6 12 L0 8 L-6 12 L-4 5 L-10 -3 L-3 -3 Z" fill="#ffe9a8" stroke="#a8863f" stroke-width="0.8"/><circle r="2" fill="#fff"/></g>`;
    return "";
  }

  /* ---------- 制服（6 种）---------- */
  function outfitSVG(type, ob, os, ol, el) {
    const ehex = ELEM_HEX[el];
    if (type === 0) { // 铠甲骑士
      return `<path d="M88 420 C88 300 108 250 150 250 C192 250 212 300 212 420 Z" fill="url(#cg)"/>
        <ellipse cx="100" cy="270" rx="20" ry="14" fill="${ob}"/>
        <ellipse cx="200" cy="270" rx="20" ry="14" fill="${ob}"/>
        <path d="M120 280 L150 258 L180 280 L175 360 L150 384 L125 360 Z" fill="${ol}" opacity="0.8"/>
        <line x1="150" y1="258" x2="150" y2="384" stroke="${os}" stroke-width="1.6"/>
        <circle cx="150" cy="304" r="6" fill="${ehex}" stroke="${os}" stroke-width="1"/>
        <path d="M118 262 L150 250 L182 262 L176 280 L150 274 L124 280 Z" fill="${os}" opacity="0.9"/>`;
    }
    if (type === 1) { // 法师长袍
      return `<path d="M86 420 C88 320 110 260 150 260 C190 260 212 320 214 420 Z" fill="url(#cg)"/>
        <path d="M122 286 Q150 274 178 286 L172 360 L150 372 L128 360 Z" fill="${ol}" opacity="0.7"/>
        <circle cx="150" cy="294" r="7" fill="${ehex}" opacity="0.9"/>
        <circle cx="150" cy="294" r="3" fill="#fff" opacity="0.7"/>
        <path d="M118 262 L150 252 L182 262 L176 280 L150 274 L124 280 Z" fill="${os}" opacity="0.9"/>`;
    }
    if (type === 2) { // 弓手轻甲
      return `<path d="M88 420 C90 310 112 260 150 260 C188 260 210 310 212 420 Z" fill="url(#cg)"/>
        <path d="M96 280 L150 248 L204 280 L195 340 L150 354 L105 340 Z" fill="${ol}" opacity="0.55"/>
        <path d="M118 262 L150 252 L182 262 L176 280 L150 274 L124 280 Z" fill="${os}" opacity="0.9"/>
        <line x1="124" y1="320" x2="176" y2="320" stroke="${os}" stroke-width="1.5" opacity="0.6"/>
        <path d="M180 320 L196 360" stroke="${ob}" stroke-width="3" stroke-linecap="round" opacity="0.6"/>`;
    }
    if (type === 3) { // 祭司圣服
      return `<path d="M88 420 C92 330 114 274 150 274 C186 274 208 330 212 420 Z" fill="url(#cg)"/>
        <path d="M124 286 L150 270 L176 286 L172 360 L150 376 L128 360 Z" fill="${ol}" opacity="0.75"/>
        <line x1="150" y1="274" x2="150" y2="376" stroke="${os}" stroke-width="1"/>
        <line x1="130" y1="320" x2="170" y2="320" stroke="${os}" stroke-width="0.8" opacity="0.6"/>
        <path d="M118 262 L150 252 L182 262 L176 280 L150 274 L124 280 Z" fill="${os}" opacity="0.9"/>
        <circle cx="150" cy="300" r="4" fill="${ehex}"/>`;
    }
    if (type === 4) { // 刺客夜行
      return `<path d="M84 420 C82 310 104 250 150 250 C196 250 218 310 216 420 Z" fill="url(#cg)"/>
        <path d="M120 280 L150 268 L180 280 L185 360 L150 380 L115 360 Z" fill="${ol}" opacity="0.5"/>
        <path d="M118 262 L150 252 L182 262 L176 280 L150 274 L124 280 Z" fill="${os}" opacity="0.9"/>
        <circle cx="150" cy="296" r="3" fill="${ehex}" opacity="0.7"/>
        <path d="M130 326 L170 326" stroke="${os}" stroke-width="0.8" opacity="0.5"/>`;
    }
    // 5: 学院风
    return `<path d="M88 420 C90 310 112 260 150 260 C188 260 210 310 212 420 Z" fill="url(#cg)"/>
      <path d="M130 268 L150 256 L170 268 L168 340 L150 358 L132 340 Z" fill="${ol}" opacity="0.7"/>
      <line x1="150" y1="256" x2="150" y2="358" stroke="${os}" stroke-width="1.2"/>
      <path d="M118 262 L150 252 L182 262 L176 280 L150 274 L124 280 Z" fill="${os}" opacity="0.9"/>
      <circle cx="150" cy="288" r="3" fill="${ehex}"/>
      <circle cx="150" cy="308" r="3" fill="${ehex}"/>
      <path d="M132 324 L168 324" stroke="${os}" stroke-width="0.6" opacity="0.6"/>`;
  }

  /* ---------- 颜色工具 ---------- */
  function shade(hex, f) {
    const n = parseInt(hex.slice(1), 16);
    let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    r = Math.round(r * f); g = Math.round(g * f); b = Math.round(b * f);
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  /* ---------- 渲染主入口 ---------- */
  function render(char) {
    const r = mulberry32(hashStr(char.id + "::" + char.name));
    const el = char.element || "light";
    const ehex = ELEM_HEX[el];

    const hair = HAIR[Math.floor(r() * HAIR.length)];
    const skin = SKIN[Math.floor(r() * SKIN.length)];
    const eye = EYES[Math.floor(r() * EYES.length)];
    const outfit = OUTFIT[Math.floor(r() * OUTFIT.length)];
    const acc = ACC[Math.floor(r() * ACC.length)];
    const hairStyle = Math.floor(r() * 5);
    const expr = Math.floor(r() * 4);
    const faceShape = Math.floor(r() * 3);
    const outfitT = Math.floor(r() * 6);

    const hb = hair[0], hs = hair[1], hl = hair[2];
    const ob = outfit[0], os = outfit[1], ol = outfit[2];

    const backHair = hairBack(hairStyle);
    const frontHair = hairFront(hairStyle);
    const outfitPath = outfitSVG(outfitT, ob, os, ol, el);

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 420" width="300" height="420">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="${shade(ehex, 0.4)}"/>
          <stop offset="0.5" stop-color="#161c34"/>
          <stop offset="1" stop-color="#080b18"/>
        </linearGradient>
        <radialGradient id="aura" cx="0.5" cy="0.4" r="0.6">
          <stop offset="0" stop-color="${ehex}" stop-opacity="0.6"/>
          <stop offset="1" stop-color="${ehex}" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="hg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="${hl}"/>
          <stop offset="0.45" stop-color="${hb}"/>
          <stop offset="1" stop-color="${hs}"/>
        </linearGradient>
        <linearGradient id="cg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="${ol}"/>
          <stop offset="0.5" stop-color="${ob}"/>
          <stop offset="1" stop-color="${os}"/>
        </linearGradient>
      </defs>
      <rect width="300" height="420" fill="url(#bg)"/>
      <circle cx="150" cy="180" r="160" fill="url(#aura)"/>
      <g opacity="0.35" stroke="${ehex}" stroke-width="0.5" fill="none">
        <circle cx="150" cy="180" r="130"/>
        <circle cx="150" cy="180" r="150"/>
      </g>
      ${backHair}
      ${outfitPath}
      <!-- 脖子 -->
      <path d="M134 204 L138 234 L162 234 L166 204" fill="${skin[0]}"/>
      <path d="M134 204 L138 234 L162 234 L166 204" fill="none" stroke="${skin[1]}" stroke-width="0.7" opacity="0.4"/>
      <!-- 脸 -->
      <path d="${facePath(faceShape)}" fill="${skin[0]}"/>
      <path d="${facePath(faceShape)}" fill="none" stroke="${skin[1]}" stroke-width="0.7" opacity="0.3"/>
      <!-- 鼻 -->
      <path d="M148 178 q2 5 -2 7" stroke="${skin[1]}" stroke-width="0.7" fill="none" opacity="0.45"/>
      <!-- 腮红 -->
      <ellipse cx="120" cy="186" rx="9" ry="4" fill="#ff9ab0" opacity="0.4"/>
      <ellipse cx="180" cy="186" rx="9" ry="4" fill="#ff9ab0" opacity="0.4"/>
      <!-- 眼 -->
      ${eyeDetailed(eye, expr)}
      <!-- 嘴 -->
      ${mouthDetailed(expr)}
      <!-- 发丝高光 -->
      <path d="M128 102 Q150 92 172 102 Q160 108 150 104 Q140 108 128 102" fill="#ffffff" opacity="0.3"/>
      ${frontHair}
      ${accessorySVG(acc, el)}
      <!-- 元素徽记 -->
      <g transform="translate(238,26)">
        <circle r="16" fill="#080b18" stroke="${ehex}" stroke-width="2"/>
        <circle r="9" fill="${ehex}"/>
        <circle r="4" fill="#ffffff" opacity="0.6"/>
      </g>
    </svg>`;
  }

  function uri(char) {
    return "data:image/svg+xml;utf8," + encodeURIComponent(render(char));
  }

  global.Portrait = { render, uri };
})(window);