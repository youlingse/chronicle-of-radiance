/* ============================================================
   辉迹编年史 · Chronicle of Radiance — 游戏主逻辑
   单机二游（GBF × FGO 架构）
   ============================================================ */

"use strict";

/* ---------------- 常量 ---------------- */
const ELEMENTS = {
  fire: { name: "火", color: "var(--fire)", cls: "e-fire" },
  water: { name: "水", color: "var(--water)", cls: "e-water" },
  wind: { name: "风", color: "var(--wind)", cls: "e-wind" },
  earth: { name: "土", color: "var(--earth)", cls: "e-earth" },
  light: { name: "光", color: "var(--light)", cls: "e-light" },
  dark: { name: "暗", color: "var(--dark)", cls: "e-dark" },
  none: { name: "无", color: "#888", cls: "e-none" },
};
const RARITY = {
  R: { name: "R", cls: "r-r", color: "var(--r-r)", star: 3 },
  SR: { name: "SR", cls: "r-sr", color: "var(--r-sr)", star: 4 },
  SSR: { name: "SSR", cls: "r-ssr", color: "var(--r-ssr)", star: 5 },
};
const ELEM_HEX = { fire: "#ff6b4a", water: "#4aa8ff", wind: "#5fd08a", earth: "#c9a06a", light: "#ffe9a8", dark: "#a98cf5", none: "#888888" };
const CARD_TYPES = {
  B: { name: "攻击", cls: "c-B", color: "#b3232f", full: "赤刃" },
  A: { name: "技巧", cls: "c-A", color: "#2350b3", full: "苍技" },
  Q: { name: "迅捷", cls: "c-Q", color: "#1f9d4f", full: "翠迅" },
};

/* ---------------- 角色数据（由 roster.js 提供，共 500 名） ---------------- */
const CHARS = ROSTER.byId;
const ROSTER_IDS = ROSTER.ids;
const RARITY_POOLS = ROSTER.pools;
const _artCache = {};
function artOf(id) {
  const c = CHARS[id];
  if (!c) return "";
  if (c.artType === "img") return c.art;
  if (!_artCache[id]) _artCache[id] = Portrait.uri(c);
  return _artCache[id];
}

/* ---------------- 敌人数据 ---------------- */
const ENEMIES = {
  slime:   { name: "史莱姆",   element: "none",  hp: 900,  atk: 130, def: 40,  icon: "slime" },
  goblin:  { name: "哥布林",   element: "fire",  hp: 1000, atk: 160, def: 55,  icon: "goblin" },
  wolf:    { name: "疾风魔狼", element: "wind",  hp: 950,  atk: 170, def: 50,  icon: "wolf" },
  undine:  { name: "水之精灵", element: "water", hp: 980,  atk: 160, def: 60,  icon: "undine" },
  gargoyle:{ name: "岩石魔像", element: "earth", hp: 1300, atk: 140, def: 110, icon: "gargoyle" },
  shadow:  { name: "暗影",     element: "dark",  hp: 1050, atk: 180, def: 55,  icon: "shadow" },
  knight:  { name: "辉光骑士", element: "light", hp: 1600, atk: 200, def: 90,  icon: "knight" },
  chaos:   { name: "混沌支配者", element: "light", hp: 6000, atk: 300, def: 130, icon: "chaos" },
};

/* ---------------- 关卡数据 ---------------- */
function stage(id, name, desc, enemies, stones, exp, gold, mat, accxp) {
  return { id, name, desc, enemies, reward: { stones, exp, gold, mat, accxp: accxp || Math.round(gold / 6) } };
}

const CHAPTERS = [
  // 序章 + 7 章原创主线（基于公共领域神话/历史主题全新创作，不复刻任何现有作品）
  {
    id: 0, name: "序章 · 星辉初现", desc: "边境小镇的少年与第一位英灵的相遇。",
    stages: [
      stage("0-1", "启程之日", "在边境小镇接到第一道召唤任务。", [{ t: "slime", lv: 1 }], 200, 1, 300, 0),
      stage("0-2", "森林的低语", "镇外的森林传来古老的呼唤。", [{ t: "slime", lv: 2 }, { t: "goblin", lv: 2 }], 250, 2, 400, 1),
      stage("0-3", "风起之夜", "疾风魔狼在月夜中显现。", [{ t: "wolf", lv: 3 }], 300, 3, 600, 1),
    ],
  },
  {
    id: 1, name: "第一章 · 辉光初醒", desc: "边境之地，星辉再次闪耀，召唤师踏上旅途。",
    stages: [
      stage("1-1", "苏醒的边境森林", "森林深处出现了躁动的史莱姆。", [{ t: "slime", lv: 1 }, { t: "slime", lv: 1 }], 300, 2, 500, 1),
      stage("1-2", "哥布林遗窟", "哥布林占据了废弃矿洞。", [{ t: "goblin", lv: 2 }, { t: "slime", lv: 2 }], 300, 3, 600, 1),
      stage("1-3", "风之回廊", "疾风魔狼拦住了去路。", [{ t: "wolf", lv: 3 }, { t: "wolf", lv: 3 }], 400, 4, 800, 2),
      stage("1-4", "湖畔低语", "被污染的水之精灵发动袭击。", [{ t: "undine", lv: 4 }, { t: "wolf", lv: 4 }], 400, 5, 900, 2),
      stage("1-5", "沉睡者的洞窟", "古老的魔像在此沉眠。", [{ t: "gargoyle", lv: 5 }, { t: "goblin", lv: 5 }], 500, 6, 1200, 3),
      stage("1-6", "辉光支配者", "边境混沌的源头——辉光支配者。", [{ t: "shadow", lv: 6 }, { t: "knight", lv: 6 }, { t: "chaos", lv: 8 }], 1000, 10, 3000, 5),
    ],
  },
  {
    id: 2, name: "第二章 · 北境霜原", desc: "踏上北方冻土，北欧诸神的低语回响在风中。",
    stages: [
      stage("2-1", "雪原序曲", "霜原的狼群最先察觉到入侵者。", [{ t: "wolf", lv: 10 }, { t: "slime", lv: 10 }], 400, 8, 1400, 2),
      stage("2-2", "冰封峡湾", "峡湾的水之精灵被冻结成冰晶。", [{ t: "undine", lv: 12 }, { t: "wolf", lv: 12 }], 450, 9, 1600, 3),
      stage("2-3", "霜巨人之径", "霜巨人的足迹留在巨石之上。", [{ t: "gargoyle", lv: 13 }, { t: "goblin", lv: 13 }], 500, 10, 1800, 3),
      stage("2-4", "女武神之庭", "女武女们试炼的庭院。", [{ t: "knight", lv: 15 }, { t: "shadow", lv: 15 }], 600, 12, 2200, 4),
      stage("2-5", "尘世巨蛇之尾", "世界之蛇的尾端掀起风雪。", [{ t: "shadow", lv: 16 }, { t: "wolf", lv: 16 }], 700, 14, 2600, 4),
      stage("2-6", "霜火领主", "身兼冰霜与火焰的巨人领主。", [{ t: "gargoyle", lv: 18 }, { t: "shadow", lv: 18 }, { t: "chaos", lv: 20 }], 1500, 20, 5000, 8),
    ],
  },
  {
    id: 3, name: "第三章 · 凯尔特幻境", desc: "凯尔特诸境的迷雾，隐藏着精灵与德鲁伊的传说。",
    stages: [
      stage("3-1", "翠绿迷雾", "踏入爱尔兰的翡翠丘陵。", [{ t: "goblin", lv: 20 }, { t: "slime", lv: 20 }], 550, 14, 2400, 4),
      stage("3-2", "德鲁伊之森", "古老德鲁伊的祭坛在林深处。", [{ t: "wolf", lv: 22 }, { t: "goblin", lv: 22 }], 600, 16, 2800, 4),
      stage("3-3", "银湖倒影", "湖中倒影并非自己。", [{ t: "undine", lv: 24 }, { t: "shadow", lv: 24 }], 700, 18, 3200, 5),
      stage("3-4", "圣泉之眼", "治愈之泉旁守卫着古老精灵。", [{ t: "undine", lv: 26 }, { t: "knight", lv: 26 }], 800, 20, 3600, 5),
      stage("3-5", "仙灵渡口", "通往仙境的隐秘渡口。", [{ t: "shadow", lv: 28 }, { t: "undine", lv: 28 }], 900, 22, 4200, 6),
      stage("3-6", "暮光龙王", "守护凯尔特宝藏的龙王觉醒。", [{ t: "knight", lv: 30 }, { t: "gargoyle", lv: 30 }, { t: "chaos", lv: 32 }], 2000, 30, 8000, 12),
    ],
  },
  {
    id: 4, name: "第四章 · 圆桌之影", desc: "亚瑟传奇的余烬，不列颠的剑与龙再次苏醒。",
    stages: [
      stage("4-1", "古堡传说", "迷雾中的卡美洛古堡。", [{ t: "knight", lv: 32 }, { t: "goblin", lv: 32 }], 900, 22, 4200, 6),
      stage("4-2", "湖中剑影", "湖中浮现的不只剑。", [{ t: "knight", lv: 34 }, { t: "shadow", lv: 34 }], 1000, 24, 4800, 6),
      stage("4-3", "试炼之森", "骑士的试炼之路。", [{ t: "wolf", lv: 36 }, { t: "gargoyle", lv: 36 }], 1200, 26, 5400, 7),
      stage("4-4", "圆桌厅堂", "十二圆桌的遗光仍在。", [{ t: "knight", lv: 38 }, { t: "knight", lv: 38 }], 1400, 28, 6000, 7),
      stage("4-5", "红龙之穴", "威尔士红龙沉睡之处。", [{ t: "gargoyle", lv: 40 }, { t: "shadow", lv: 40 }], 1600, 30, 6800, 8),
      stage("4-6", "王者之剑", "传说中的圣剑封印动摇。", [{ t: "shadow", lv: 42 }, { t: "knight", lv: 42 }, { t: "chaos", lv: 45 }], 3000, 40, 12000, 15),
    ],
  },
  {
    id: 5, name: "第五章 · 巴比伦苍穹", desc: "美索不达米亚的神塔通达天界，星象支配着人的命运。",
    stages: [
      stage("5-1", "黄昏之门", "巴比伦的伊什塔尔门。", [{ t: "goblin", lv: 42 }, { t: "wolf", lv: 42 }], 1100, 26, 5200, 7),
      stage("5-2", "天之阶梯", "通天塔的第七层平台。", [{ t: "gargoyle", lv: 44 }, { t: "shadow", lv: 44 }], 1300, 28, 5800, 7),
      stage("5-3", "史诗之墙", "刻有吉尔伽美什传说的城墙。", [{ t: "knight", lv: 46 }, { t: "gargoyle", lv: 46 }], 1500, 30, 6400, 8),
      stage("5-4", "永生之草", "传说中能让人永生的草药被守护。", [{ t: "undine", lv: 48 }, { t: "knight", lv: 48 }], 1700, 32, 7000, 9),
      stage("5-5", "天之公牛", "天界降下的愤怒公牛。", [{ t: "goblin", lv: 50 }, { t: "shadow", lv: 50 }], 1900, 34, 7800, 10),
      stage("5-6", "苍穹主宰", "掌控巴比伦神塔星辰的主宰。", [{ t: "knight", lv: 52 }, { t: "shadow", lv: 52 }, { t: "chaos", lv: 55 }], 3500, 50, 14000, 18),
    ],
  },
  {
    id: 6, name: "第六章 · 奥林匹斯之焰", desc: "希腊众神的圣山，火与雷电仍在燃烧。",
    stages: [
      stage("6-1", "圣山山脚", "奥林匹斯山脚下的半神试炼。", [{ t: "wolf", lv: 48 }, { t: "goblin", lv: 48 }], 1500, 30, 6400, 8),
      stage("6-2", "锻造神炉", "赫菲斯托斯的锻造神炉。", [{ t: "gargoyle", lv: 50 }, { t: "goblin", lv: 50 }], 1700, 32, 7000, 9),
      stage("6-3", "智慧神殿", "雅典娜的圣域。", [{ t: "knight", lv: 52 }, { t: "undine", lv: 52 }], 1900, 34, 7800, 10),
      stage("6-4", "冥界之门", "通往冥府的入口。", [{ t: "shadow", lv: 54 }, { t: "shadow", lv: 54 }], 2100, 36, 8600, 11),
      stage("6-5", "命运之线", "三女神的纺线缠绕众生。", [{ t: "knight", lv: 56 }, { t: "shadow", lv: 56 }], 2300, 38, 9400, 12),
      stage("6-6", "雷霆之主", "奥林匹斯之巅的雷霆之主。", [{ t: "shadow", lv: 58 }, { t: "knight", lv: 58 }, { t: "chaos", lv: 60 }], 4000, 60, 16000, 22),
    ],
  },
  {
    id: 7, name: "第七章 · 北欧暮光", desc: "世界树的根系动摇，诸神黄昏的序幕已经拉开。",
    stages: [
      stage("7-1", "雾之国门", "通往尼福尔海姆的边界。", [{ t: "shadow", lv: 55 }, { t: "wolf", lv: 55 }], 1800, 32, 7400, 10),
      stage("7-2", "巨狼之影", "被束缚的巨狼在挣扎。", [{ t: "wolf", lv: 58 }, { t: "shadow", lv: 58 }], 2100, 36, 8600, 11),
      stage("7-3", "世界树之根", "尤克特拉希尔的三条根。", [{ t: "gargoyle", lv: 60 }, { t: "knight", lv: 60 }], 2400, 40, 9800, 13),
      stage("7-4", "战神试炼", "提尔独战巨狼的试炼。", [{ t: "knight", lv: 63 }, { t: "knight", lv: 63 }], 2800, 44, 11200, 14),
      stage("7-5", "末日之火", "苏尔特的烈焰灼烧天际。", [{ t: "gargoyle", lv: 66 }, { t: "shadow", lv: 66 }], 3200, 48, 12800, 16),
      stage("7-6", "诸神黄昏", "一切神话的终焉。", [{ t: "shadow", lv: 70 }, { t: "knight", lv: 70 }, { t: "chaos", lv: 75 }], 5000, 80, 20000, 30),
    ],
  },
  {
    id: 99, name: "修炼场 · 每日试炼", desc: "反复挑战，稳定获取养成素材。",
    stages: [
      stage("99-1", "试炼 · 初级", "适合新手英灵的试炼。", [{ t: "slime", lv: 8 }, { t: "goblin", lv: 8 }], 0, 4, 800, 2),
      stage("99-2", "试炼 · 中级", "考验队伍实力的试炼。", [{ t: "wolf", lv: 22 }, { t: "gargoyle", lv: 22 }], 0, 10, 2400, 5),
      stage("99-3", "试炼 · 上级", "只有强者才能通过的试炼。", [{ t: "shadow", lv: 40 }, { t: "knight", lv: 40 }], 0, 18, 5400, 10),
      stage("99-4", "试炼 · 极", "传说英灵的修炼场。", [{ t: "shadow", lv: 60 }, { t: "chaos", lv: 55 }], 0, 30, 9000, 18),
    ],
  },
];

/* ---------------- 多模式系统：自由任务 / 活动副本 / 讨伐战 ---------------- */
const FREE_CHAPTERS = [
  {
    id: 80, name: "铜币讨伐", desc: "快速获取金币的副本。",
    stages: [
      stage("F-1-1", "哥布林金库", "贪婪哥布林看守的宝库。", [{ t: "goblin", lv: 10 }, { t: "goblin", lv: 10 }, { t: "goblin", lv: 10 }], 0, 0, 600, 0),
      stage("F-1-2", "盗匪营地", "金币被盗匪侵占。", [{ t: "goblin", lv: 20 }, { t: "goblin", lv: 20 }, { t: "goblin", lv: 20 }], 0, 0, 1200, 0),
      stage("F-1-3", "黄金殿堂", "金山背后是更凶险的守卫。", [{ t: "knight", lv: 30 }, { t: "goblin", lv: 30 }, { t: "goblin", lv: 30 }], 0, 0, 2400, 0),
    ],
  },
  {
    id: 81, name: "经验试炼", desc: "经验券采集副本。",
    stages: [
      stage("F-2-1", "幼年试炼场", "适合新手英灵的修炼场。", [{ t: "slime", lv: 5 }, { t: "slime", lv: 5 }, { t: "slime", lv: 5 }, { t: "slime", lv: 5 }], 0, 6, 0, 0),
      stage("F-2-2", "疾风试炼", "疾风魔狼的试炼。", [{ t: "wolf", lv: 15 }, { t: "wolf", lv: 15 }, { t: "wolf", lv: 15 }], 0, 14, 0, 0),
      stage("F-2-3", "骑士试炼", "骑士们的进阶试炼。", [{ t: "knight", lv: 25 }, { t: "knight", lv: 25 }], 0, 24, 0, 0),
    ],
  },
  {
    id: 82, name: "结晶收集", desc: "辉光结晶采集副本。",
    stages: [
      stage("F-3-1", "岩石洞窟", "沉睡岩像散落结晶碎片。", [{ t: "gargoyle", lv: 15 }, { t: "gargoyle", lv: 15 }], 0, 0, 0, 6),
      stage("F-3-2", "阴影熔炉", "暗影铸造的熔炉散落结晶。", [{ t: "gargoyle", lv: 25 }, { t: "shadow", lv: 25 }, { t: "shadow", lv: 25 }], 0, 0, 0, 12),
      stage("F-3-3", "混沌结界", "结晶核心所在的混沌结界。", [{ t: "shadow", lv: 35 }, { t: "shadow", lv: 35 }, { t: "gargoyle", lv: 35 }], 0, 0, 0, 20),
    ],
  },
  {
    id: 83, name: "英灵碎片", desc: "可能获得召唤用的星辉石与角色魂。",
    stages: [
      stage("F-4-1", "星屑回廊", "星光碎片聚集的回廊。", [{ t: "knight", lv: 20 }, { t: "shadow", lv: 20 }], 200, 0, 0, 3),
      stage("F-4-2", "遗魂祭坛", "古英灵的遗魂在此徘徊。", [{ t: "shadow", lv: 35 }, { t: "knight", lv: 35 }], 500, 0, 0, 6),
      stage("F-4-3", "星辰之间", "最接近辉光星辰的尽头。", [{ t: "shadow", lv: 50 }, { t: "chaos", lv: 50 }], 1000, 0, 0, 12),
    ],
  },
];

const EVENT_CHAPTERS = [
  {
    id: 90, name: "春之花祭", desc: "春之妖精的庆典，翠绿花田中的试炼。",
    stages: [
      stage("E-1-1", "花田入口", "花瓣纷飞的入口。", [{ t: "goblin", lv: 25 }, { t: "goblin", lv: 25 }, { t: "wolf", lv: 25 }], 500, 16, 3000, 5),
      stage("E-1-2", "妖精之森", "妖精们守护的深处。", [{ t: "wolf", lv: 28 }, { t: "undine", lv: 28 }, { t: "shadow", lv: 28 }], 600, 18, 3600, 6),
      stage("E-1-3", "花神祭坛", "花神的化身等待着挑战者。", [{ t: "knight", lv: 30 }, { t: "gargoyle", lv: 30 }, { t: "shadow", lv: 30 }], 1000, 30, 6000, 10),
    ],
  },
  {
    id: 91, name: "夏之焰潮", desc: "夏日炽焰，海潮与火焰共舞的盛会。",
    stages: [
      stage("E-2-1", "焰浪海岸", "热浪席卷的海岸。", [{ t: "undine", lv: 32 }, { t: "goblin", lv: 32 }, { t: "wolf", lv: 32 }], 600, 18, 4000, 6),
      stage("E-2-2", "火山之口", "喷涌岩浆的火山口。", [{ t: "gargoyle", lv: 35 }, { t: "gargoyle", lv: 35 }, { t: "shadow", lv: 35 }], 800, 22, 5000, 8),
      stage("E-2-3", "炎之精灵王", "夏之焰潮的主宰现身。", [{ t: "shadow", lv: 40 }, { t: "gargoyle", lv: 40 }, { t: "chaos", lv: 40 }], 1500, 40, 9000, 15),
    ],
  },
  {
    id: 92, name: "秋之丰收祭", desc: "秋收时节的庆典，金色麦浪中的搏杀。",
    stages: [
      stage("E-3-1", "麦浪之原", "金色麦浪中藏有威胁。", [{ t: "gargoyle", lv: 38 }, { t: "knight", lv: 38 }], 800, 24, 5400, 8),
      stage("E-3-2", "丰��祭坛", "古老的祭坛守护着收获。", [{ t: "knight", lv: 40 }, { t: "shadow", lv: 40 }, { t: "knight", lv: 40 }], 1000, 28, 6200, 10),
      stage("E-3-3", "丰收之王", "秋之丰收的王现身。", [{ t: "shadow", lv: 45 }, { t: "chaos", lv: 45 }, { t: "knight", lv: 45 }], 2000, 50, 12000, 18),
    ],
  },
  {
    id: 93, name: "冬之圣雪祭", desc: "冬日圣雪节，冰雪与星辰的极寒庆典。",
    stages: [
      stage("E-4-1", "雪原之门", "通往雪原的大门。", [{ t: "wolf", lv: 42 }, { t: "wolf", lv: 42 }, { t: "shadow", lv: 42 }], 1000, 28, 6000, 10),
      stage("E-4-2", "冰晶宫殿", "寒冰雕刻的宫殿。", [{ t: "shadow", lv: 45 }, { t: "gargoyle", lv: 45 }, { t: "undine", lv: 45 }], 1200, 32, 7200, 12),
      stage("E-4-3", "冬之女王", "圣雪节的女王亲临。", [{ t: "knight", lv: 50 }, { t: "shadow", lv: 50 }, { t: "chaos", lv: 50 }], 2500, 60, 15000, 22),
    ],
  },
];

const RAID_CHAPTERS = [
  {
    id: 70, name: "远古巨龙", desc: "沉睡万年的巨龙苏醒。",
    stages: [stage("R-1-1", "巨龙之巢", "单挑远古巨龙！", [{ t: "chaos", lv: 60 }], 2000, 50, 8000, 30)],
  },
  {
    id: 71, name: "深海蛇神", desc: "海底深渊的巨蛇觉醒。",
    stages: [stage("R-2-1", "深渊之眼", "深海巨蛇的巢穴。", [{ t: "chaos", lv: 65 }], 2500, 60, 10000, 40)],
  },
  {
    id: 72, name: "暗影之王", desc: "暗影国度的统治者降临。",
    stages: [stage("R-3-1", "暗影王座", "向暗影之王发起挑战。", [{ t: "chaos", lv: 70 }], 3000, 80, 15000, 50)],
  },
  {
    id: 73, name: "雷霆之主", desc: "掌控雷霆的神明降世。",
    stages: [stage("R-4-1", "雷霆神殿", "与雷霆之主的最终对决。", [{ t: "chaos", lv: 80 }], 5000, 100, 25000, 80)],
  },
];

const MODES = [
  { id: "main", name: "主线剧情", icon: "📖", desc: "辉光英灵踏上旅途，七章公共领域神话原创主线", chapters: CHAPTERS.filter(c => c.id < 99) },
  { id: "free", name: "自由任务", icon: "⚔️", desc: "日常素材采集 · 金币/经验/结晶/英灵碎片", chapters: FREE_CHAPTERS },
  { id: "event", name: "活动副本", icon: "🎉", desc: "春夏秋冬主题限时活动 · 高额奖励", chapters: EVENT_CHAPTERS },
  { id: "raid", name: "讨伐战", icon: "🐉", desc: "强敌BOSS战 · 远古巨龙/深海蛇神/暗影之王/雷霆之主", chapters: RAID_CHAPTERS },
  { id: "training", name: "修炼场", icon: "🛡️", desc: "每日试炼 · 反复挑战刷取养成素材", chapters: CHAPTERS.filter(c => c.id === 99) },
];

function findStage(stageId) {
  for (const m of MODES) for (const c of m.chapters) for (const s of c.stages) if (s.id === stageId) return s;
  return null;
}

const GACHA = {
  singleCost: 300,
  tenCost: 3000,
  pity: 90,
  rates: { SSR: 0.03, SR: 0.17, R: 0.80 },
};

const ASCEND_COST = [
  { mat: 2, gold: 1000 },
  { mat: 5, gold: 3000 },
  { mat: 12, gold: 8000 },
  { mat: 25, gold: 20000 },
];

/* ---------------- 存档 ---------------- */
const SAVE_KEY = "chronicle_radiance_save_v1";

function defaultSave() {
  return {
    resources: { stones: 3000, gold: 3000, exp: 8, mat: 5, crystal: 0 },
    units: { alicia: { level: 1, ascension: 0, npLevel: 1 } },
    party: ["alicia"],
    cleared: [],
    pity: 0,
    gachaLog: [],
    tutorialDone: false,
    account: { level: 1, xp: 0 },
  };
}

let save = loadSave();

function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      const s = JSON.parse(raw);
      // 合并默认值，防止字段缺失
      const d = defaultSave();
      s.resources = Object.assign({}, d.resources, s.resources);
      s.units = s.units || d.units;
      s.party = s.party || d.party;
      s.cleared = s.cleared || [];
      if (typeof s.pity !== "number") s.pity = 0;
      s.gachaLog = s.gachaLog || [];
      s.account = s.account || d.account;
      if (typeof s.account.level !== "number") s.account.level = 1;
      if (typeof s.account.xp !== "number") s.account.xp = 0;
      return s;
    }
  } catch (e) { /* 忽略损坏存档 */ }
  return defaultSave();
}
function persist() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {}
}
function resetSave() {
  if (confirm("确定要重置存档吗？此操作不可恢复。")) {
    save = defaultSave();
    persist();
    location.reload();
  }
}

/* ---------------- 工具 ---------------- */
const $ = (id) => document.getElementById(id);
function round(n) { return Math.round(n); }
function rnd(a, b) { return a + Math.random() * (b - a); }
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

function toast(msg) {
  const t = $("toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(t._tm);
  t._tm = setTimeout(() => t.classList.remove("show"), 1800);
}

function showScreen(id) {
  document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
  $("screen-" + id).classList.add("active");
}

function unitStats(id) {
  const c = CHARS[id], o = save.units[id], lv = o.level;
  const maxLevel = c.baseMax + o.ascension * 10;
  const b = accountBonus();
  return {
    hp: round(c.hp * (1 + (lv - 1) * 0.07) * b),
    atk: round(c.atk * (1 + (lv - 1) * 0.06) * b),
    def: round(c.def * (1 + (lv - 1) * 0.05) * b),
    maxLevel,
  };
}
function npMultiplier(id) {
  const c = CHARS[id], o = save.units[id];
  return 1 + 0.2 * (o.npLevel - 1);
}

/* ---- 账号等级 ---- */
function accountXpToNext() {
  return Math.round(120 * Math.pow(save.account.level, 1.55));
}
function accountBonus() {
  return 1 + (save.account.level - 1) * 0.02;
}
function gainAccountXp(xp) {
  save.account.xp += xp;
  while (save.account.xp >= accountXpToNext()) {
    save.account.xp -= accountXpToNext();
    save.account.level++;
    save.resources.stones += 300;
    toast(`账号等级提升至 Lv.${save.account.level}！全队属性提升，获得 💎300`);
  }
  persist();
}

function elementTag(e) {
  const el = ELEMENTS[e] || ELEMENTS.none;
  return `<span class="element-tag ${el.cls}">${el.name}</span>`;
}
function rarityTag(r) {
  const rr = RARITY[r];
  return `<span class="rar ${rr.cls}">${rr.name}</span>`;
}
function fmt(n) {
  return n.toLocaleString("en-US");
}

/* ---------------- 界面渲染 ---------------- */
function renderResources() {
  const r = save.resources;
  const acc = save.account || { level: 1, xp: 0 };
  const html = `
    <div class="res-item"><span class="ico">👑</span>账号 Lv.${acc.level} <span class="num"></span></div>
    <div class="res-item"><span class="ico">💎</span>星辉石 <span class="num">${fmt(r.stones)}</span></div>
    <div class="res-item"><span class="ico">🪙</span>金币 <span class="num">${fmt(r.gold)}</span></div>
    <div class="res-item"><span class="ico">📜</span>经验券 <span class="num">${fmt(r.exp)}</span></div>
    <div class="res-item"><span class="ico">🔮</span>辉光结晶 <span class="num">${fmt(r.mat)}</span></div>`;
  document.querySelectorAll(".res-bar").forEach((bar) => { bar.innerHTML = html; });
  const xpEl = $("account-xp-bar");
  if (xpEl) {
    xpEl.innerHTML = `<i style="width:${Math.min(100, acc.xp / accountXpToNext() * 100)}%"></i>`;
    const lbl = $("account-xp-label");
    if (lbl) lbl.textContent = `Lv.${acc.level} · ${fmt(acc.xp)}/${fmt(accountXpToNext())} EXP`;
  }
}

function renderHome() {
  renderResources();
  // 选取展示角色（优先 SSR）
  const ownedIds = Object.keys(save.units);
  const featured = ownedIds.find((id) => CHARS[id].rarity === "SSR") || ownedIds[0] || "alicia";
  const fc = CHARS[featured];
  const banner = $("home-banner");
  if (banner) {
    banner.innerHTML = `<img class="banner-char" src="${artOf(featured)}">
      <div class="banner-info">
        <div class="banner-tag">限时活动 · 召唤盛典</div>
        <h3>${fc.name}</h3>
        <p>${elementTag(fc.element)} ${fc.title} · ${rarityTag(fc.rarity)}</p>
        <button class="btn btn-primary" onclick="goGacha()">前往召唤</button>
      </div>
      <div class="banner-glow"></div>`;
  }
  const stats = $("home-stats");
  if (stats) {
    const totalStages = CHAPTERS.reduce((s, c) => s + c.stages.length, 0);
    const totalUnits = ownedIds.length;
    const totalSSR = ownedIds.filter((id) => CHARS[id].rarity === "SSR").length;
    const totalGacha = (save.gachaLog || []).length;
    stats.innerHTML = `
      <h4>📜 我的旅程</h4>
      <div class="stat-grid">
        <div class="stat-item"><span class="label">账号等级</span><span class="value">Lv.${save.account.level}</span></div>
        <div class="stat-item"><span class="label">已通关</span><span class="value">${save.cleared.length}/${totalStages}</span></div>
        <div class="stat-item"><span class="label">角色数</span><span class="value">${totalUnits}/500</span></div>
        <div class="stat-item"><span class="label">SSR 拥有</span><span class="value">${totalSSR}/15</span></div>
      </div>
      <div class="stat-row-extra">累计召唤 ${totalGacha} 次 · 保底进度 ${save.pity % GACHA.pity}/90</div>`;
  }
  const grid = $("mode-grid");
  if (grid) {
    grid.innerHTML = MODES.map(m => {
      const totalStages = m.chapters.reduce((s, c) => s + c.stages.length, 0);
      const cleared = m.chapters.reduce((s, c) => s + c.stages.filter(st => save.cleared.includes(st.id)).length, 0);
      return `<button class="mode-card" onclick="goStory('${m.id}')">
        <span class="mode-icon">${m.icon}</span>
        <span class="mode-name">${m.name}</span>
        <span class="mode-prog">${cleared}/${totalStages}</span>
      </button>`;
    }).join("");
  }
  const party = save.party.filter((id) => save.units[id]);
  let partyHtml = "";
  for (let i = 0; i < 3; i++) {
    const id = party[i];
    if (id) {
      partyHtml += `<img class="chibi" src="${artOf(id)}" title="${CHARS[id].name}">`;
    } else {
      partyHtml += `<div class="chibi empty">空位</div>`;
    }
  }
  $("home-party").innerHTML = partyHtml;
}

let currentModeId = "main";
function renderStory() {
  const mode = MODES.find(m => m.id === currentModeId) || MODES[0];
  currentModeId = mode.id;
  $("mode-title").innerHTML = `${mode.icon} ${mode.name}`;
  $("mode-desc").textContent = mode.desc;
  let html = "";
  mode.chapters.forEach((ch) => {
    const done = ch.stages.filter((s) => save.cleared.includes(s.id)).length;
    html += `<div class="chapter-card">
      <div class="chapter-head">
        <h2>${ch.name}</h2>
        <span class="prog">进度 ${done}/${ch.stages.length}</span>
      </div>
      <div class="stage-list">`;
    ch.stages.forEach((st, idx) => {
      const cleared = save.cleared.includes(st.id);
      const unlocked = idx === 0 || save.cleared.includes(ch.stages[idx - 1].id);
      const cls = unlocked ? "" : "locked";
      const clearTag = cleared ? `<span class="stage-clear">✓ 已通关</span>` : "";
      const reward = `<span class="stage-reward">首通 💎${st.reward.stones} 📜${st.reward.exp} 🪙${st.reward.gold} 🔮${st.reward.mat}</span>`;
      html += `<div class="stage-row ${cls}" data-stage="${st.id}">
        <div class="stage-no">${idx + 1}</div>
        <div class="stage-info"><div class="nm">${st.name}</div><div class="ds">${st.desc}</div></div>
        ${reward}${clearTag}
      </div>`;
    });
    html += `</div></div>`;
  });
  $("story-list").innerHTML = html;
  $("story-list").querySelectorAll(".stage-row:not(.locked)").forEach((row) => {
    row.onclick = () => startStage(row.dataset.stage);
  });
}

function renderGacha() {
  renderResources();
  $("gacha-pity").textContent = `距离保底 SSR 还剩 ${GACHA.pity - (save.pity % GACHA.pity)} 抽`;
}

let unitView = "owned"; // owned | all
const RARITY_RANK = { SSR: 0, SR: 1, R: 2 };
let unitPage = 0;
const PAGE_SIZE = 24;

function setUnitPage(p) {
  unitPage = p;
  renderUnits();
  // 滚动到顶部
  const body = document.querySelector("#screen-units .page-body");
  if (body) body.scrollTop = 0;
}

function setUnitView(mode) {
  unitView = mode;
  unitPage = 0;
  document.querySelectorAll("#units .filter-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.mode === mode);
  });
  renderUnits();
}

function renderUnits() {
  const rarF = ($("filter-rarity") && $("filter-rarity").value) || "";
  const eleF = ($("filter-element") && $("filter-element").value) || "";
  const q = (($("filter-search") && $("filter-search").value) || "").trim();

  let list = unitView === "owned" ? Object.keys(save.units) : ROSTER_IDS.slice();
  list = list.filter((id) => {
    const c = CHARS[id];
    if (!c) return false;
    if (rarF && c.rarity !== rarF) return false;
    if (eleF && c.element !== eleF) return false;
    if (q && c.name.indexOf(q) === -1) return false;
    return true;
  });
  list.sort((a, b) => {
    const ra = RARITY_RANK[CHARS[a].rarity], rb = RARITY_RANK[CHARS[b].rarity];
    if (ra !== rb) return ra - rb;
    const ownedA = save.units[a] ? 0 : 1, ownedB = save.units[b] ? 0 : 1;
    if (ownedA !== ownedB) return ownedA - ownedB;
    return CHARS[a].name.localeCompare(CHARS[b].name, "zh");
  });

  const total = list.length;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  if (unitPage >= totalPages) unitPage = totalPages - 1;
  if (unitPage < 0) unitPage = 0;
  const start = unitPage * PAGE_SIZE;
  const pageList = list.slice(start, start + PAGE_SIZE);

  let html = "";
  pageList.forEach((id) => {
    const c = CHARS[id], owned = !!save.units[id];
    const o = save.units[id];
    const lvText = owned ? `Lv.${o.level} / ${unitStats(id).maxLevel}` : "未获得";
    html += `<div class="unit-card ${owned ? "" : "unowned"}" data-id="${id}">
      ${rarityTag(c.rarity)}
      <img src="${artOf(id)}">
      <div class="meta">
        <div class="nm">${c.name}</div>
        <div class="tt">${elementTag(c.element)} ${c.title}</div>
        <div class="lv">${lvText}</div>
      </div>
    </div>`;
  });
  if (!pageList.length) html = `<div class="sub">没有符合条件的角色</div>`;
  $("unit-grid").innerHTML = html;
  if ($("unit-count")) $("unit-count").textContent = `共 ${total} 名 / 第 ${unitPage + 1}/${totalPages} 页`;
  $("unit-grid").querySelectorAll(".unit-card").forEach((card) => {
    card.onclick = () => openUnitDetail(card.dataset.id);
  });
  // 分页控件
  const pag = $("unit-pagination");
  if (pag) pag.innerHTML = renderPagination(totalPages);
}

function renderPagination(totalPages) {
  if (totalPages <= 1) return "";
  let html = `<button class="pg" ${unitPage === 0 ? "disabled" : ""} onclick="setUnitPage(${unitPage - 1})">‹ 上一页</button>`;
  const maxBtn = 5;
  let s = Math.max(0, unitPage - 2);
  let e = Math.min(totalPages - 1, s + maxBtn - 1);
  s = Math.max(0, e - maxBtn + 1);
  if (s > 0) html += `<button class="pg" onclick="setUnitPage(0)">1</button>` + (s > 1 ? `<span class="pg-dots">…</span>` : "");
  for (let i = s; i <= e; i++) {
    html += `<button class="pg ${i === unitPage ? "active" : ""}" onclick="setUnitPage(${i})">${i + 1}</button>`;
  }
  if (e < totalPages - 1) html += (e < totalPages - 2 ? `<span class="pg-dots">…</span>` : "") + `<button class="pg" onclick="setUnitPage(${totalPages - 1})">${totalPages}</button>`;
  html += `<button class="pg" ${unitPage === totalPages - 1 ? "disabled" : ""} onclick="setUnitPage(${unitPage + 1})">下一页 ›</button>`;
  return html;
}

/* ---------------- 角色详情 ---------------- */
function openUnitDetail(id) {
  const c = CHARS[id];
  if (!c) return;
  const o = save.units[id];
  const owned = !!o;
  const st = owned ? unitStats(id) : { hp: round(c.hp * accountBonus()), atk: round(c.atk * accountBonus()), def: round(c.def * accountBonus()), maxLevel: c.baseMax };
  const np = c.np;
  let npTxt;
  if (np.type === "heal") {
    npTxt = `治疗型宝具 · 全体回复${round(np.healRatio * 100)}%HP + 防御+30%`;
  } else {
    const cur = owned ? (np.mult * npMultiplier(id)).toFixed(1) : np.mult.toFixed(1);
    npTxt = `伤害型宝具 · ${np.type === "all" ? "全体" : "单体"} ${ELEMENTS[np.element].name}属性 ×${np.mult.toFixed(1)}（满级 ×${cur}）`;
  }
  let skillsHtml = c.skills.map((s) => `
    <div class="skill-box"><span class="sname">${s.name}</span> <span class="scd">CD ${s.cd}</span>
      <div class="sdesc">${s.desc}</div></div>`).join("");

  let actionHtml = "";
  let subLine = `${c.title} · ${owned ? "宝具等级 " + o.npLevel : "未获得"}`;
  let growLine = "";
  if (owned) {
    const asc = o.ascension;
    const canAscend = asc < 4;
    const ascCost = canAscend ? ASCEND_COST[asc] : null;
    const maxLevelReached = o.level >= st.maxLevel;
    growLine = `<div class="stat-row">
      <span class="stat">等级 ${o.level}/${st.maxLevel}</span>
      <span class="stat">突破 ${o.ascension}/4</span>
    </div>`;
    actionHtml = `<div style="display:flex;gap:10px;margin-top:14px;flex-wrap:wrap">
      <button class="btn btn-primary" onclick="levelUp('${id}')" ${(o.level >= st.maxLevel) ? "disabled" : ""}>提升等级（📜${Math.max(1, Math.ceil(o.level / 4))} / 🪙${40 * o.level}）</button>
      <button class="btn" onclick="ascendUnit('${id}')" ${(!canAscend || !maxLevelReached) ? "disabled" : ""}>${canAscend ? `突破（🔮${ascCost.mat} / 🪙${ascCost.gold}）` : "已满破"}</button>
    </div>`;
  } else {
    actionHtml = `<div class="sub" style="color:var(--text-dim);margin-top:12px">尚未获得该角色，可前往「召唤」获取。</div>`;
  }

  $("unit-modal").innerHTML = `
    <div class="modal">
      <span class="modal-close" onclick="closeModal('unit-modal')">✕</span>
      <div class="unit-detail">
        <div class="portrait"><img src="${artOf(id)}"></div>
        <div class="info">
          <h2>${c.name} ${rarityTag(c.rarity)} ${elementTag(c.element)}</h2>
          <div class="sub" style="color:var(--text-dim)">${subLine}</div>
          <div class="stat-row">
            <span class="stat">❤️ HP ${fmt(st.hp)}</span>
            <span class="stat">⚔️ 攻击 ${fmt(st.atk)}</span>
            <span class="stat">🛡️ 防御 ${fmt(st.def)}</span>
          </div>
          ${growLine}
          <div class="skill-box"><span class="sname">${np.name}</span> <span class="scd">宝具</span>
            <div class="sdesc">${npTxt}<br>${np.desc}</div></div>
          ${skillsHtml}
          <div class="skill-box"><span class="sname">被动 · ${c.passive.name}</span>
            <div class="sdesc">${c.passive.desc}</div></div>
          ${actionHtml}
        </div>
      </div>
    </div>`;
  $("unit-modal").classList.add("show");
}
function closeModal(id) { $(id).classList.remove("show"); }

function levelUp(id) {
  const o = save.units[id], st = unitStats(id);
  if (o.level >= st.maxLevel) return;
  const expCost = Math.max(1, Math.ceil(o.level / 4));
  const goldCost = 40 * o.level;
  if (save.resources.exp < expCost) return toast("经验券不足！");
  if (save.resources.gold < goldCost) return toast("金币不足！");
  save.resources.exp -= expCost;
  save.resources.gold -= goldCost;
  o.level++;
  persist();
  openUnitDetail(id);
  renderResources();
}

function ascendUnit(id) {
  const o = save.units[id], st = unitStats(id);
  if (o.ascension >= 4) return toast("已满突破");
  if (o.level < st.maxLevel) return toast("需先达到当前等级上限");
  const cost = ASCEND_COST[o.ascension];
  if (save.resources.mat < cost.mat) return toast("辉光结晶不足！");
  if (save.resources.gold < cost.gold) return toast("金币不足！");
  save.resources.mat -= cost.mat;
  save.resources.gold -= cost.gold;
  o.ascension++;
  persist();
  openUnitDetail(id);
  renderResources();
}

/* ---------------- 编队 ---------------- */
function renderParty() {
  // 保证队伍长度
  const owned = Object.keys(save.units);
  save.party = save.party.filter((id) => save.units[id]);
  const slots = save.party;
  let frontHtml = "", backHtml = "";
  for (let i = 0; i < 3; i++) {
    const id = slots[i];
    frontHtml += slotHtml(i, id, "前排");
  }
  for (let i = 3; i < 6; i++) {
    const id = slots[i];
    backHtml += slotHtml(i, id, "后备");
  }
  $("party-front").innerHTML = frontHtml;
  $("party-back").innerHTML = backHtml;

  let rosterHtml = "";
  owned.forEach((id) => {
    const inParty = save.party.includes(id);
    const c = CHARS[id];
    rosterHtml += `<div class="roster-unit ${inParty ? "inparty" : ""}" data-id="${id}">
      <img src="${artOf(id)}"><div class="nm">${c.name}</div></div>`;
  });
  $("party-roster").innerHTML = rosterHtml;

  document.querySelectorAll(".party-slot").forEach((s) => {
    s.onclick = () => { removeFromParty(parseInt(s.dataset.idx)); };
  });
  document.querySelectorAll(".roster-unit:not(.inparty)").forEach((u) => {
    u.onclick = () => { addToParty(u.dataset.id); };
  });
}
function slotHtml(idx, id, label) {
  if (id) {
    const c = CHARS[id];
    return `<div class="party-slot ${idx < 3 ? "front" : ""}" data-idx="${idx}">
      <div class="badge">${label}</div>
      <div class="ph"><img src="${artOf(id)}"></div>
      <div class="nm">${c.name}</div>
      <div class="sub">${elementTag(c.element)} ${c.title}</div></div>`;
  }
  return `<div class="party-slot ${idx < 3 ? "front" : ""}" data-idx="${idx}">
    <div class="badge">${label}</div>
    <div class="ph empty">点击下方角色加入</div>
    <div class="nm" style="color:var(--text-dim)">空位</div></div>`;
}
function addToParty(id) {
  if (save.party.length >= 6) return toast("队伍已满（最多6人）");
  if (save.party.length >= 3 && save.party.length < 6 && save.party.slice(0, 3).length < 3) {
    // 前排未满则优先补前排
  }
  save.party.push(id);
  persist();
  renderParty();
}
function removeFromParty(idx) {
  save.party.splice(idx, 1);
  persist();
  renderParty();
}

/* ---------------- 召唤（抽卡） ---------------- */
function rollOnce() {
  const r = Math.random();
  let rarity;
  if (r < GACHA.rates.SSR) rarity = "SSR";
  else if (r < GACHA.rates.SSR + GACHA.rates.SR) rarity = "SR";
  else rarity = "R";
  return rarity;
}
function rollChar(rarity) {
  const pool = RARITY_POOLS[rarity] || [];
  return pool[Math.floor(Math.random() * pool.length)];
}

function doGacha(times) {
  const cost = times === 10 ? GACHA.tenCost : GACHA.singleCost;
  if (save.resources.stones < cost) return toast("星辉石不足！");
  save.resources.stones -= cost;

  const results = [];
  for (let i = 0; i < times; i++) {
    save.pity++;
    let rarity;
    if (save.pity >= GACHA.pity) { rarity = "SSR"; save.pity = 0; }
    else rarity = rollOnce();
    // 十连保底至少 SR
    if (i === times - 1 && times === 10 && !results.some((x) => x.rarity !== "R") && rarity === "R") {
      rarity = "SR";
    }
    const id = rollChar(rarity);
    if (rarity === "SSR") save.pity = 0;
    results.push({ id, rarity });
    // 结算获得
    const o = save.units[id];
    if (o) {
      if (o.npLevel < 5) o.npLevel++;
      save.resources.crystal += rarity === "SSR" ? 5 : rarity === "SR" ? 3 : 1;
    } else {
      save.units[id] = { level: 1, ascension: 0, npLevel: 1 };
    }
    save.gachaLog.push({ id, rarity, ts: Date.now() });
  }
  persist();
  renderGacha();
  renderResources();
  showGachaResult(results);
}

function showGachaResult(results) {
  const box = $("gacha-result");
  const cards = $("gacha-cards");
  box.classList.add("show");
  let html = "";
  results.forEach((r, i) => {
    const c = CHARS[r.id];
    html += `<div class="gacha-card ${RARITY[r.rarity].cls}" style="animation-delay:${i * 0.12}s">
      <img src="${artOf(r.id)}">
      <div class="tag ${RARITY[r.rarity].cls}">${RARITY[r.rarity].name}</div>
      <div class="gn">${c.name}</div>
    </div>`;
  });
  cards.innerHTML = html;
  $("gacha-result-count").textContent = results.length === 10 ? "十连召唤结果" : "召唤结果";
}
function closeGachaResult() {
  $("gacha-result").classList.remove("show");
}

/* ============================================================
   战斗系统
   ============================================================ */
let battle = null;

function startStage(stageId) {
  // 检查队伍
  if (save.party.length === 0) return toast("请先在编队中设置出战角色！");
  const st = findStage(stageId);
  if (!st) return toast("关卡不存在");
  initBattle(st);
  showScreen("battle");
}

function advantage(attackerElem, defenderElem) {
  if (attackerElem === "none" || defenderElem === "none") return 1;
  const cycle = { fire: "wind", wind: "earth", earth: "water", water: "fire" };
  if (cycle[attackerElem] === defenderElem) return 1.5;
  if (cycle[defenderElem] === attackerElem) return 0.75;
  if (attackerElem === "light" && defenderElem === "dark") return 1.5;
  if (attackerElem === "dark" && defenderElem === "light") return 1.5;
  return 1;
}

function makeBattleUnit(id) {
  const c = CHARS[id], st = unitStats(id);
  return {
    id, name: c.name, element: c.element, art: c.art,
    maxHp: st.hp, hp: st.hp, atk: st.atk, def: st.def,
    np: 0, skills: c.skills.map((s) => ({ cd: 0 })), // cd=0 表示可用
    buffs: [], // {stat, value, turns}
  };
}
function makeEnemy(tid, lv) {
  const e = ENEMIES[tid];
  const f = 1 + (lv - 1) * 0.09;
  return {
    tid, name: e.name, element: e.element, icon: e.icon, lv,
    maxHp: round(e.hp * f), hp: round(e.hp * f),
    atk: round(e.atk * f), def: round(e.def * f),
    buffs: [],
  };
}

function initBattle(stage) {
  const partyIds = save.party.slice(0, 6).filter((id) => save.units[id]);
  const units = partyIds.map((id) => makeBattleUnit(id));
  const enemies = stage.enemies.map((e) => makeEnemy(e.t, e.lv));
  battle = {
    stage,
    units, // 前3前排，后面后备
    enemies,
    turn: 1,
    phase: "player",
    hand: [],
    chain: [],
    target: 0, // 当前目标敌人索引
    starsBank: 0,
    starsGen: 0,
    log: [],
    over: false,
  };
  battle.units.forEach((u, i) => {
    u.front = i < 3;
    u.alive = true;
  });
  battle.enemies.forEach((e, i) => { e.idx = i; e.alive = true; });
  startPlayerTurn();
  renderBattle();
}

function log(msg, cls) {
  battle.log.unshift(`<div class="${cls || ""}">${msg}</div>`);
  if (battle.log.length > 40) battle.log.pop();
}

/* buff 计算 */
function buffStat(unit, stat) {
  let v = 1;
  unit.buffs.forEach((b) => { if (b.stat === stat) v += b.value; });
  return Math.max(0.1, v);
}
function hasTaunt(unit) {
  return unit.buffs.some((b) => b.stat === "taunt");
}
function tickBuffs(unit) {
  unit.buffs.forEach((b) => { if (b.turns) b.turns--; });
  unit.buffs = unit.buffs.filter((b) => b.turns === undefined || b.turns > 0);
}
function addBuff(unit, stat, value, turns) {
  unit.buffs.push({ stat, value, turns });
}
function applyDot(unit) {
  unit.buffs.forEach((b) => {
    if (b.stat === "dot" && b.turns > 0) {
      unit.hp -= b.value;
      log(`<span class="dmg">${unit.name} 受到暗蚀 ${b.value} 伤害</span>`);
    }
  });
}

/* 抽牌 */
function drawHand() {
  const front = battle.units.filter((u) => u.front && u.alive);
  let deck = [];
  front.forEach((u, fi) => {
    CHARS[u.id].deck.forEach((t) => deck.push({ unitIdx: battle.units.indexOf(u), type: t }));
  });
  // 洗牌
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  battle.hand = deck.slice(0, 5).map((c) => ({ ...c, crit: 0 }));
  // 分配暴击星
  let stars = battle.starsBank;
  battle.starsBank = 0;
  while (stars > 0) {
    let assigned = false;
    for (let k = 0; k < battle.hand.length; k++) {
      if (battle.hand[k].crit < 100) { battle.hand[k].crit += 10; stars--; assigned = true; break; }
    }
    if (!assigned) break;
  }
}

function startPlayerTurn() {
  if (battle.over) return;
  battle.phase = "player";
  battle.chain = [];
  battle.target = firstAliveEnemy();
  drawHand();
  // 技能冷却递减
  battle.units.forEach((u) => {
    if (u.alive) u.skills.forEach((s) => { if (s.cd > 0) s.cd--; });
  });
  renderBattle();
}

function firstAliveEnemy() {
  const i = battle.enemies.findIndex((e) => e.alive);
  return i === -1 ? -1 : i;
}
function ensureTarget() {
  if (battle.target < 0 || !battle.enemies[battle.target] || !battle.enemies[battle.target].alive) {
    battle.target = firstAliveEnemy();
  }
}

/* 指令卡选择 */
function selectCard(handIdx) {
  if (battle.phase !== "player") return;
  const idx = battle.chain.findIndex((c) => c.handIdx === handIdx);
  if (idx >= 0) {
    battle.chain.splice(idx, 1);
  } else {
    if (battle.chain.length >= 3) return toast("一回合最多选择3张卡！");
    const card = battle.hand[handIdx];
    if (card.type === "NP" && battle.units[card.unitIdx].np < 100) return;
    battle.chain.push({ ...card, handIdx });
  }
  renderBattle();
}

function selectNP(unitIdx) {
  if (battle.phase !== "player") return;
  if (battle.chain.length >= 3) return toast("一回合最多选择3张卡！");
  const u = battle.units[unitIdx];
  if (u.np < 100) return;
  if (battle.chain.some((c) => c.type === "NP" && c.unitIdx === unitIdx)) return;
  battle.chain.push({ unitIdx, type: "NP", handIdx: -1, crit: 0 });
  renderBattle();
}

function useSkill(unitIdx, skillIdx) {
  if (battle.phase !== "player") return;
  const u = battle.units[unitIdx];
  if (!u.alive) return;
  const skill = CHARS[u.id].skills[skillIdx];
  if (u.skills[skillIdx].cd > 0) return toast("技能冷却中！");
  battle.phase = "executing";
  // 释放技能
  applyEffects(u, skill.effects);
  u.skills[skillIdx].cd = skill.cd;
  log(`${u.name} 使用了【${skill.name}】`);
  renderBattle();
  // 使用技能消耗回合
  endPlayerAction();
}

function applyEffects(caster, effects) {
  effects.forEach((ef) => {
    switch (ef.kind) {
      case "dmg": {
        if (ef.target !== "all_enemy") ensureTarget();
        const targets = ef.target === "all_enemy" ? battle.enemies.filter((e) => e.alive) : [battle.enemies[battle.target]];
        targets.forEach((t) => {
          if (!t) return;
          const adv = advantage(ef.element, t.element);
          const atk = caster.atk * buffStat(caster, "atk");
          const dmg = Math.max(1, round(atk * ef.mult * adv * rnd(0.9, 1.1) * 0.5 - t.def * 0.5));
          t.hp -= dmg;
          fxDamageEnemy(t.idx, dmg, false);
          log(`${t.name} 受到 ${dmg} 点${ELEMENTS[ef.element].name}属性伤害${adv > 1 ? "（克制！）" : adv < 1 ? "（被克制）" : ""}`);
        });
        break;
      }
      case "heal": {
        if (ef.target === "party") {
          battle.units.forEach((u) => { if (u.alive) { u.hp = Math.min(u.maxHp, u.hp + ef.amount); fxHealPlayer(battle.units.indexOf(u), ef.amount); } });
          log(`<span class="heal">全体回复 ${ef.amount} HP</span>`);
        } else {
          caster.hp = Math.min(caster.maxHp, caster.hp + ef.amount);
          fxHealPlayer(battle.units.indexOf(caster), ef.amount);
          log(`<span class="heal">${caster.name} 回复 ${ef.amount} HP</span>`);
        }
        break;
      }
      case "buff": {
        if (ef.target === "self") addBuff(caster, ef.stat, ef.value, ef.turns);
        else if (ef.target === "party") battle.units.forEach((u) => { if (u.alive) addBuff(u, ef.stat, ef.value, ef.turns); });
        else if (ef.target === "single_enemy") { ensureTarget(); const t = battle.enemies[battle.target]; if (t) addBuff(t, ef.stat, ef.value, ef.turns); }
        const statName = { atk: "攻击", def: "防御", crit: "暴击" }[ef.stat];
        log(`${ef.target === "single_enemy" ? "敌方" : ""}${statName} ${ef.value > 0 ? "+" : ""}${round(ef.value * 100)}%（${ef.turns}回合）`);
        break;
      }
      case "dot": {
        ensureTarget();
        const t = battle.enemies[battle.target];
        if (t) addBuff(t, "dot", ef.value, ef.turns);
        log(`敌方受到暗蚀（每回合${ef.value}伤害，${ef.turns}回合）`);
        break;
      }
      case "taunt": {
        addBuff(caster, "taunt", 1, ef.turns);
        log(`${caster.name} 嘲讽敌人（${ef.turns}回合）`);
        break;
      }
      case "npcharge": {
        caster.np = Math.min(200, caster.np + ef.value);
        log(`${caster.name} NP +${ef.value}`);
        break;
      }
    }
  });
  checkDead();
}

function executeChain() {
  if (battle.phase !== "player" || battle.chain.length === 0) return;
  battle.phase = "executing";

  const chain = battle.chain;
  const firstType = (chain.find((c) => c.type !== "NP") || {}).type;
  const cmds = chain.filter((c) => c.type !== "NP");
  const countB = cmds.filter((c) => c.type === "B").length;
  const countA = cmds.filter((c) => c.type === "A").length;
  const countQ = cmds.filter((c) => c.type === "Q").length;
  const sameColor3 = (countB === 3) || (countA === 3) || (countQ === 3);
  const brave = chain.length === 3 && !chain.some((c) => c.type === "NP")
    && new Set(chain.map((c) => c.unitIdx)).size === 1;

  // 执行
  let cmdOrder = 0;
  chain.forEach((card, i) => {
    const u = battle.units[card.unitIdx];
    if (!u.alive) return;
    if (card.type === "NP") {
      castNP(u);
    } else {
      cmdOrder++;
      const posMult = [1, 1.2, 1.4][cmdOrder - 1] || 1;
      const firstB = firstType === "B" ? 1.5 : 1;
      const colorB = (sameColor3 && card.type === "B") ? 1.35 : 1;
      const chainMult = posMult * firstB * colorB;
      attackCard(u, card, chainMult);
      // NP / 星星生成
      let gain = card.type === "A" ? 20 : card.type === "Q" ? 10 : 0;
      if (firstType === "A") gain *= 2;
      u.np = Math.min(200, u.np + gain);
      let stars = card.type === "Q" ? 3 : 0;
      if (firstType === "Q") stars *= 2;
      battle.starsGen += stars;
    }
  });

  // 同色chain奖励
  if (sameColor3) {
    if (countB === 3) log("赤刃连携！伤害提升");
    if (countA === 3) { battle.units.forEach((u) => { if (u.alive) u.np = Math.min(200, u.np + 20); }); log("苍技连携！全体NP+20"); }
    if (countQ === 3) { battle.starsGen += 10; log("翠迅连携！暴击星+10"); }
  }
  // 勇猛chain（同角色3卡）
  if (brave) {
    const u = battle.units[chain[0].unitIdx];
    if (u.alive) {
      ensureTarget();
      const t = battle.enemies[battle.target];
      if (t) {
        const adv = advantage(u.element, t.element);
        const atk = u.atk * buffStat(u, "atk");
        const dmg = Math.max(1, round(atk * 1.6 * adv * rnd(0.9, 1.1) * 0.5 - t.def * 0.5));
        t.hp -= dmg;
        fxDamageEnemy(t.idx, dmg, true);
        fxShake();
        log(`<span class="crit">勇猛连携！追加攻击 ${dmg} 伤害</span>`);
      }
    }
  }

  battle.starsBank = battle.starsGen;
  battle.starsGen = 0;
  battle.chain = [];

  checkDead();
  if (battle.over) return;

  renderBattle();
  setTimeout(() => enemyPhase(), 500);
}

function attackCard(u, card, chainMult) {
  ensureTarget();
  const t = battle.enemies[battle.target];
  if (!t || !t.alive) return;
  const adv = advantage(u.element, t.element);
  const typeMult = card.type === "B" ? 1.5 : card.type === "A" ? 1.0 : 0.8;
  const isCrit = Math.random() * 100 < card.crit;
  const atk = u.atk * buffStat(u, "atk");
  const passiveBonus = CHARS[u.id].element === u.element ? 1.10 : 1.0;
  let dmg = atk * typeMult * adv * (isCrit ? 2 : 1) * chainMult * passiveBonus * rnd(0.9, 1.1) * 0.5 - t.def * 0.5;
  dmg = Math.max(1, round(dmg));
  t.hp -= dmg;
  fxLunge(card.unitIdx);
  fxDamageEnemy(t.idx, dmg, isCrit);
  if (isCrit) fxShake();
  const typeName = CARD_TYPES[card.type].full;
  log(`<span class="dmg">${u.name} ${typeName}攻击 → ${t.name} ${dmg} 伤害</span>${adv > 1 ? "（克制）" : adv < 1 ? "（被克）" : ""}${isCrit ? '<span class="crit"> 暴击！</span>' : ""}`);
}

function castNP(u) {
  const c = CHARS[u.id];
  const np = c.np;
  const mult = np.mult * npMultiplier(u.id);
  if (np.type === "heal") {
    battle.units.forEach((x) => {
      if (x.alive) { const healed = round(x.maxHp * np.healRatio); x.hp = Math.min(x.maxHp, x.hp + healed); fxHealPlayer(battle.units.indexOf(x), healed); }
    });
    battle.units.forEach((x) => { if (x.alive) addBuff(x, "def", 0.30, 3); });
    fxNpFlash("#5fd08a");
    log(`<span class="heal">${u.name} 发动宝具【${np.name}】！全体回复并防御+30%</span>`);
  } else {
    if (np.type !== "all") ensureTarget();
    const targets = np.type === "all" ? battle.enemies.filter((e) => e.alive) : [battle.enemies[battle.target]];
    fxNpFlash(ELEM_HEX[np.element] || "#ffe9a8");
    fxShake();
    targets.forEach((t) => {
      if (!t) return;
      const adv = advantage(np.element, t.element);
      const atk = u.atk * buffStat(u, "atk");
      const dmg = Math.max(1, round(atk * mult * adv * rnd(0.9, 1.1) * 0.5 - t.def * 0.5));
      t.hp -= dmg;
      fxDamageEnemy(t.idx, dmg, true);
      log(`<span class="dmg">${u.name} 发动宝具【${np.name}】！${t.name} 受到 ${dmg} 伤害</span>${adv > 1 ? "（克制）" : ""}`);
      if (np.debuff) addBuff(t, np.debuff.stat, -np.debuff.value, np.debuff.turns);
    });
  }
  u.np = 0;
}

function checkDead() {
  battle.enemies.forEach((e) => {
    if (e.alive && e.hp <= 0) {
      e.hp = 0; e.alive = false;
      fxShake();
      log(`<span class="crit">${e.name} 被击败！</span>`);
    }
  });
  battle.units.forEach((u) => {
    if (u.alive && u.hp <= 0) {
      u.hp = 0; u.alive = false;
      log(`${u.name} 倒下了`);
    }
  });
  // 前排死亡 → 后备补位
  swapInReserve();
  if (battle.enemies.every((e) => !e.alive)) {
    battle.over = true;
    victory();
  } else if (battle.units.every((u) => !u.alive)) {
    battle.over = true;
    defeat();
  }
}

function swapInReserve() {
  // 前排有空位则后备顶上
  const front = battle.units.filter((u) => u.front);
  const deadFront = front.filter((u) => !u.alive).length;
  if (deadFront > 0) {
    const reserve = battle.units.filter((u) => !u.front && u.alive);
    battle.units.forEach((u) => { if (u.front && !u.alive && reserve.length) { const r = reserve.shift(); r.front = true; u.front = false; log(`${r.name} 替换上场！`); } });
  }
}

function enemyPhase() {
  if (battle.over) return;
  battle.phase = "enemy";
  // 敌人回合：施加 dot / 减益结算
  battle.enemies.forEach((e) => {
    if (!e.alive) return;
    applyDot(e);
    tickBuffs(e);
  });
  // 敌人攻击
  battle.enemies.forEach((e) => {
    if (!e.alive || battle.over) return;
    const target = pickTarget();
    if (!target) return;
    const adv = advantage(e.element, target.element);
    const eAtk = e.atk * buffStat(e, "atk");
    const tDef = target.def * buffStat(target, "def");
    let dmg = eAtk * adv * rnd(0.9, 1.1) * 0.6 - tDef * 0.4;
    dmg = Math.max(1, round(dmg));
    target.hp -= dmg;
    fxDamagePlayer(battle.units.indexOf(target), dmg);
    target.np = Math.min(200, target.np + 5); // 受击充能
    log(`<span class="dmg">${e.name} 攻击 ${target.name}，造成 ${dmg} 伤害</span>${adv > 1 ? "（克制）" : ""}`);
  });
  checkDead();
  if (battle.over) return;
  // 我方 buff 结算
  battle.units.forEach((u) => { if (u.alive) { tickBuffs(u); } });
  battle.turn++;
  renderBattle();
  startPlayerTurn();
}

function pickTarget() {
  // 有嘲讽则打嘲讽者
  const taunters = battle.units.filter((u) => u.alive && u.front && hasTaunt(u));
  const pool = taunters.length ? taunters : battle.units.filter((u) => u.alive && u.front);
  if (!pool.length) return null;
  return pool[Math.floor(Math.random() * pool.length)];
}

function endPlayerAction() {
  // 使用技能后进入敌方回合
  if (battle.over) return;
  battle.phase = "executing";
  battle.starsBank = battle.starsGen;
  battle.starsGen = 0;
  renderBattle();
  setTimeout(() => enemyPhase(), 500);
}

/* ---- 战斗特效队列（在 renderBattle 重建 DOM 后统一触发） ---- */
const fxQueue = [];
function qfx(fn) { fxQueue.push(fn); }
function flushFx() {
  const q = fxQueue.splice(0, fxQueue.length);
  q.forEach((fn) => { try { fn(); } catch (e) {} });
}
function fxDamageEnemy(eidx, amount, isCrit) {
  qfx(() => {
    const box = document.querySelector(`.enemy-box[data-eidx="${eidx}"]`);
    if (!box) return;
    const art = box.querySelector(".eart");
    if (art) { art.classList.remove("hit"); void art.offsetWidth; art.classList.add("hit"); }
    const el = document.createElement("div");
    el.className = "fx-float" + (isCrit ? " crit" : "");
    el.textContent = isCrit ? amount + "!" : amount;
    box.appendChild(el);
    setTimeout(() => { el.remove(); }, 950);
  });
}
function fxDamagePlayer(uidx, amount) {
  qfx(() => {
    const hud = document.querySelector(`.unit-hud[data-uidx="${uidx}"]`);
    if (!hud) return;
    hud.classList.remove("hurt"); void hud.offsetWidth; hud.classList.add("hurt");
    const el = document.createElement("div");
    el.className = "fx-float hurt";
    el.textContent = amount;
    hud.appendChild(el);
    setTimeout(() => { el.remove(); }, 950);
  });
}
function fxHealPlayer(uidx, amount) {
  qfx(() => {
    const hud = document.querySelector(`.unit-hud[data-uidx="${uidx}"]`);
    if (!hud) return;
    const el = document.createElement("div");
    el.className = "fx-float heal";
    el.textContent = "+" + amount;
    hud.appendChild(el);
    setTimeout(() => { el.remove(); }, 950);
  });
}
function fxLunge(uidx) {
  qfx(() => {
    const hud = document.querySelector(`.unit-hud[data-uidx="${uidx}"]`);
    const icon = hud && hud.querySelector(".icon");
    if (icon) { icon.classList.remove("lunge"); void icon.offsetWidth; icon.classList.add("lunge"); }
  });
}
function fxShake() {
  qfx(() => {
    const stage = document.getElementById("stage");
    if (!stage) return;
    stage.classList.remove("shake"); void stage.offsetWidth; stage.classList.add("shake");
  });
}
function fxNpFlash(color) {
  qfx(() => {
    const layer = document.getElementById("fx-layer");
    if (!layer) return;
    layer.style.background = "radial-gradient(circle at 50% 45%, " + color + " 0%, rgba(0,0,0,0) 70%)";
    layer.classList.remove("flash"); void layer.offsetWidth; layer.classList.add("flash");
  });
}

/* 战斗渲染 */
function renderBattle() {
  if (!battle) return;
  renderResources();
  // 敌人
  const ebox = $("battle-enemies");
  ebox.innerHTML = battle.enemies.map((e) => {
    const isTarget = e.alive && e.idx === battle.target;
    return `<div class="enemy-box ${e.alive ? "target" : "dead"}" data-eidx="${e.idx}">
      <div class="eart">${enemyIcon(e.icon, e.element)}</div>
      <div class="enm">${e.name} Lv.${e.lv}</div>
      <div class="ehp hbar"><i class="hp-fill" style="width:${e.alive ? Math.max(0, e.hp / e.maxHp * 100) : 0}%"></i></div>
      <div class="debuffs">${e.buffs.filter((b) => b.value < 0 || b.stat === "dot").map((b) => `🔻`).join("")}</div>
      ${isTarget ? '<div style="color:var(--gold);font-size:11px">▼ 目标</div>' : ""}
    </div>`;
  }).join("");
  ebox.querySelectorAll(".enemy-box.target").forEach((el) => {
    el.onclick = () => { battle.target = parseInt(el.dataset.eidx); renderBattle(); };
  });

  // 回合提示
  $("battle-turn").textContent = battle.phase === "player" ? `第 ${battle.turn} 回合 · 我方行动` : `第 ${battle.turn} 回合 · 敌方行动`;
  if (battle.starsBank > 0) {
    $("battle-turn").textContent += `　⭐${battle.starsBank}`;
  }

  // 我方单位
  const prow = $("battle-party");
  prow.innerHTML = battle.units.filter((u) => u.front).map((u) => {
    const e = ELEMENTS[u.element];
    return `<div class="unit-hud ${u.alive ? "active" : "dead"}" data-uidx="${battle.units.indexOf(u)}">
      <div class="top">
        <div class="icon" style="border-color:${ELEMENTS[u.element].color}"><img src="${artOf(u.id)}"></div>
        <div class="nm">${u.name}</div>
        <div class="npnum">${u.np >= 100 ? "✨" + round(u.np) + "%" : round(u.np) + "%"}</div>
      </div>
      <div class="hbar"><i class="hp-fill" style="width:${Math.max(0, u.hp / u.maxHp * 100)}%"></i></div>
      <div class="hbar"><i class="np-fill" style="width:${Math.min(100, u.np)}%"></i></div>
      <div class="buffs">${u.buffs.map((b) => buffIcon(b)).join("")}</div>
    </div>`;
  }).join("");

  // 指令卡
  const crow = $("battle-cards");
  let cardsHtml = "";
  if (battle.phase === "player") {
    battle.hand.forEach((card, i) => {
      const u = battle.units[card.unitIdx];
      const sel = battle.chain.some((c) => c.handIdx === i);
      const e = ELEMENTS[u.element];
      cardsHtml += `<div class="cmd-card ${CARD_TYPES[card.type].cls} ${sel ? "selected" : ""}" onclick="selectCard(${i})">
        <span class="icon-mini" style="background:${e.color}">${u.name[0]}</span>
        ${CARD_TYPES[card.type].name}
        ${card.crit > 0 ? `<span class="crit">${card.crit}%</span>` : ""}
      </div>`;
    });
    // NP 卡
    battle.units.forEach((u) => {
      if (u.front && u.alive && u.np >= 100) {
        const uidx = battle.units.indexOf(u);
        const sel = battle.chain.some((c) => c.type === "NP" && c.unitIdx === uidx);
        cardsHtml += `<div class="cmd-card c-NP ${sel ? "selected" : ""}" onclick="selectNP(${uidx})">
          <span class="icon-mini" style="background:${ELEMENTS[u.element].color}">${u.name[0]}</span>
          宝具
        </div>`;
      }
    });
  }
  crow.innerHTML = cardsHtml;

  // 技能按钮
  const srow = $("battle-skills");
  let skillsHtml = "";
  battle.units.forEach((u) => {
    if (!u.front || !u.alive) return;
    const uidx = battle.units.indexOf(u);
    u.skills.forEach((s, si) => {
      const c = CHARS[u.id].skills[si];
      const ready = s.cd === 0;
      skillsHtml += `<button class="skill-btn ${ready ? "ready" : "cd"}" onclick="useSkill(${uidx}, ${si})">${u.name}·${c.name}${ready ? "" : "(" + s.cd + ")"}</button>`;
    });
  });
  srow.innerHTML = skillsHtml;

  // 攻击按钮
  $("battle-attack").disabled = battle.chain.length === 0 || battle.phase !== "player";

  // 日志
  $("battle-log").innerHTML = battle.log.join("") || "";

  // 触发待播放的战斗特效
  flushFx();
}

function buffIcon(b) {
  if (b.stat === "atk") return b.value > 0 ? "⚔️↑" : "⚔️↓";
  if (b.stat === "def") return b.value > 0 ? "🛡️↑" : "🛡️↓";
  if (b.stat === "crit") return "🎯↑";
  if (b.stat === "dot") return "☠️";
  if (b.stat === "taunt") return "🛡️";
  return "";
}

/* 敌人 SVG 图标 */
function enemyIcon(icon, element) {
  const ecol = ELEMENTS[element].color;
  const map = {
    slime: `<svg viewBox="0 0 100 100"><ellipse cx="50" cy="68" rx="36" ry="26" fill="${ecol}" opacity="0.9"/><ellipse cx="50" cy="58" rx="30" ry="18" fill="${ecol}"/><circle cx="38" cy="55" r="4.5" fill="#10201a"/><circle cx="62" cy="55" r="4.5" fill="#10201a"/><path d="M42 64 q8 7 16 0" stroke="#10201a" stroke-width="2.5" fill="none"/></svg>`,
    goblin: `<svg viewBox="0 0 100 100"><circle cx="50" cy="52" r="30" fill="${ecol}"/><polygon points="28,34 10,18 24,40" fill="${ecol}"/><polygon points="72,34 90,18 76,40" fill="${ecol}"/><circle cx="40" cy="50" r="4" fill="#fff"/><circle cx="60" cy="50" r="4" fill="#fff"/><path d="M40 66 q10 8 20 0" stroke="#401010" stroke-width="2.5" fill="none"/><polygon points="40,52 46,60 34,60" fill="#401010"/><polygon points="60,52 66,60 54,60" fill="#401010"/></svg>`,
    wolf: `<svg viewBox="0 0 100 100"><polygon points="50,10 62,34 74,28 58,44 78,70 22,70 42,44 26,28 38,34" fill="${ecol}"/><circle cx="40" cy="58" r="4" fill="#fff"/><circle cx="60" cy="58" r="4" fill="#fff"/><polygon points="44,50 52,50 48,56" fill="#201818"/></svg>`,
    undine: `<svg viewBox="0 0 100 100"><path d="M50 12 C78 40 78 62 50 88 C22 62 22 40 50 12 Z" fill="${ecol}"/><circle cx="41" cy="58" r="4" fill="#0a2440"/><circle cx="59" cy="58" r="4" fill="#0a2440"/><path d="M43 68 q7 6 14 0" stroke="#0a2440" stroke-width="2.5" fill="none"/></svg>`,
    gargoyle: `<svg viewBox="0 0 100 100"><rect x="20" y="24" width="60" height="52" rx="10" fill="${ecol}"/><rect x="28" y="40" width="12" height="12" fill="#20242c"/><rect x="60" y="40" width="12" height="12" fill="#20242c"/><rect x="42" y="56" width="16" height="8" fill="#20242c"/><rect x="16" y="30" width="16" height="20" fill="${ecol}"/><rect x="68" y="30" width="16" height="20" fill="${ecol}"/></svg>`,
    shadow: `<svg viewBox="0 0 100 100"><path d="M50 10 C76 30 76 60 50 90 C24 60 24 30 50 10 Z" fill="${ecol}" opacity="0.85"/><circle cx="40" cy="50" r="5" fill="#d8c8ff"/><circle cx="60" cy="50" r="5" fill="#d8c8ff"/><path d="M42 66 q8 7 16 0" stroke="#d8c8ff" stroke-width="2.5" fill="none"/></svg>`,
    knight: `<svg viewBox="0 0 100 100"><path d="M30 20 h40 l6 30 h-52 Z" fill="${ecol}"/><rect x="34" y="46" width="32" height="6" fill="#4a3a10"/><circle cx="50" cy="30" r="4" fill="#fff" opacity="0.9"/><path d="M26 76 h48 l-6 8 h-36 Z" fill="${ecol}"/></svg>`,
    chaos: `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="36" fill="#1a1430"/><circle cx="50" cy="50" r="28" fill="${ecol}" opacity="0.4"/><polygon points="50,18 56,42 80,48 56,54 50,80 44,54 20,48 44,42" fill="${ecol}"/><circle cx="38" cy="44" r="4" fill="#ffd75f"/><circle cx="62" cy="44" r="4" fill="#ffd75f"/></svg>`,
  };
  return map[icon] || map.slime;
}

/* ---------------- 胜负结算 ---------------- */
function victory() {
  const st = battle.stage;
  const firstClear = !save.cleared.includes(st.id);
  const reward = st.reward;
  let got = [];
  if (firstClear) {
    save.cleared.push(st.id);
    save.resources.stones += reward.stones;
    save.resources.gold += reward.gold;
    save.resources.exp += reward.exp;
    save.resources.mat += reward.mat;
    got.push(`💎 星辉石 ×${reward.stones}（首通）`);
    got.push(`🪙 金币 ×${reward.gold}`);
    got.push(`📜 经验券 ×${reward.exp}`);
    got.push(`🔮 辉光结晶 ×${reward.mat}`);
  } else {
    const g = Math.max(1, Math.floor(reward.gold / 3));
    const e = Math.max(1, Math.floor(reward.exp / 3));
    save.resources.gold += g;
    save.resources.exp += e;
    got.push(`🪙 金币 ×${g}`);
    got.push(`📜 经验券 ×${e}`);
  }
  // 账号经验（无论首通与否）
  const beforeLevel = save.account.level;
  gainAccountXp(reward.accxp || 1);
  got.push(`✨ 账号经验 +${reward.accxp || 1}`);
  if (save.account.level > beforeLevel) got.push(`👑 账号升级 Lv.${save.account.level}！`);
  persist();
  $("battle-result-title").textContent = "战斗胜利";
  $("battle-result-title").className = "result-title win";
  $("battle-reward").innerHTML = got.map((g) => `<div>${g}</div>`).join("");
  $("battle-result").classList.add("show");
}

function defeat() {
  $("battle-result-title").textContent = "战斗失败";
  $("battle-result-title").className = "result-title lose";
  $("battle-reward").innerHTML = `<div style="color:var(--text-dim)">请提升等级、强化角色后再来挑战。</div>`;
  $("battle-result").classList.add("show");
}

function exitBattle() {
  $("battle-result").classList.remove("show");
  battle = null;
  showScreen("home");
  renderHome();
}

/* ---------------- 初始化 ---------------- */
function goHome() { showScreen("home"); renderHome(); }
function goStory(modeId) {
  currentModeId = (typeof modeId === "string" && modeId) || "main";
  showScreen("story");
  renderStory();
  // 渲染模式切换标签
  const tabs = $("mode-tabs");
  if (tabs) {
    tabs.innerHTML = MODES.map(m =>
      `<button class="mode-tab ${m.id === currentModeId ? "active" : ""}" onclick="goStory('${m.id}')">${m.icon} ${m.name}</button>`
    ).join("");
  }
}
function goGacha() { showScreen("gacha"); renderGacha(); }
function goParty() { showScreen("party"); renderParty(); }
function goUnits() { showScreen("units"); renderUnits(); }

function startGame() {
  showScreen("home");
  renderHome();
  if (!save.tutorialDone) {
    save.tutorialDone = true;
    persist();
    setTimeout(() => {
      toast("欢迎来到「辉迹编年史」！先到召唤页面领取初始角色吧 💎");
    }, 400);
  }
}

/* 标题界面初始化 */
function initTitle() {
  // 标题界面无需额外初始化（进入游戏按钮直接调用 startGame）
}

/* 全局暴露（供 HTML onclick 使用） */
window.selectCard = selectCard;
window.selectNP = selectNP;
window.useSkill = useSkill;
window.executeChain = executeChain;
window.exitBattle = exitBattle;
window.closeModal = closeModal;
window.levelUp = levelUp;
window.ascendUnit = ascendUnit;
window.closeGachaResult = closeGachaResult;
window.startGame = startGame;
window.goStory = goStory;
window.goHome = goHome;
window.goGacha = goGacha;
window.goParty = goParty;
window.goUnits = goUnits;
window.doGacha = doGacha;
window.resetSave = resetSave;
window.closeGachaResult = closeGachaResult;

/* 启动 */
document.addEventListener("DOMContentLoaded", () => {
  initTitle();
  renderResources();
});

/* 图片加载失败时兜底占位 */
(function () {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="600">'
    + '<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">'
    + '<stop offset="0" stop-color="#2a3558"/><stop offset="1" stop-color="#0b0f1e"/>'
    + '</linearGradient></defs><rect width="400" height="600" fill="url(#g)"/>'
    + '<text x="200" y="310" font-size="48" fill="#e8c878" text-anchor="middle">✦</text></svg>';
  const FALLBACK = "data:image/svg+xml;utf8," + encodeURIComponent(svg);
  document.addEventListener("error", (e) => {
    if (e.target && e.target.tagName === "IMG" && e.target.src !== FALLBACK) {
      e.target.src = FALLBACK;
    }
  }, true);
})();
