/* ============================================================
   500 角色库生成器
   命名池 × 原型(职业) × 六属性 × 稀有度 × 技能库 × 宝具库
   由索引确定性生成，保证每次加载角色一致
   ============================================================ */
(function (global) {
  "use strict";

  function hashStr(s) { let h = 2166136261 >>> 0; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function mulberry32(a) { return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function shuffle(arr, seed) { const r = mulberry32(seed); const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  const ELEMS = ["fire", "water", "wind", "earth", "light", "dark"];
  const ELNAME = { fire: "火", water: "水", wind: "风", earth: "土", light: "光", dark: "暗" };

  /* ---- 命名池 ---- */
  const NAME_A = ["星", "月", "炎", "霜", "风", "雷", "苍", "辉", "影", "灵", "曦", "夜", "曜", "岚", "云", "雪", "绯", "青", "紫", "白", "玄", "凛", "珀", "莲", "瑶", "璃", "弦", "尘", "刹", "鸣"];
  const NAME_B = ["岚", "澈", "鸣", "璃", "珂", "焰", "凌", "羽", "音", "汐", "曜", "瑾", "烨", "琪", "朔", "琉", "曦", "瞳", "歌", "语", "梦", "祈", "凛", "遥", "筝", "弦", "芷", "苏", "辰", "遥"];

  /* ---- 原型（职业）---- */
  const ARCHETYPES = [
    { key: "剑士", title: "剑士", hp: 1500, atk: 300, def: 110, deck: ["B", "B", "A", "A", "Q"], npType: "single", skills: ["强袭", "战意", "连斩"] },
    { key: "术士", title: "术士", hp: 1300, atk: 330, def: 90, deck: ["B", "A", "A", "A", "Q"], npType: "all", skills: ["奥术爆发", "充能", "虚弱"] },
    { key: "弓手", title: "弓手", hp: 1350, atk: 300, def: 90, deck: ["B", "A", "Q", "Q", "Q"], npType: "all", skills: ["疾风", "锐眼", "破甲"] },
    { key: "骑士", title: "骑士", hp: 1750, atk: 250, def: 150, deck: ["B", "B", "A", "Q", "Q"], npType: "single", skills: ["嘲讽", "铁壁", "强袭"] },
    { key: "刺客", title: "刺客", hp: 1250, atk: 340, def: 80, deck: ["B", "A", "Q", "Q", "Q"], npType: "single", skills: ["连斩", "暗蚀", "疾风"] },
    { key: "医者", title: "医者", hp: 1400, atk: 260, def: 100, deck: ["B", "A", "A", "Q", "Q"], npType: "heal", skills: ["治愈", "群愈", "护盾"] },
    { key: "战姬", title: "战姬", hp: 1600, atk: 330, def: 100, deck: ["B", "B", "B", "A", "Q"], npType: "single", skills: ["猛攻", "强袭", "战意"] },
    { key: "守卫", title: "守卫", hp: 1850, atk: 240, def: 160, deck: ["B", "B", "A", "Q", "Q"], npType: "single", skills: ["铁壁", "嘲讽", "破甲"] },
    { key: "祭祀", title: "祭祀", hp: 1350, atk: 270, def: 105, deck: ["B", "A", "A", "Q", "Q"], npType: "heal", skills: ["圣光", "护盾", "充能"] },
    { key: "魔导", title: "魔导", hp: 1280, atk: 340, def: 85, deck: ["B", "A", "A", "A", "Q"], npType: "all", skills: ["蚀魂", "奥术爆发", "虚弱"] },
    { key: "游侠", title: "游侠", hp: 1400, atk: 310, def: 95, deck: ["B", "A", "Q", "Q", "Q"], npType: "all", skills: ["疾风", "锐眼", "连斩"] },
    { key: "圣骑", title: "圣骑", hp: 1650, atk: 280, def: 130, deck: ["B", "B", "A", "A", "Q"], npType: "single", skills: ["圣光", "铁壁", "战意"] },
  ];

  /* ---- 技能模板（元素在生成时烘焙） ---- */
  const SKILL_LIB = {
    "强袭": { name: "强袭", cd: 4, fx: (el) => [{ kind: "dmg", target: "single_enemy", element: el, mult: 2.8 }] },
    "连斩": { name: "连斩", cd: 4, fx: (el) => [{ kind: "dmg", target: "single_enemy", element: el, mult: 2.2 }] },
    "奥术爆发": { name: "奥术爆发", cd: 5, fx: (el) => [{ kind: "dmg", target: "all_enemy", element: el, mult: 1.8 }] },
    "治愈": { name: "治愈", cd: 4, fx: () => [{ kind: "heal", target: "party", amount: 900 }] },
    "群愈": { name: "群愈", cd: 5, fx: () => [{ kind: "heal", target: "party", amount: 700 }] },
    "战意": { name: "战意", cd: 6, fx: () => [{ kind: "buff", target: "self", stat: "atk", value: 0.30, turns: 3 }] },
    "猛攻": { name: "猛攻", cd: 5, fx: () => [{ kind: "buff", target: "self", stat: "atk", value: 0.40, turns: 2 }] },
    "铁壁": { name: "铁壁", cd: 5, fx: () => [{ kind: "buff", target: "party", stat: "def", value: 0.25, turns: 3 }] },
    "护盾": { name: "护盾", cd: 5, fx: () => [{ kind: "buff", target: "party", stat: "def", value: 0.30, turns: 3 }] },
    "锐眼": { name: "锐眼", cd: 5, fx: () => [{ kind: "buff", target: "self", stat: "crit", value: 0.40, turns: 3 }] },
    "破甲": { name: "破甲", cd: 5, fx: () => [{ kind: "buff", target: "single_enemy", stat: "def", value: -0.30, turns: 3 }] },
    "虚弱": { name: "虚弱", cd: 5, fx: () => [{ kind: "buff", target: "single_enemy", stat: "atk", value: -0.30, turns: 3 }] },
    "暗蚀": { name: "暗蚀", cd: 5, fx: () => [{ kind: "dot", target: "single_enemy", value: 160, turns: 3 }] },
    "蚀魂": { name: "蚀魂", cd: 6, fx: () => [{ kind: "dot", target: "all_enemy", value: 120, turns: 3 }] },
    "嘲讽": { name: "嘲讽", cd: 5, fx: () => [{ kind: "taunt", target: "self", turns: 2 }, { kind: "buff", target: "self", stat: "def", value: 0.20, turns: 2 }] },
    "充能": { name: "充能", cd: 6, fx: () => [{ kind: "npcharge", target: "self", value: 40 }] },
    "疾风": { name: "疾风", cd: 4, fx: (el) => [{ kind: "dmg", target: "single_enemy", element: el, mult: 2.0 }, { kind: "buff", target: "self", stat: "crit", value: 0.20, turns: 3 }] },
    "圣光": { name: "圣光", cd: 5, fx: () => [{ kind: "heal", target: "party", amount: 1000 }, { kind: "buff", target: "party", stat: "def", value: 0.15, turns: 2 }] },
  };

  const NP_EPITHET = ["裁决", "破灭", "圣辉", "月蚀", "狂澜", "风暴", "壁垒", "天罚", "星河", "轮回", "辉光", "幽冥", "燎原", "霜华", "雷鸣", "苍穹", "深渊", "晨曦", "幻梦", "永劫", "疾岚", "苍海", "赤焰", "玄冰", "碎星", "龙吟", "凤翔", "流萤", "挽歌", "誓约"];
  const NP_MULT = { single: { R: 5.0, SR: 6.0, SSR: 7.0 }, all: { R: 4.0, SR: 4.8, SSR: 5.5 } };
  const RARITY_MULT = { R: 1.0, SR: 1.15, SSR: 1.35 };
  const BASE_MAX = { R: 40, SR: 60, SSR: 80 };

  function skillDesc(name, fxEl, element) {
    const effects = fxEl(element);
    return effects.map((e) => {
      if (e.kind === "dmg") return (e.target === "all_enemy" ? "敌方全体" : "敌方单体") + ELNAME[e.element] + "属性伤害(" + Math.round(e.mult * 100) + "%)";
      if (e.kind === "heal") return (e.target === "party" ? "全体" : "自身") + "回复" + e.amount + "HP";
      if (e.kind === "buff") { const s = { atk: "攻击", def: "防御", crit: "暴击" }[e.stat]; const t = e.target === "party" ? "全队" : e.target === "self" ? "自身" : "敌方"; return t + s + (e.value > 0 ? "+" : "") + Math.round(e.value * 100) + "%(" + e.turns + "回合)"; }
      if (e.kind === "dot") return (e.target === "all_enemy" ? "敌方全体" : "敌方单体") + "暗蚀(每回合" + e.value + "伤," + e.turns + "回合)";
      if (e.kind === "taunt") return "自身嘲讽(" + e.turns + "回合)";
      if (e.kind === "npcharge") return "自身NP+" + e.value;
      return "";
    }).join("，");
  }

  function genProcedural(idx, rarity) {
    const rng = mulberry32(hashStr("pro" + idx));
    const arch = ARCHETYPES[Math.floor(rng() * ARCHETYPES.length)];
    const element = ELEMS[Math.floor(rng() * ELEMS.length)];
    const name = NAME_A[idx % NAME_A.length] + NAME_B[Math.floor(idx / NAME_A.length) % NAME_B.length];
    const rm = RARITY_MULT[rarity];
    const jitter = 0.95 + rng() * 0.1;

    const hp = Math.round(arch.hp * rm * jitter);
    const atk = Math.round(arch.atk * rm * jitter);
    const def = Math.round(arch.def * rm * jitter);

    // 技能：从原型技能池中选 2 个（不同）
    const pool = shuffle(arch.skills, hashStr("sk" + idx));
    const s1 = SKILL_LIB[pool[0]], s2 = SKILL_LIB[pool[1]];
    const skillA = { name: s1.name, cd: s1.cd, desc: skillDesc(s1.name, s1.fx, element), effects: s1.fx(element) };
    const skillB = { name: s2.name, cd: s2.cd, desc: skillDesc(s2.name, s2.fx, element), effects: s2.fx(element) };

    // 宝具
    let np;
    if (arch.npType === "heal") {
      np = { name: ELNAME[element] + "之" + NP_EPITHET[Math.floor(rng() * NP_EPITHET.length)], mult: 0, type: "heal", element, healRatio: 0.5, desc: "全体回复50%HP并防御+30%（3回合）" };
    } else {
      const mult = NP_MULT[arch.npType][rarity];
      np = { name: ELNAME[element] + "之" + NP_EPITHET[Math.floor(rng() * NP_EPITHET.length)], mult, type: arch.npType, element, desc: "对敌方" + (arch.npType === "all" ? "全体" : "单体") + "造成" + ELNAME[element] + "属性伤害" };
      if (arch.npType === "all" && rng() < 0.3) np.debuff = { stat: "atk", value: 0.2, turns: 3 };
    }

    const pid = "p" + (1000 + idx);
    const aiArt = global.AI_ART && global.AI_ART[pid];
    return {
      id: pid, name, title: arch.title, rarity, element,
      artType: aiArt ? "img" : "svg", art: aiArt || "procedural", baseMax: BASE_MAX[rarity],
      hp, atk, def, deck: arch.deck, np,
      skills: [skillA, skillB],
      passive: { name: ELNAME[element] + "之加护", desc: ELNAME[element] + "属性伤害 +10%" },
    };
  }

  /* ---- 六位初始英灵（AI 立绘旗舰，保留） ---- */
  const HANDCRAFTED = {
    alicia: {
      id: "alicia", name: "艾莉西亚", title: "圣剑使", rarity: "SSR", element: "light", artType: "img", art: "assets/alicia.png",
      hp: 1700, atk: 380, def: 120, baseMax: 80, deck: ["B", "B", "A", "A", "Q"],
      np: { name: "圣辉裁断", mult: 7.0, type: "single", element: "light", desc: "对敌方单体造成强力光属性伤害" },
      skills: [
        { name: "圣剑辉光", cd: 5, desc: "自身攻击+30%（3回合）并回复800HP", effects: [{ kind: "buff", target: "self", stat: "atk", value: 0.30, turns: 3 }, { kind: "heal", target: "self", amount: 800 }] },
        { name: "不屈意志", cd: 6, desc: "自身回复1500HP，防御+20%（3回合）", effects: [{ kind: "heal", target: "self", amount: 1500 }, { kind: "buff", target: "self", stat: "def", value: 0.20, turns: 3 }] },
      ],
      passive: { name: "光之加护", desc: "光属性伤害 +10%" },
    },
    luna: {
      id: "luna", name: "露娜", title: "冥月之姬", rarity: "SSR", element: "dark", artType: "img", art: "assets/luna.png",
      hp: 1500, atk: 430, def: 100, baseMax: 80, deck: ["B", "A", "A", "A", "Q"],
      np: { name: "冥月蚀", mult: 5.5, type: "all", element: "dark", desc: "对敌方全体造成强力暗属性伤害并降攻20%（3回合）", debuff: { stat: "atk", value: 0.20, turns: 3 } },
      skills: [
        { name: "月之诅咒", cd: 5, desc: "敌方单体攻击-30%（3回合）并施加暗蚀", effects: [{ kind: "buff", target: "single_enemy", stat: "atk", value: -0.30, turns: 3 }, { kind: "dot", target: "single_enemy", value: 160, turns: 3 }] },
        { name: "暗夜帷幕", cd: 6, desc: "自身攻击+30%（3回合）", effects: [{ kind: "buff", target: "self", stat: "atk", value: 0.30, turns: 3 }] },
      ],
      passive: { name: "暗之加护", desc: "暗属性伤害 +10%" },
    },
    kars: {
      id: "kars", name: "卡尔斯", title: "赤焰剑士", rarity: "SR", element: "fire", artType: "img", art: "assets/kars.png",
      hp: 1550, atk: 360, def: 110, baseMax: 60, deck: ["B", "B", "B", "A", "Q"],
      np: { name: "炎狱裂空斩", mult: 7.5, type: "single", element: "fire", desc: "对敌方单体造成超强力火属性伤害" },
      skills: [
        { name: "烈焰斩", cd: 4, desc: "对敌方单体造成火属性伤害（350%）", effects: [{ kind: "dmg", target: "single_enemy", element: "fire", mult: 3.5 }] },
        { name: "战意激昂", cd: 6, desc: "自身攻击+35%（3回合）", effects: [{ kind: "buff", target: "self", stat: "atk", value: 0.35, turns: 3 }] },
      ],
      passive: { name: "火之加护", desc: "火属性伤害 +10%" },
    },
    sylvie: {
      id: "sylvie", name: "希尔薇", title: "疾风弓手", rarity: "SR", element: "wind", artType: "img", art: "assets/sylvie.png",
      hp: 1400, atk: 340, def: 95, baseMax: 60, deck: ["B", "A", "Q", "Q", "Q"],
      np: { name: "疾风暴雨", mult: 5.0, type: "all", element: "wind", desc: "对敌方全体造成强力风属性伤害" },
      skills: [
        { name: "疾风之矢", cd: 4, desc: "敌方单体风属性伤害（300%），自身暴击+30%（3回合）", effects: [{ kind: "dmg", target: "single_enemy", element: "wind", mult: 3.0 }, { kind: "buff", target: "self", stat: "crit", value: 0.30, turns: 3 }] },
        { name: "鹰眼", cd: 5, desc: "自身暴击率+40%（3回合）", effects: [{ kind: "buff", target: "self", stat: "crit", value: 0.40, turns: 3 }] },
      ],
      passive: { name: "风之加护", desc: "风属性伤害 +10%" },
    },
    mia: {
      id: "mia", name: "米娅", title: "苍海术士", rarity: "SR", element: "water", artType: "img", art: "assets/mia.png",
      hp: 1500, atk: 300, def: 105, baseMax: 60, deck: ["B", "A", "A", "Q", "Q"],
      np: { name: "苍海之愈", mult: 0, type: "heal", element: "water", healRatio: 0.5, desc: "全体回复大量HP并防御+30%（3回合）" },
      skills: [
        { name: "治愈之泉", cd: 4, desc: "全体回复900HP", effects: [{ kind: "heal", target: "party", amount: 900 }] },
        { name: "流水护盾", cd: 5, desc: "全队防御+30%（3回合）", effects: [{ kind: "buff", target: "party", stat: "def", value: 0.30, turns: 3 }] },
      ],
      passive: { name: "水之加护", desc: "水属性伤害 +10%" },
    },
    gray: {
      id: "gray", name: "格雷", title: "岩盾卫士", rarity: "R", element: "earth", artType: "img", art: "assets/gray.png",
      hp: 1800, atk: 260, def: 160, baseMax: 40, deck: ["B", "B", "A", "Q", "Q"],
      np: { name: "大地壁垒", mult: 6.0, type: "single", element: "earth", desc: "对敌方单体造成强力土属性伤害并全队防御+30%（3回合）" },
      skills: [
        { name: "岩壁守护", cd: 5, desc: "全队防御+25%（3回合），自身嘲讽2回合", effects: [{ kind: "buff", target: "party", stat: "def", value: 0.25, turns: 3 }, { kind: "taunt", target: "self", turns: 2 }] },
        { name: "大地咆哮", cd: 5, desc: "敌方单体土属性伤害（300%）", effects: [{ kind: "dmg", target: "single_enemy", element: "earth", mult: 3.0 }] },
      ],
      passive: { name: "土之加护", desc: "土属性伤害 +10%" },
    },
    /* ---- 新增 AI 立绘旗舰 ---- */
    seraphina: {
      id: "seraphina", name: "塞拉菲娜", title: "月之公主", rarity: "SSR", element: "light", artType: "img", art: "assets/seraphina.png",
      hp: 1550, atk: 410, def: 95, baseMax: 80, deck: ["B", "A", "A", "A", "Q"],
      np: { name: "月轮降临", mult: 7.2, type: "single", element: "light", desc: "对敌方单体造成强力光属性伤害，并提升自身暴击30%（3回合）", buff: { stat: "crit", value: 0.30, turns: 3 } },
      skills: [
        { name: "月光领域", cd: 5, desc: "全体攻击+25%（3回合），自身暴击+30%（3回合）", effects: [{ kind: "buff", target: "party", stat: "atk", value: 0.25, turns: 3 }, { kind: "buff", target: "self", stat: "crit", value: 0.30, turns: 3 }] },
        { name: "盈月祝福", cd: 6, desc: "自身回复1200HP，全队防御+20%（3回合）", effects: [{ kind: "heal", target: "self", amount: 1200 }, { kind: "buff", target: "party", stat: "def", value: 0.20, turns: 3 }] },
      ],
      passive: { name: "光之加护", desc: "光属性伤害 +10%" },
    },
    ignis: {
      id: "ignis", name: "伊格尼斯", title: "炽焰公主", rarity: "SSR", element: "fire", artType: "img", art: "assets/ignis.png",
      hp: 1480, atk: 440, def: 90, baseMax: 80, deck: ["B", "B", "B", "A", "Q"],
      np: { name: "炎狱焚天", mult: 8.0, type: "single", element: "fire", desc: "对敌方单体造成极强火属性伤害" },
      skills: [
        { name: "烈焰战意", cd: 4, desc: "对敌方单体造成火属性伤害（350%）", effects: [{ kind: "dmg", target: "single_enemy", element: "fire", mult: 3.5 }] },
        { name: "不灭之焰", cd: 6, desc: "自身攻击+40%（3回合）", effects: [{ kind: "buff", target: "self", stat: "atk", value: 0.40, turns: 3 }] },
      ],
      passive: { name: "火之加护", desc: "火属性伤害 +10%" },
    },
    verdant: {
      id: "verdant", name: "薇尔丹", title: "森之精灵", rarity: "SSR", element: "wind", artType: "img", art: "assets/verdant.png",
      hp: 1500, atk: 390, def: 110, baseMax: 80, deck: ["B", "A", "Q", "Q", "Q"],
      np: { name: "苍翠风暴", mult: 5.8, type: "all", element: "wind", desc: "对敌方全体造成强力风属性伤害" },
      skills: [
        { name: "风之箭", cd: 4, desc: "敌方单体风属性伤害（320%），自身暴击+30%（3回合）", effects: [{ kind: "dmg", target: "single_enemy", element: "wind", mult: 3.2 }, { kind: "buff", target: "self", stat: "crit", value: 0.30, turns: 3 }] },
        { name: "森林庇护", cd: 5, desc: "全队防御+25%（3回合），自身回复1000HP", effects: [{ kind: "buff", target: "party", stat: "def", value: 0.25, turns: 3 }, { kind: "heal", target: "self", amount: 1000 }] },
      ],
      passive: { name: "风之加护", desc: "风属性伤害 +10%" },
    },
    aqualys: {
      id: "aqualys", name: "阿奎莉丝", title: "冰之女王", rarity: "SSR", element: "water", artType: "img", art: "assets/aqualys.png",
      hp: 1620, atk: 400, def: 115, baseMax: 80, deck: ["B", "A", "A", "A", "Q"],
      np: { name: "霜华永冻", mult: 7.5, type: "single", element: "water", desc: "对敌方单体造成强力水属性伤害，敌方攻击-25%（3回合）", debuff: { stat: "atk", value: -0.25, turns: 3 } },
      skills: [
        { name: "寒冰护盾", cd: 5, desc: "全队防御+30%（3回合），敌方单体攻击-25%（3回合）", effects: [{ kind: "buff", target: "party", stat: "def", value: 0.30, turns: 3 }, { kind: "buff", target: "single_enemy", stat: "atk", value: -0.25, turns: 3 }] },
        { name: "苍海守护", cd: 6, desc: "全体回复1500HP", effects: [{ kind: "heal", target: "party", amount: 1500 }] },
      ],
      passive: { name: "水之加护", desc: "水属性伤害 +10%" },
    },
    nocturne: {
      id: "nocturne", name: "诺克图恩", title: "暗之公主", rarity: "SSR", element: "dark", artType: "img", art: "assets/nocturne.png",
      hp: 1500, atk: 425, def: 100, baseMax: 80, deck: ["B", "A", "A", "A", "Q"],
      np: { name: "永夜礼赞", mult: 6.5, type: "all", element: "dark", desc: "对敌方全体造成强力暗属性伤害，敌方攻击-20%（3回合）", debuff: { stat: "atk", value: -0.20, turns: 3 } },
      skills: [
        { name: "暗影之拥", cd: 5, desc: "敌方单体暗属性伤害（300%），敌方攻击-30%（3回合）", effects: [{ kind: "dmg", target: "single_enemy", element: "dark", mult: 3.0 }, { kind: "buff", target: "single_enemy", stat: "atk", value: -0.30, turns: 3 }] },
        { name: "紫黑权柄", cd: 6, desc: "自身攻击+35%（3回合）", effects: [{ kind: "buff", target: "self", stat: "atk", value: 0.35, turns: 3 }] },
      ],
      passive: { name: "暗之加护", desc: "暗属性伤害 +10%" },
    },
    thundara: {
      id: "thundara", name: "桑达拉", title: "雷鸣骑士", rarity: "SSR", element: "light", artType: "img", art: "assets/thundara.png",
      hp: 1700, atk: 420, def: 130, baseMax: 80, deck: ["B", "B", "B", "A", "Q"],
      np: { name: "雷霆一击", mult: 7.8, type: "single", element: "light", desc: "对敌方单体造成极强光属性伤害" },
      skills: [
        { name: "战吼", cd: 4, desc: "敌方单体光属性伤害（380%）", effects: [{ kind: "dmg", target: "single_enemy", element: "light", mult: 3.8 }] },
        { name: "雷鸣庇护", cd: 6, desc: "自身攻击+40%（3回合），回复800HP", effects: [{ kind: "buff", target: "self", stat: "atk", value: 0.40, turns: 3 }, { kind: "heal", target: "self", amount: 800 }] },
      ],
      passive: { name: "光之加护", desc: "光属性伤害 +10%" },
    },
    /* SR 新角色 */
    sera: {
      id: "sera", name: "塞拉", title: "绯红弓手", rarity: "SR", element: "fire", artType: "img", art: "assets/sera.png",
      hp: 1350, atk: 360, def: 90, baseMax: 60, deck: ["B", "A", "Q", "Q", "Q"],
      np: { name: "火焰之雨", mult: 5.2, type: "all", element: "fire", desc: "对敌方全体造成火属性伤害" },
      skills: [
        { name: "灼热之矢", cd: 4, desc: "敌方单体火属性伤害（320%），自身暴击+30%（3回合）", effects: [{ kind: "dmg", target: "single_enemy", element: "fire", mult: 3.2 }, { kind: "buff", target: "self", stat: "crit", value: 0.30, turns: 3 }] },
        { name: "战意", cd: 5, desc: "自身攻击+35%（3回合）", effects: [{ kind: "buff", target: "self", stat: "atk", value: 0.35, turns: 3 }] },
      ],
      passive: { name: "火之加护", desc: "火属性伤害 +10%" },
    },
    crysta: {
      id: "crysta", name: "克里斯塔", title: "苍蓝术士", rarity: "SR", element: "water", artType: "img", art: "assets/crysta.png",
      hp: 1450, atk: 310, def: 105, baseMax: 60, deck: ["B", "A", "A", "Q", "Q"],
      np: { name: "苍蓝咏唱", mult: 0, type: "heal", element: "water", healRatio: 0.55, desc: "全体回复55%HP并防御+30%（3回合）" },
      skills: [
        { name: "潮汐之愈", cd: 4, desc: "全体回复1000HP", effects: [{ kind: "heal", target: "party", amount: 1000 }] },
        { name: "流水护盾", cd: 5, desc: "全队防御+30%（3回合）", effects: [{ kind: "buff", target: "party", stat: "def", value: 0.30, turns: 3 }] },
      ],
      passive: { name: "水之加护", desc: "水属性伤害 +10%" },
    },
    terra: {
      id: "terra", name: "特拉", title: "大地盾姬", rarity: "SR", element: "earth", artType: "img", art: "assets/terra.png",
      hp: 1700, atk: 280, def: 160, baseMax: 60, deck: ["B", "B", "A", "Q", "Q"],
      np: { name: "不破岩阵", mult: 6.5, type: "single", element: "earth", desc: "对敌方单体造成土属性伤害，全队防御+30%（3回合）" },
      skills: [
        { name: "坚壁守护", cd: 5, desc: "全队防御+30%（3回合），自身嘲讽2回合", effects: [{ kind: "buff", target: "party", stat: "def", value: 0.30, turns: 3 }, { kind: "taunt", target: "self", turns: 2 }] },
        { name: "破岩一击", cd: 5, desc: "敌方单体土属性伤害（320%）", effects: [{ kind: "dmg", target: "single_enemy", element: "earth", mult: 3.2 }] },
      ],
      passive: { name: "土之加护", desc: "土属性伤害 +10%" },
    },
    zephyr: {
      id: "zephyr", name: "泽菲尔", title: "翠风舞姬", rarity: "SR", element: "wind", artType: "img", art: "assets/zephyr.png",
      hp: 1350, atk: 330, def: 95, baseMax: 60, deck: ["B", "A", "Q", "Q", "Q"],
      np: { name: "风之舞曲", mult: 5.5, type: "all", element: "wind", desc: "对敌方全体造成风属性伤害" },
      skills: [
        { name: "流风之舞", cd: 4, desc: "敌方单体风属性伤害（320%），自身暴击+30%（3回合）", effects: [{ kind: "dmg", target: "single_enemy", element: "wind", mult: 3.2 }, { kind: "buff", target: "self", stat: "crit", value: 0.30, turns: 3 }] },
        { name: "绿茵祝福", cd: 5, desc: "全体回复800HP", effects: [{ kind: "heal", target: "party", amount: 800 }] },
      ],
      passive: { name: "风之加护", desc: "风属性伤害 +10%" },
    },
    /* ---- 技术美术补全：SSR 满 AI 立绘 ---- */
    terrassa: {
      id: "terrassa", name: "泰拉莎", title: "大地贤者", rarity: "SSR", element: "earth", artType: "img", art: "assets/terrassa.png",
      hp: 1600, atk: 395, def: 125, baseMax: 80, deck: ["B", "A", "A", "A", "Q"],
      np: { name: "大地震鸣", mult: 6.8, type: "all", element: "earth", desc: "对敌方全体造成土属性伤害，全队防御+30%（3回合）" },
      skills: [
        { name: "大地屏障", cd: 5, desc: "全队防御+30%（3回合），自身回复900HP", effects: [{ kind: "buff", target: "party", stat: "def", value: 0.30, turns: 3 }, { kind: "heal", target: "self", amount: 900 }] },
        { name: "落岩崩击", cd: 5, desc: "敌方单体土属性伤害（340%）", effects: [{ kind: "dmg", target: "single_enemy", element: "earth", mult: 3.4 }] },
      ],
      passive: { name: "土之加护", desc: "土属性伤害 +10%" },
    },
    pyra: {
      id: "pyra", name: "派拉", title: "焰剑圣女", rarity: "SSR", element: "fire", artType: "img", art: "assets/pyra.png",
      hp: 1500, atk: 445, def: 100, baseMax: 80, deck: ["B", "B", "B", "A", "Q"],
      np: { name: "圣焰裁决", mult: 8.2, type: "single", element: "fire", desc: "对敌方单体造成极强火属性伤害" },
      skills: [
        { name: "圣焰斩", cd: 4, desc: "敌方单体火属性伤害（370%）", effects: [{ kind: "dmg", target: "single_enemy", element: "fire", mult: 3.7 }] },
        { name: "炽热信仰", cd: 6, desc: "自身攻击+40%（3回合），回复600HP", effects: [{ kind: "buff", target: "self", stat: "atk", value: 0.40, turns: 3 }, { kind: "heal", target: "self", amount: 600 }] },
      ],
      passive: { name: "火之加护", desc: "火属性伤害 +10%" },
    },
    oceania: {
      id: "oceania", name: "欧希雅", title: "海之圣女", rarity: "SSR", element: "water", artType: "img", art: "assets/oceania.png",
      hp: 1580, atk: 405, def: 110, baseMax: 80, deck: ["B", "A", "A", "A", "Q"],
      np: { name: "深海潮汐", mult: 6.5, type: "all", element: "water", desc: "对敌方全体造成水属性伤害，全体回复800HP" },
      skills: [
        { name: "潮汐祝福", cd: 5, desc: "全体回复1200HP", effects: [{ kind: "heal", target: "party", amount: 1200 }] },
        { name: "海神之怒", cd: 5, desc: "敌方单体水属性伤害（330%）", effects: [{ kind: "dmg", target: "single_enemy", element: "water", mult: 3.3 }] },
      ],
      passive: { name: "水之加护", desc: "水属性伤害 +10%" },
    },
    crimson: {
      id: "crimson", name: "绯月", title: "血族女爵", rarity: "SSR", element: "dark", artType: "img", art: "assets/crimson.png",
      hp: 1500, atk: 435, def: 100, baseMax: 80, deck: ["B", "A", "A", "A", "Q"],
      np: { name: "血月礼赞", mult: 7.6, type: "single", element: "dark", desc: "对敌方单体造成强力暗属性伤害，并回复自身1000HP" },
      skills: [
        { name: "猩红之吻", cd: 4, desc: "敌方单体暗属性伤害（300%），回复自身600HP", effects: [{ kind: "dmg", target: "single_enemy", element: "dark", mult: 3.0 }, { kind: "heal", target: "self", amount: 600 }] },
        { name: "暗夜蔷薇", cd: 6, desc: "敌方全体攻击-25%（3回合），施加暗蚀（每回合150伤）", effects: [{ kind: "buff", target: "all_enemy", stat: "atk", value: -0.25, turns: 3 }, { kind: "dot", target: "all_enemy", value: 150, turns: 3 }] },
      ],
      passive: { name: "暗之加护", desc: "暗属性伤害 +10%" },
    },
    aurora: {
      id: "aurora", name: "奥萝拉", title: "晨曦圣者", rarity: "SSR", element: "light", artType: "img", art: "assets/aurora.png",
      hp: 1550, atk: 390, def: 115, baseMax: 80, deck: ["B", "A", "A", "Q", "Q"],
      np: { name: "晨曦祈愿", mult: 0, type: "heal", element: "light", healRatio: 0.6, desc: "全体回复60%HP并攻击+20%（3回合）" },
      skills: [
        { name: "圣光治愈", cd: 4, desc: "全体回复1300HP", effects: [{ kind: "heal", target: "party", amount: 1300 }] },
        { name: "晨光祝福", cd: 5, desc: "全队攻击+25%（3回合）", effects: [{ kind: "buff", target: "party", stat: "atk", value: 0.25, turns: 3 }] },
      ],
      passive: { name: "光之加护", desc: "光属性伤害 +10%" },
    },
    voltia: {
      id: "voltia", name: "沃尔缇雅", title: "雷枪使", rarity: "SSR", element: "wind", artType: "img", art: "assets/voltia.png",
      hp: 1520, atk: 420, def: 105, baseMax: 80, deck: ["B", "A", "Q", "Q", "Q"],
      np: { name: "天雷轰击", mult: 6.8, type: "all", element: "wind", desc: "对敌方全体造成强力风属性伤害，并降低敌方防御20%（3回合）" },
      skills: [
        { name: "雷霆突刺", cd: 4, desc: "敌方单体风属性伤害（350%），自身暴击+30%（3回合）", effects: [{ kind: "dmg", target: "single_enemy", element: "wind", mult: 3.5 }, { kind: "buff", target: "self", stat: "crit", value: 0.30, turns: 3 }] },
        { name: "雷光战意", cd: 6, desc: "自身攻击+35%（3回合）", effects: [{ kind: "buff", target: "self", stat: "atk", value: 0.35, turns: 3 }] },
      ],
      passive: { name: "风之加护", desc: "风属性伤害 +10%" },
    },
    gaiamon: {
      id: "gaiamon", name: "盖亚蒙", title: "大地守护者", rarity: "SSR", element: "earth", artType: "img", art: "assets/gaiamon.png",
      hp: 1900, atk: 330, def: 170, baseMax: 80, deck: ["B", "B", "A", "Q", "Q"],
      np: { name: "万岩壁垒", mult: 6.0, type: "single", element: "earth", desc: "对敌方单体造成土属性伤害，全队防御+35%（3回合）" },
      skills: [
        { name: "磐石守护", cd: 5, desc: "全队防御+35%（3回合），自身嘲讽2回合", effects: [{ kind: "buff", target: "party", stat: "def", value: 0.35, turns: 3 }, { kind: "taunt", target: "self", turns: 2 }] },
        { name: "大地践踏", cd: 5, desc: "敌方单体土属性伤害（330%）", effects: [{ kind: "dmg", target: "single_enemy", element: "earth", mult: 3.3 }] },
      ],
      passive: { name: "土之加护", desc: "土属性伤害 +10%" },
    },
    /* ---- 技术美术补全：SR ---- */
    firana: {
      id: "firana", name: "菲拉娜", title: "烈焰魔女", rarity: "SR", element: "fire", artType: "img", art: "assets/firana.png",
      hp: 1300, atk: 350, def: 85, baseMax: 60, deck: ["B", "A", "A", "A", "Q"],
      np: { name: "火雨流星", mult: 5.0, type: "all", element: "fire", desc: "对敌方全体造成火属性伤害" },
      skills: [
        { name: "火焰风暴", cd: 4, desc: "敌方全体火属性伤害（180%）", effects: [{ kind: "dmg", target: "all_enemy", element: "fire", mult: 1.8 }] },
        { name: "魔力涌动", cd: 6, desc: "自身攻击+35%（3回合）", effects: [{ kind: "buff", target: "self", stat: "atk", value: 0.35, turns: 3 }] },
      ],
      passive: { name: "火之加护", desc: "火属性伤害 +10%" },
    },
    aquarina: {
      id: "aquarina", name: "阿奎琳", title: "海之诗人", rarity: "SR", element: "water", artType: "img", art: "assets/aquarina.png",
      hp: 1400, atk: 290, def: 100, baseMax: 60, deck: ["B", "A", "A", "Q", "Q"],
      np: { name: "深海之歌", mult: 0, type: "heal", element: "water", healRatio: 0.5, desc: "全体回复50%HP并防御+25%（3回合）" },
      skills: [
        { name: "治愈旋律", cd: 4, desc: "全体回复950HP", effects: [{ kind: "heal", target: "party", amount: 950 }] },
        { name: "海浪屏障", cd: 5, desc: "全队防御+30%（3回合）", effects: [{ kind: "buff", target: "party", stat: "def", value: 0.30, turns: 3 }] },
      ],
      passive: { name: "水之加护", desc: "水属性伤害 +10%" },
    },
    verdella: {
      id: "verdella", name: "薇黛拉", title: "翠翼天使", rarity: "SR", element: "wind", artType: "img", art: "assets/verdella.png",
      hp: 1350, atk: 325, def: 90, baseMax: 60, deck: ["B", "A", "Q", "Q", "Q"],
      np: { name: "圣羽风暴", mult: 5.2, type: "all", element: "wind", desc: "对敌方全体造成风属性伤害" },
      skills: [
        { name: "翠风之矢", cd: 4, desc: "敌方单体风属性伤害（310%），自身暴击+30%（3回合）", effects: [{ kind: "dmg", target: "single_enemy", element: "wind", mult: 3.1 }, { kind: "buff", target: "self", stat: "crit", value: 0.30, turns: 3 }] },
        { name: "天使庇佑", cd: 5, desc: "全体回复850HP", effects: [{ kind: "heal", target: "party", amount: 850 }] },
      ],
      passive: { name: "风之加护", desc: "风属性伤害 +10%" },
    },
    solara: {
      id: "solara", name: "索拉拉", title: "日轮巫女", rarity: "SR", element: "light", artType: "img", art: "assets/solara.png",
      hp: 1400, atk: 315, def: 105, baseMax: 60, deck: ["B", "B", "A", "A", "Q"],
      np: { name: "日轮之光", mult: 6.3, type: "single", element: "light", desc: "对敌方单体造成光属性伤害，自身回复800HP" },
      skills: [
        { name: "日之辉光", cd: 4, desc: "敌方单体光属性伤害（300%）", effects: [{ kind: "dmg", target: "single_enemy", element: "light", mult: 3.0 }] },
        { name: "神谕祝福", cd: 5, desc: "全队攻击+25%（3回合）", effects: [{ kind: "buff", target: "party", stat: "atk", value: 0.25, turns: 3 }] },
      ],
      passive: { name: "光之加护", desc: "光属性伤害 +10%" },
    },
    mirella: {
      id: "mirella", name: "米蕾拉", title: "月影刺客", rarity: "SR", element: "dark", artType: "img", art: "assets/mirella.png",
      hp: 1280, atk: 355, def: 80, baseMax: 60, deck: ["B", "A", "Q", "Q", "Q"],
      np: { name: "月之影刃", mult: 6.8, type: "single", element: "dark", desc: "对敌方单体造成强力暗属性伤害" },
      skills: [
        { name: "暗影突袭", cd: 4, desc: "敌方单体暗属性伤害（330%）", effects: [{ kind: "dmg", target: "single_enemy", element: "dark", mult: 3.3 }] },
        { name: "淬毒之刃", cd: 5, desc: "敌方单体暗属性伤害（220%），施加暗蚀（每回合160伤）", effects: [{ kind: "dmg", target: "single_enemy", element: "dark", mult: 2.2 }, { kind: "dot", target: "single_enemy", value: 160, turns: 3 }] },
      ],
      passive: { name: "暗之加护", desc: "暗属性伤害 +10%" },
    },
  };

  /* ---- 组装 500 角色 ---- */
  function buildRoster() {
    const byId = {};
    const ids = [];
    Object.keys(HANDCRAFTED).forEach((id) => { byId[id] = HANDCRAFTED[id]; ids.push(id); });

    // 稀有度配额（总量 SSR15 / SR85 / R400）
    let ssrN = 15, srN = 85, rN = 400;
    Object.keys(HANDCRAFTED).forEach((id) => {
      if (HANDCRAFTED[id].rarity === "SSR") ssrN--;
      else if (HANDCRAFTED[id].rarity === "SR") srN--;
      else rN--;
    });
    const plan = [];
    for (let i = 0; i < ssrN; i++) plan.push("SSR");
    for (let i = 0; i < srN; i++) plan.push("SR");
    for (let i = 0; i < rN; i++) plan.push("R");
    const shuffledPlan = shuffle(plan, hashStr("rarity-plan"));

    const pools = { SSR: [], SR: [], R: [] };
    Object.keys(HANDCRAFTED).forEach((id) => pools[HANDCRAFTED[id].rarity].push(id));

    for (let i = 0; i < shuffledPlan.length; i++) {
      const c = genProcedural(i, shuffledPlan[i]);
      byId[c.id] = c;
      ids.push(c.id);
      pools[c.rarity].push(c.id);
    }

    return { byId, ids, pools };
  }

  global.ROSTER = buildRoster();
})(window);
