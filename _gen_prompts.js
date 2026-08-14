/* 复刻 roster.js 的确定性逻辑，为 472 个程序化角色生成 AI 立绘提示词与稀有度。
   输出 NDJSON（SR 块在前，R 块在后），每行: {"id","rarity","element","arch","prompt"} */
const fs = require('fs');
function hashStr(s){let h=2166136261>>>0;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function mulberry32(a){return function(){a|=0;a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};}
function shuffle(arr,seed){const r=mulberry32(seed);const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
const ELEMS=["fire","water","wind","earth","light","dark"];
const ARCHETYPES=[{title:"剑士"},{title:"术士"},{title:"弓手"},{title:"骑士"},{title:"刺客"},{title:"医者"},{title:"战姬"},{title:"守卫"},{title:"祭祀"},{title:"魔导"},{title:"游侠"},{title:"圣骑"}];

// 稀有度配额（与 roster.js buildRoster 一致：减去手写角色 15SSR/12SR/1R）
let ssrN=15,srN=85,rN=400;
ssrN-=15; srN-=12; rN-=1;
const plan=[];
for(let i=0;i<ssrN;i++)plan.push("SSR");
for(let i=0;i<srN;i++)plan.push("SR");
for(let i=0;i<rN;i++)plan.push("R");
const shuffledPlan=shuffle(plan,hashStr("rarity-plan"));

const EL={
 fire:{t:"blazing flame motifs with ember sparks",c:"crimson and orange",a:"glowing fire aura"},
 water:{t:"flowing water and ice crystal motifs",c:"azure and cyan",a:"rippling water aura"},
 wind:{t:"swirling green gusts and drifting petals",c:"emerald and teal",a:"gentle wind aura"},
 earth:{t:"stone and vine motifs with mossy armor",c:"olive and amber",a:"earthen aura"},
 light:{t:"radiant holy light with floating motes",c:"gold and white",a:"shimmering light aura"},
 dark:{t:"shadowy gothic accents and purple mist",c:"violet and indigo",a:"dark miasma aura"}
};
const ARCH={
 剑士:"a swordswoman in an armored battle skirt wielding a long sword",
 术士:"a sorceress in a flowing robe holding a staff",
 弓手:"an archer girl with a quiver and an elegant bow",
 骑士:"a knight girl in heavy plate armor with a shield",
 刺客:"a rogue assassin girl in sleek leather with dual daggers",
 医者:"a healer girl in a white medic coat with a cross emblem",
 战姬:"a war princess in ornate battle dress holding a glaive",
 守卫:"a guardian girl with a massive tower shield and heavy armor",
 祭祀:"a shrine priestess in ceremonial vestments with a holy symbol",
 魔导:"a wizard girl with a pointed hat and a spell tome",
 游侠:"a ranger girl in a hooded cloak with a short bow",
 圣骑:"a paladin girl in pristine white armor holding a banner"
};
const RAR={SSR:"majestic ornate golden trim, legendary hero aura, highly detailed",SR:"elegant refined outfit, heroic aura",R:"clean standard adventurer outfit"};

const entries=[];
for(let i=0;i<shuffledPlan.length;i++){
 const rng=mulberry32(hashStr("pro"+i));
 const arch=ARCHETYPES[Math.floor(rng()*ARCHETYPES.length)];
 const element=ELEMS[Math.floor(rng()*ELEMS.length)];
 const rarity=shuffledPlan[i];
 const id="p"+(1000+i);
 const e=EL[element];
 const prompt=`Anime character portrait, a beautiful anime girl, ${ARCH[arch.title]}, ${e.t}, ${e.c} color palette, ${e.a}, ${RAR[rarity]}, intricate detailed illustration, vibrant colors, clean cel-shaded lineart, fantasy game character art, full-body centered composition, plain soft background`;
 entries.push({id,rarity,element,arch:arch.title,prompt});
}
// SR 在前，R 在后，便于分批优先处理 SR
entries.sort((a,b)=> (a.rarity==="SR"?0:1)-(b.rarity==="SR"?0:1) || a.id.localeCompare(b.id));
const nd=entries.map(o=>JSON.stringify(o)).join("\n")+"\n";
fs.writeFileSync('_prompts.ndjson',nd);
const sr=entries.filter(e=>e.rarity==="SR").length;
const r=entries.filter(e=>e.rarity==="R").length;
console.log("total",entries.length,"SR",sr,"R",r);
