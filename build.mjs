// Static site generator for the portfolio — `node build.mjs`
// Writes index.html, work.html, about.html, contact.html, 404.html and work/<slug>.html.
// All content below comes from the original Figma Site (nail-rank-32305491.figma.site).
import { writeFileSync, mkdirSync } from 'node:fs';

/* ------------------------------------------------------------------ data */
const SITE = {
  name: 'Xu Zi Xuan',
  email: 'xu.zixuan08@gmail.com',
  cv: 'https://drive.google.com/uc?export=download&id=1OZpTxIWMif-5Wa0Ro3wGKbOirOYOWFdS',
  linkedin: 'https://www.linkedin.com/in/zixuandoesart/',
  instagram: 'https://www.instagram.com/xu.zixu4n/',
  telegram: 'https://t.me/xuzixu4n',
};

const CATS = {
  uiux:    { n: '01', name: 'UI/UX & Experience',        room: 'navy',   note: 'two of these are live — go play ↘', icon: 'spark' },
  product: { n: '02', name: 'Product & 3D',              room: 'maroon', note: 'objects, staged & measured', icon: 'ast' },
  graphic: { n: '03', name: 'Graphic Design & Branding', room: 'candy',   note: 'pinned up, slightly crooked', icon: 'burst' },
  photo:   { n: '04', name: 'Photography',               room: 'ink',    note: 'one bottle, many moods', icon: 'scallop' },
};

const P = [
  { slug: 'nudge-nudge', cat: 'uiux', title: 'Nudge Nudge', disc: 'UI/UX Design', year: 2026,
    sum: 'A plushie-buddy app: a tiny nudge for your big feelings.',
    desc: 'For our Ordinary Things brief, my team took something ordinary, a teddy bear, and turned it into Nudge Nudge, a companion app for teens.',
    role: 'UI/UX designer (team project)', tools: 'Figma',
    live: 'https://xuzixuanscw.github.io/nudge-nudge/', img: 'nudge-desk.webp', mobile: 'nudge-mobile.webp',
    feat: ['Daily word-cloud journal', 'A Listening Ear to talk to', 'Dress up your plushie & build a Happy Place'], featLabel: 'Inside the app',
    alt: 'The live Nudge Nudge site: a purple plushie bear beside an interactive phone prototype',
    crops: [['14% 28%', 2.3], ['52% 40%', 1.7], ['18% 62%', 2.4]] },
  { slug: 'hello-kitty-x-puma', cat: 'uiux', title: 'Hello Kitty x PUMA Kids Landing Page', disc: 'UI/UX Design', year: 2025,
    sum: "A playful landing page for a Hello Kitty x PUMA kids' shoe collab.",
    live: 'https://xuzixuanscw.github.io/Hello-kitty-landing-page/', img: 'hk-desk.webp', mobile: 'hk-mobile.webp',
    feat: ['Kick it with Kitty', 'Why little feet love them', 'Pick your pair'], featLabel: 'On the page',
    alt: 'The live “Kick it with Kitty” landing page with three Hello Kitty x PUMA kids’ sneakers on a pastel gradient',
    crops: [['12% 34%', 2.1], ['74% 48%', 1.7], ['46% 80%', 2.4]] },
  { slug: 'mencari-memories', cat: 'uiux', title: 'Mencari Memories', disc: 'UI/UX Design', tag2: 'Experience Design', year: 2026,
    sum: "An illustrated explorer's passport that turns Singapore's bus interchanges into places to discover.",
    img: 'mencari-memories.webp', alt: 'Mencari Memories website: “Welcome, Explorer!” beside an illustrated map of bus interchanges',
    crops: [['18% 42%', 2.1], ['80% 52%', 1.9], ['72% 4%', 3]] },
  { slug: 'hello-kitty-phone-stand', cat: 'product', title: 'Hello Kitty Phone Stand', disc: 'Product Design', year: 2026,
    sum: 'A foldable phone stand with a Hello Kitty cut-out, staged in a dreamy pink scene.',
    img: 'hello-kitty-phone-stand.webp', alt: 'A pink foldable phone stand with a Hello Kitty cut-out, resting on a rock in a dreamy pink desert scene',
    crops: [['46% 34%', 2.4], ['46% 66%', 1.9], ['86% 30%', 1.6]] },
  { slug: 'pour-over-kettle', cat: 'product', title: 'Pour-Over Kettle', disc: 'Product Design', year: 2026,
    sum: 'A 3D model of a gooseneck pour-over kettle.',
    img: 'pour-over-kettle.webp', alt: 'A red gooseneck pour-over kettle 3D model with a teal handle on a blue base, shown in a modelling viewport',
    crops: [['28% 30%', 2.4], ['78% 34%', 2.4], ['50% 86%', 2]] },
  { slug: 'zx-personal-logo', cat: 'graphic', title: 'ZX Personal Logo', disc: 'Branding', year: 2025,
    sum: 'My own logo: my initials, drawn bold, messy and fast.',
    img: 'zx-logo.webp', alt: 'The ZX logo: bold pink hand-drawn initials with a black outline, an orbit swoosh and a star',
    crops: [['48% 50%', 2.4], ['74% 28%', 3.2], ['30% 66%', 2.8]] },
  { slug: 'crab-roe-soup-dumpling', cat: 'graphic', title: 'Crab Roe Soup Dumpling Infographic', disc: 'Graphic Design', year: 2025,
    sum: 'An illustrated infographic on the crab roe soup dumpling.',
    img: 'crab-roe-dumpling.webp', alt: '“Making of the Dumpling” infographic: a crab roe soup dumpling on a spoon with illustrated steps',
    crops: [['16% 22%', 2.4], ['30% 64%', 1.8], ['78% 42%', 2.2]] },
  { slug: 'leonardo-da-vinci-500-years', cat: 'graphic', title: 'Leonardo da Vinci: 500 Years', disc: 'Graphic Design', year: 2025,
    sum: 'An event ticket for a Leonardo da Vinci anniversary screening.',
    img: 'leonardo-da-vinci.webp', tall: true, alt: 'Yellow and violet poster-ticket: “Leonardo da Vinci: 500 Years (1519–2019)” over a duotone Virgin of the Rocks, Ball Room, Row 08, Seat 25, $18, Tue 29 Oct, with programme times and a QR code',
    crops: [['30% 8%', 2.4], ['50% 56%', 2.2], ['8% 46%', 3]] },
  { slug: 'app-icon-revamps', cat: 'graphic', title: 'App Icon Revamps', disc: 'Branding', year: 2026,
    sum: '',
    img: 'app-icon-revamps.webp', alt: 'Four app icons arranged in a grid, including two takes on the Instagram icon',
    crops: [['38% 28%', 2], ['62% 28%', 2], ['50% 72%', 1.7]] },
  { slug: 'perfume-studio-shoot', cat: 'photo', title: 'Perfume Studio Shoot', disc: 'Photography', year: 2026,
    sum: 'One perfume bottle, many moods: still life, portraits and silhouettes.',
    img: 'perfume-studio-shoot.webp', alt: 'Studio portrait: a woman seen from behind holds a perfume bottle to her shoulder against a warm pink backdrop',
    crops: [['64% 46%', 2.3], ['54% 24%', 2.2], ['40% 78%', 1.9]] },
];
P.forEach((p, i) => { p.i = i; p.no = String(i + 1).padStart(2, '0'); });
const byCat = c => P.filter(p => p.cat === c);
// scattered cards on the Work hero: [left %, top %, width (vw), rotation, parallax depth]
const SCATTER = [[3, 13, 11, -8, .03], [19, 4, 9, 6, .05], [35, 3, 8, -4, .02], [63, 4, 9, 5, .04], [81, 12, 12, -6, .06], [1, 47, 10, 6, .05], [87, 45, 11, -5, .04], [6, 77, 12, -5, .03], [41, 82, 9, 4, .06], [74, 77, 12, 7, .04]];

const FACTS = [
  'I do breaking.<br><span style="font-size:.8em">(the dance, not breaking things)</span>',
  'I DJ — and sometimes teach the juniors how to.',
  'A leg injury moved me from track &amp; field to dragon boat.',
];

/* -------------------------------------------------------------- helpers */
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ico = (id, cls = 'ico') => `<svg class="${cls}" aria-hidden="true" focusable="false"><use href="#i-${id}"/></svg>`;
const shape = (id, cls, extra = '') => `<span class="shape ${cls}" aria-hidden="true" ${extra}>${ico(id)}</span>`;
const smiley = (cls = '', extra = '') => `<span class="smiley ${cls}" ${extra} role="img" aria-label="smiley sticker"><span class="eyes"><i class="eye"></i><i class="eye"></i></span><span class="mouth"></span></span>`;
const arr = '<span class="arr" aria-hidden="true">→</span>';
const ext = { target: '_blank', rel: 'noopener' };
const extAttr = 'target="_blank" rel="noopener"';

function burstPath(points = 16, outer = 50, inner = 38) {
  const pts = [];
  for (let k = 0; k < points * 2; k++) {
    const r = k % 2 ? inner : outer, a = (Math.PI * k) / points - Math.PI / 2;
    pts.push(`${(50 + r * Math.cos(a)).toFixed(2)},${(50 + r * Math.sin(a)).toFixed(2)}`);
  }
  return pts.join(' ');
}
function scallop(n = 10) {
  let s = '<circle cx="50" cy="50" r="33"/>';
  for (let k = 0; k < n; k++) { const a = (2 * Math.PI * k) / n; s += `<circle cx="${(50 + 33 * Math.cos(a)).toFixed(2)}" cy="${(50 + 33 * Math.sin(a)).toFixed(2)}" r="16"/>`; }
  return s;
}

const SPRITE = `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
<symbol id="i-ast" viewBox="0 0 100 100"><g stroke="currentColor" stroke-width="15" stroke-linecap="round"><line x1="50" y1="9" x2="50" y2="91"/><line x1="14.5" y1="29.5" x2="85.5" y2="70.5"/><line x1="14.5" y1="70.5" x2="85.5" y2="29.5"/></g></symbol>
<symbol id="i-burst" viewBox="0 0 100 100"><polygon fill="currentColor" points="${burstPath()}"/></symbol>
<symbol id="i-burst24" viewBox="0 0 100 100"><polygon fill="currentColor" points="${burstPath(24, 50, 42)}"/></symbol>
<symbol id="i-scallop" viewBox="0 0 100 100"><g fill="currentColor">${scallop()}</g></symbol>
<symbol id="i-spark" viewBox="0 0 100 100"><path fill="currentColor" d="M50 0C54 34 66 46 100 50 66 54 54 66 50 100 46 66 34 54 0 50 34 46 46 34 50 0Z"/></symbol>
<symbol id="i-squig" viewBox="0 0 140 60"><path d="M8 40C20 8 34 8 42 30s22 22 30 0 22-22 30 0 22 22 30-6" fill="none" stroke="currentColor" stroke-width="12" stroke-linecap="round"/></symbol>
<symbol id="i-arrow-curve" viewBox="0 0 60 40"><path d="M4 6c14 22 30 28 48 26m0 0-8-8m8 8-9 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></symbol>
</defs></svg>`;

const navItems = [['index.html', 'Home', 'home'], ['work.html', 'Work', 'work'], ['about.html', 'About', 'about'], ['contact.html', 'Contact', 'contact']];

function layout({ title, desc, page, base = '', room = 'paper', body, image = 'assets/img/portrait.webp', headExtra = '' }) {
  const cur = k => (k === page ? ' aria-current="page"' : '');
  return `<!doctype html>
<html lang="en" class="no-js">
<head>
<meta charset="utf-8">
${headExtra}<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#000252">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${base}${image}">
<link rel="icon" href="${base}assets/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Azeret+Mono:wght@400;500&family=Caveat:wght@600&family=DM+Serif+Display:ital@0;1&family=Familjen+Grotesk:wght@400;500;600;700&display=swap">
<link rel="stylesheet" href="${base}assets/css/site.css">
<script>try{if(sessionStorage.getItem('zx-nav')==='1'){document.documentElement.classList.add('arriving');setTimeout(function(){document.documentElement.classList.remove('arriving')},2500)}}catch(e){}</script>
<script src="${base}assets/js/site.js" defer></script>
</head>
<body data-room="${room}" data-page="${page}">
${SPRITE}
<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
  <a class="logo" href="${base}index.html" aria-label="Zixuan — home">${ico('ast', 'ast')}<span>zixuan</span></a>
  <nav class="nav" aria-label="Main">
    ${navItems.map(([h, l, k], i) => `<a href="${base}${h}"${cur(k)}>${l}</a>`).join('\n    ')}
  </nav>
  <button class="sound-btn" type="button" aria-pressed="true" aria-label="Sound effects"><span class="bars-eq" aria-hidden="true"><i></i><i></i><i></i></span><span class="lbl">Sound</span></button>
  <button class="menu-btn" aria-expanded="false" aria-controls="menu"><span class="bars" aria-hidden="true"></span>Menu</button>
</header>
<div class="menu" id="menu" aria-hidden="true" role="dialog" aria-label="Menu">
  <button class="menu-close">Close ×</button>
  <ol>
    ${navItems.map(([h, l, k], i) => `<li><a href="${base}${h}"${cur(k)}><span class="mono">0${i + 1}</span>${l}</a></li>`).join('\n    ')}
  </ol>
  <div class="menu-foot"><a href="mailto:${SITE.email}">${SITE.email}</a><a href="${SITE.linkedin}" ${extAttr}>LinkedIn</a><a href="${SITE.instagram}" ${extAttr}>Instagram</a><a href="${SITE.telegram}" ${extAttr}>Telegram</a></div>
</div>
<main id="main">
${body}
</main>
${footer(base, page)}
<div class="cursor" aria-hidden="true"><span class="dot"></span><span class="ring"><span></span></span></div>
<div class="curtain" aria-hidden="true"><i></i><i></i><i>${ico('ast')}</i></div>
<div class="toast" role="status" aria-live="polite"></div>
<div class="grain" aria-hidden="true"></div>
</body>
</html>
`;
}

function footer(base, page) {
  const cur = k => (k === page ? ' aria-current="page"' : '');
  return `<footer class="site-footer">
  ${shape('burst24', 'burst spin')}
  <div class="wrap">
    <div class="top">
      <div>
        <h2 class="display thanks">Thanks for scrolling<span class="spark">${ico('spark')}</span></h2>
        <p>Currently looking for design internships. Say hi — I reply fast.</p>
      </div>
      <div class="f-cols">
        <div><h3>Navigate</h3><ul>${navItems.map(([h, l, k]) => `<li><a href="${base}${h}"${cur(k)}>${l}</a></li>`).join('')}</ul></div>
        <div><h3>Elsewhere</h3><ul><li><a href="${SITE.linkedin}" ${extAttr}>LinkedIn ↗</a></li><li><a href="${SITE.instagram}" ${extAttr}>Instagram ↗</a></li><li><a href="${SITE.telegram}" ${extAttr}>Telegram ↗</a></li></ul></div>
        <div><h3>Say hi</h3><ul><li><a href="mailto:${SITE.email}">${SITE.email}</a></li><li><a href="${SITE.cv}" ${extAttr}>Download CV ↓</a></li></ul></div>
      </div>
    </div>
    <div class="f-meta">
      <span>© ${new Date().getFullYear()} Xu Zi Xuan</span>
      <span>Singapore · <span data-sgtime>--:--</span> SGT</span>
      <button type="button" data-top>Back to top ↑</button>
    </div>
  </div>
  <p class="bigname" aria-label="Zixuan">${[...'ZIXUAN'].map(c => `<span aria-hidden="true">${c}</span>`).join('')}</p>
</footer>`;
}

const marqueeItems = ['Product design', 'UI/UX', 'Experience', 'Branding', '3D', 'Experiments'];
function marquee(cls = '', items = marqueeItems) {
  const row = items.map(t => `<span class="item">${t}${ico('ast', 'ast')}</span>`).join('');
  return `<div class="marquee ${cls}" aria-hidden="true"><div class="track">${row}${row}${row}${row}</div></div>`;
}
const marqueeX = () => `<div class="marquee-x" role="presentation">${marquee('m1')}${marquee('m2 rev', ['Product design', 'UI/UX', 'Experience', 'Branding', '3D', 'Experiments'].reverse())}</div>`;

const img = (src, alt, base, attrs = '') => `<img src="${base}assets/img/${src}" alt="${esc(alt)}" loading="lazy" decoding="async" ${attrs}>`;
const projUrl = (p, base) => `${base}work/${p.slug}.html`;

/* ------------------------------------------------------------------ HOME */
function home() {
  const base = '';
  const feat = ['leonardo-da-vinci-500-years', 'hello-kitty-phone-stand', 'nudge-nudge', 'perfume-studio-shoot'].map(s => P.find(p => p.slug === s));
  const ratios = ['9/16', '1/1', '16/10', '1/1'];
  const curious = [
    ['A', 'Product Design', 'hello-kitty-phone-stand'],
    ['B', 'UI/UX Design', 'nudge-nudge'],
    ['C', 'Experience Design', 'mencari-memories'],
    ['D', 'Graphic & Branding', 'leonardo-da-vinci-500-years'],
    ['E', '3D & Visualisation', 'pour-over-kettle'],
    ['F', 'Experiments', 'zx-personal-logo'],
  ];
  const body = `
<section class="hero-home" aria-labelledby="hi">
  ${shape('burst', 'burst spin', 'data-speed="-.08"')}
  ${shape('scallop', 'scallop bob')}
  ${shape('ast', 'ast1 spin-rev')}
  ${shape('spark', 'spark bob')}
  <div class="name-wrap">
    <h1 class="name" id="hi"><span class="row r1" data-split>Xu Zi</span><span class="row r2" data-split="250">Xuan</span></h1>
  </div>
  <figure class="polaroid" data-reveal="pop" style="--d:300ms">
    <span class="tape tc"></span>
    <img src="assets/img/portrait.webp" alt="Portrait of Xu Zi Xuan" fetchpriority="high">
    <figcaption>hi, it’s me ✿</figcaption>
  </figure>
  <div class="stickies">
    <div class="sticky s-fact" data-drag role="button" tabindex="0" aria-label="Fun fact — press to see another" data-facts='${JSON.stringify(FACTS).replace(/'/g, '&#39;')}'>
      <span class="fact">psst — tap me<br>for a fun fact ↻</span><small>TAP</small>
    </div>
    <a class="sticky pinkpaper s-work" href="work.html" data-drag data-cursor="Work">see my work</a>
    <a class="sticky s-about" href="about.html" data-drag data-cursor="About">about me</a>
    <a class="sticky goldpaper s-contact" href="contact.html" data-drag data-cursor="Say hi">contact</a>
  </div>
  <div class="meta">
    <span class="mono">Media, Arts &amp; Design · Singapore Polytechnic</span>
  </div>
</section>

${marqueeX()}

<section class="sec lately" aria-labelledby="lately">
  <div class="wrap">
    <div class="sec-head">
      <div>
        <span class="mono kicker">Selected work</span>
        <h2 class="display h-l" id="lately" data-split>Things I’ve made <em class="it">(lately).</em></h2>
      </div>
      <a class="btn ghost" href="work.html" data-magnetic>All projects ${arr}</a>
    </div>
    <div class="collage">
      ${feat.map((p, k) => `<a class="tile" href="${projUrl(p, base)}" data-reveal style="--d:${k * 80}ms" data-cursor="View">
        <div class="frame" style="aspect-ratio:${ratios[k]}">
          ${img(p.img, p.alt, base)}
          <span class="peek">${p.live ? 'Try it live' : 'Take a look'} ${arr}</span>
        </div>
        <div class="info"><span class="chip">${p.disc}</span><span class="yr">${p.year}</span></div>
        <h3 class="title"><span>${p.title}</span></h3>
        <p class="sum">${p.sum}</p>
      </a>`).join('\n      ')}
    </div>
  </div>
  ${smiley('', 'style="--s:clamp(70px,7vw,100px);left:36%;top:30%"')}
</section>

<section class="sec curious" data-room="pink" style="background:var(--bg);color:var(--fg)" aria-labelledby="curious">
  ${shape('spark', 'spin', 'style="width:clamp(60px,7vw,110px);right:8%;top:10%;color:var(--paper)"')}
  <div class="wrap">
    <div class="sec-head">
      <div>
        <span class="mono kicker">Disciplines</span>
        <h2 class="display h-l" id="curious" data-split>Six ways of being <em class="it">curious.</em></h2>
      </div>
    </div>
    <ul class="curious-list">
      ${curious.map(([l, n, s]) => { const p = P.find(x => x.slug === s); return `<li><a href="${projUrl(p, base)}" data-preview="assets/img/${p.img}" aria-label="${n} — see ${esc(p.title)}"><span class="nm">${n}</span><span class="go">See ${esc(p.title)} →</span></a></li>`; }).join('\n      ')}
    </ul>
  </div>
</section>
<div class="float-preview" aria-hidden="true"></div>

<section class="sec" data-room="blush" style="background:var(--bg);color:var(--fg)" aria-labelledby="hello">
  <div class="wrap intro">
    <div class="pic" data-reveal="left">
      <span class="tape tl"></span>
      <img src="assets/img/zixuan-casual.webp" alt="Zixuan sitting on a garden ledge at night" loading="lazy">
      ${smiley()}
      ${shape('ast', 'spin')}
    </div>
    <div>
      <span class="mono kicker">Hello</span>
      <h2 class="display h-m" id="hello" data-split>Hi, I’m Zixuan — still learning, <em class="it pink">always making.</em></h2>
      <p class="lede" data-reveal>I’m a Media, Arts &amp; Design student at Singapore Polytechnic, specialising in Experience &amp; Product Design. I’m energetic, spontaneous and a little obsessed with details — and I’m looking for an internship where I can learn fast and bring ideas from day one.</p>
      <div class="btns" data-reveal style="--d:120ms">
        <a class="btn" href="about.html" data-magnetic>More about me ${arr}</a>
        <a class="btn ghost" href="${SITE.cv}" ${extAttr} data-magnetic>Download CV ↓</a>
      </div>
    </div>
  </div>
</section>

${ctaBlock(base)}
`;
  return layout({ title: 'Xu Zi Xuan — Experience & Product Design', desc: 'Portfolio of Xu Zi Xuan, a Media, Arts & Design student at Singapore Polytechnic specialising in Experience & Product Design.', page: 'home', body });
}

function ctaBlock(base) {
  return `<section class="sec cta" data-room="navy" style="background:var(--bg);color:var(--fg)" aria-labelledby="cta">
  ${shape('squig', 'squig bob')}
  ${shape('burst', 'burst spin')}
  <a class="badge-rot" href="${base}contact.html" aria-label="Let's talk — go to contact">
    <svg class="ring" viewBox="0 0 100 100" aria-hidden="true"><defs><path id="circ" d="M50 50m-38 0a38 38 0 1 1 76 0a38 38 0 1 1-76 0"/></defs><text><textPath href="#circ">let’s talk ✱ let’s talk ✱ let’s talk ✱</textPath></text></svg>
    <span class="core" aria-hidden="true">↘</span>
  </a>
  <div class="wrap">
    <span class="mono kicker">Contact</span>
    <h2 class="display h-l" id="cta" data-split>Have something interesting in mind? <em class="it">Let’s make it real.</em></h2>
    <a class="mail" href="mailto:${SITE.email}" data-cursor="Email"><span>${SITE.email}</span></a>
    <button class="btn pinkbtn copy-btn" type="button" data-copy="${SITE.email}">Copy</button>
  </div>
</section>`;
}

/* ------------------------------------------------------------------ WORK */
function frameFor(p, base, opts = {}) {
  const c = CATS[p.cat];
  if (p.cat === 'uiux') {
    const host = p.live ? p.live.replace('https://', '') : `${p.slug}.design`;
    const browser = `<div class="browser"><div class="bar"><i></i><i></i><i></i><span class="url">${esc(p.live ? host : p.title)}</span></div><div class="view">${img(p.img, p.alt, base)}</div></div>`;
    return browser;
  }
  if (p.cat === 'product') {
    return `<div class="specimen"><div class="img">${img(p.img, p.alt, base)}</div><span class="dim h">${esc(p.disc)} · ${p.year}</span></div>`;
  }
  if (p.cat === 'graphic') {
    return `<div class="poster${p.tall ? ' tall' : ''}"><span class="pin" aria-hidden="true"></span>${img(p.img, p.alt, base)}</div>`;
  }
  return `<div class="film"><div class="img">${img(p.img, p.alt, base)}</div></div>`;
}

function exhibitCaption(p, base) {
  return `<div class="cap"><span class="chip">${p.disc}</span>${p.tag2 ? `<span class="chip">${p.tag2}</span>` : ''}<span class="mono">${p.year}</span>${p.live ? '<span class="chip live">Live site</span>' : ''}</div>
      <h3 class="t"><span>${p.title}</span></h3>
      ${p.sum ? `<p class="s">${p.sum}</p>` : `<p class="s">${p.disc}</p>`}`;
}

function work() {
  const base = '';
  const ux = byCat('uiux'), pd = byCat('product'), gd = byCat('graphic'), ph = byCat('photo');
  const liveSticker = `<span class="live-sticker" aria-hidden="true">${ico('burst')}<span>try it<br>live!</span></span>`;
  const room = (key, inner) => {
    const c = CATS[key], list = byCat(key);
    return `<section class="room" id="${key}" data-theme-room="${c.room}" aria-labelledby="h-${key}">
  ${key === 'product' ? '<div class="blueprint" aria-hidden="true"></div>' : ''}
  <div class="wrap">
    <header class="room-head">
      <span class="room-ico spin" aria-hidden="true">${ico(c.icon)}</span>
      <div>
        <h2 class="display h-l" id="h-${key}" data-split>${c.name}</h2>
        <span class="note hand">${c.note}</span>
      </div>
      <span class="mono count">${list.length} project${list.length > 1 ? 's' : ''}</span>
    </header>
    ${inner}
  </div>
</section>`;
  };

  const uxHtml = `<div class="ux-grid">
      <a class="exhibit ux-a" href="${projUrl(ux[0], base)}" data-cursor="Open" data-reveal>
        <div class="media">${liveSticker}${frameFor(ux[0], base)}<div class="phone">${img(ux[0].mobile, ux[0].title + ' on a phone', base)}</div>
          <span class="hover-info">${ux[0].desc}</span></div>
        <div class="txt">${exhibitCaption(ux[0], base)}</div>
      </a>
      <a class="exhibit ux-b" href="${projUrl(ux[1], base)}" data-cursor="Open" data-reveal>
        <div class="media">${liveSticker}${frameFor(ux[1], base)}<div class="phone">${img(ux[1].mobile, ux[1].title + ' on a phone', base)}</div>
          <span class="hover-info">Kick it with Kitty — a landing page you can actually click through.</span></div>
        <div class="txt">${exhibitCaption(ux[1], base)}</div>
      </a>
      <a class="exhibit ux-c" href="${projUrl(ux[2], base)}" data-cursor="Open" data-reveal>
        <div class="media">${frameFor(ux[2], base)}<span class="stamp" aria-hidden="true"><span>Explorer’s<b>passport</b>SG · ${ux[2].year}</span></span></div>
        ${exhibitCaption(ux[2], base)}
      </a>
    </div>`;
  const pdHtml = `<div class="pd-grid">${pd.map((p, k) => `
      <a class="exhibit" href="${projUrl(p, base)}" data-cursor="Inspect" data-reveal style="--d:${k * 120}ms">
        <div class="media">${frameFor(p, base)}</div>
        ${exhibitCaption(p, base)}
      </a>`).join('')}
    </div>`;
  const gdHtml = `<div class="gd-grid">${[gd.find(p => p.slug.startsWith('leonardo')), gd.find(p => p.slug.startsWith('zx')), gd.find(p => p.slug.startsWith('crab')), gd.find(p => p.slug.startsWith('app'))].map((p, k) => `
      <a class="exhibit${p.tall ? ' tall' : ''}" href="${projUrl(p, base)}" data-cursor="View" data-reveal style="--d:${k * 90}ms">
        <div class="media">${frameFor(p, base)}</div>
        ${exhibitCaption(p, base)}
      </a>`).join('')}
    </div>`;
  const phHtml = `<div class="ph-grid">
      <a class="exhibit" href="${projUrl(ph[0], base)}" data-cursor="View" data-reveal>
        <div class="media">${frameFor(ph[0], base)}</div>
        <div class="txt">${exhibitCaption(ph[0], base)}</div>
      </a>
    </div>`;

  const indexRows = P.map(p => `<tr data-preview="assets/img/${p.img}"><td><a href="${projUrl(p, base)}" class="ti">${p.title}</a></td><td class="hide-s"><a href="${projUrl(p, base)}" tabindex="-1" aria-hidden="true" class="mono">${p.disc}</a></td><td class="hide-s"><a href="${projUrl(p, base)}" tabindex="-1" aria-hidden="true" class="mono">${CATS[p.cat].name}</a></td><td><a href="${projUrl(p, base)}" tabindex="-1" aria-hidden="true" class="mono">${p.year}</a></td></tr>`).join('\n          ');

  const body = `
<section class="work-hero" aria-labelledby="work-title">
  <div class="scatter">
    ${P.map((p, k) => { const [x, y, w, r, dp] = SCATTER[k]; return `<a class="scard${p.tall ? ' tall' : ''}" href="${projUrl(p, base)}" style="--x:${x}%;--y:${y}%;--w:${w};--r:${r}deg;--i:${k}" data-depth="${dp}" data-cursor="View" aria-label="${esc(p.title)}"><span class="scard-in">${img(p.img, '', base)}</span><span class="scard-t" aria-hidden="true">${p.title}</span></a>`; }).join('\n    ')}
  </div>
  <div class="work-hero-c">
    <span class="hand pink wh-note" data-reveal>an exhibition in four rooms ✿</span>
    <h1 class="display work-word" id="work-title" aria-label="Work">${[...'WORK'].map((c, i) => `<span class="letter" style="--i:${i}" aria-hidden="true">${c}</span>`).join('')}</h1>
    <p class="lede" data-reveal>Selected projects across product, interface, experience and brand. Click any one to take a closer look — two of them you can actually play with.</p>
    <nav class="room-pills" aria-label="Rooms" data-reveal style="--d:120ms">${Object.entries(CATS).map(([k, c]) => `<a class="rp rp-${c.room}" href="#${k}">${ico(c.icon)}${c.name}</a>`).join('')}</nav>
  </div>
</section>

<nav class="room-nav" aria-label="Rooms and view">
  ${Object.entries(CATS).map(([k, c]) => `<a href="#${k}">${c.name.split(' ')[0].replace('Photography', 'Photo')}</a>`).join('')}
  <span class="sep" aria-hidden="true"></span>
  <button type="button" data-view="exhibition" aria-pressed="true">Exhibit</button>
  <button type="button" data-view="index" aria-pressed="false">Index</button>
</nav>

<div id="rooms">
  <div class="exhibition-view">
    ${room('uiux', uxHtml)}
    ${room('product', pdHtml)}
    ${room('graphic', gdHtml)}
    ${room('photo', phHtml)}
  </div>
  <section class="index-view sec" aria-labelledby="idx-title">
    <div class="wrap">
      <h2 class="display h-m" id="idx-title" style="margin-bottom:40px">The full index <span class="hand pink" style="font-size:.6em">(no frills)</span></h2>
      <table class="idx">
        <thead><tr><th scope="col">Project</th><th scope="col" class="hide-s">Discipline</th><th scope="col" class="hide-s">Room</th><th scope="col">Year</th></tr></thead>
        <tbody>
          ${indexRows}
        </tbody>
      </table>
    </div>
  </section>
</div>
<div class="float-preview" aria-hidden="true"></div>
`;
  return layout({ title: 'Work — Xu Zi Xuan', desc: 'Selected projects across product, interface, experience and brand — UI/UX & Experience, Product & 3D, Graphic Design & Branding, and Photography.', page: 'work', body });
}

/* --------------------------------------------------------------- PROJECT */
function project(p) {
  const base = '../';
  const c = CATS[p.cat];
  const next = P[(p.i + 1) % P.length], prev = P[(p.i - 1 + P.length) % P.length];
  const long = p.title.length > 22;
  const metaRows = [
    ['Discipline', p.tag2 ? `${p.disc}, ${p.tag2}` : p.disc],
    ['Year', p.year],
    ['Room', `<a href="${base}work.html#${p.cat}">${c.name}</a>`],
    p.role ? ['Role', p.role] : null,
    p.tools ? ['Tools', p.tools] : null,
  ].filter(Boolean);
  const vis = p.live
    ? `<div class="ph-live"><span class="live-sticker" aria-hidden="true">${ico('burst')}<span>it’s<br>live!</span></span><div class="phone">${img(p.mobile, p.alt, base, 'fetchpriority="high" loading="eager"')}</div></div>`
    : frameFor(p, base);
  const tick = [p.title, p.disc, String(p.year), c.name];

  const body = `
<section class="p-hero" aria-labelledby="ptitle">
  <div class="wrap p-hero-grid">
    <div class="p-hero-txt">
      <nav class="crumbs mono" aria-label="Breadcrumb"><a href="${base}work.html">Work</a><span aria-hidden="true">/</span><a href="${base}work.html#${p.cat}">${c.name}</a></nav>
      <h1 class="display p-title${long ? ' long' : ''}" id="ptitle" data-split>${p.title}</h1>
      ${p.sum ? `<p class="lede" data-reveal>${p.sum}</p>` : ''}
      <dl class="p-meta" data-reveal>${metaRows.map(([k, v]) => `<div><dt class="mono">${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
      ${p.live ? `<a class="btn pinkbtn big" href="${p.live}" ${extAttr} data-magnetic style="margin-top:30px">Try it out yourself ↗</a>` : ''}
    </div>
    <div class="p-hero-vis p-${p.cat}" data-reveal="pop">
      ${shape(c.icon, 'pv-shape spin')}
      ${vis}
    </div>
  </div>
</section>
${marquee('p-tick', tick)}
${p.live ? `<section class="p-visual wrap" aria-label="Live site">
  <div class="live" data-reveal>
    <h2 class="display h-m" style="margin:0 0 30px">Go on, <em class="it accent">click around.</em></h2>
    <div class="browser"><div class="bar"><i></i><i></i><i></i><span class="url">${esc(p.live.replace('https://', ''))}</span></div>
      <div class="view"><iframe src="${p.live}" title="${esc(p.title)} — live site" loading="lazy"></iframe></div></div>
    <div class="live-cta">
      <a class="btn pinkbtn big" href="${p.live}" ${extAttr} data-magnetic>Try it out yourself ↗</a>
      <span class="hand">← it’s the real thing, not a picture</span>
    </div>
  </div>
</section>` : ''}
${p.gallery && p.gallery.length ? `<section class="p-gallery wrap" aria-label="More from the shoot">
  ${p.gallery.map(([f, a], k) => `<figure class="pg pg-${k % 5}" data-reveal="pop"><img src="${base}assets/img/${f}" alt="${esc(a)}" loading="lazy"></figure>`).join('\n  ')}
</section>` : ''}
${p.desc || p.feat ? `<div class="p-body wrap">
    <div><span class="mono kicker">About the project</span></div>
    <div>
      ${p.desc ? `<p class="big-text" data-reveal>${esc(p.desc)}</p>` : ''}
      ${p.feat ? `<span class="mono kicker" style="margin-top:${p.desc ? 44 : 0}px;display:flex">${p.featLabel}</span><ul class="feat">${p.feat.map(f => `<li data-reveal>${ico('spark')}${esc(f)}</li>`).join('')}</ul>` : ''}
    </div>
  </div>` : ''}
<div class="wrap">
  <a class="next-proj" href="${projUrl(next, base)}" data-cursor="Next">
    <span class="mono">Next project</span><br>
    <span class="t">${next.title} →</span>
    <span class="thumb">${img(next.img, '', base)}</span>
  </a>
  <nav class="p-prevnext mono" aria-label="More projects"><a href="${projUrl(prev, base)}">← ${prev.title}</a><a href="${base}work.html">All work</a></nav>
</div>
`;
  return layout({ title: `${p.title} — Xu Zi Xuan`, desc: p.sum || `${p.title} — ${p.disc}, ${p.year}.`, page: 'work', base, room: c.room, body, image: `assets/img/${p.img}` });
}

/* ----------------------------------------------------------------- ABOUT */
function about() {
  const base = '';
  const keep = ['Experience design', 'Product design', 'UI/UX & digital experiences', 'Visual communication', 'Graphic design', 'Branding & creative direction', '3D modelling & product visualisation', 'Concept development', 'Experimentation', 'Human-centred problem-solving', 'Traditional art'];
  const skills = ['Drawing & illustration', 'Visual direction & marketing collateral', 'User research & synthesis', 'Wireframing & UI design', 'CAD modelling & rendering', 'Presentation & public speaking', 'Team & people coordination'];
  const tools = [['figma', 'Figma'], ['photoshop', 'Photoshop'], ['illustrator', 'Illustrator'], ['after-effects', 'After Effects'], ['lightroom', 'Lightroom'], ['procreate', 'Procreate'], ['blender', 'Blender']];
  const work = [
    ['Sep 2024 — Apr 2025', 'Assistant art teacher', 'Art Reminent · Part-time', 'Supported art classes for young students in drawing, painting and crafts — building their technique and confidence.'],
    ['Dec 2024 — Mar 2025', 'Tearista', 'CHICHA San Chen · Part-time', 'Prepared drinks and served customers as part of a fast-paced F&B team.'],
  ];
  const cca = [
    ['2025', 'HR subcommittee', 'MADA · Media, Arts & Design Associates', 'Manpower allocation, communications and event operations — including SP Open House.'],
    ['2025 — 2026', 'Breaking & modern dance', 'Strictly Dance Zone (SDZ)', 'Performed two Breaking showcases and the mass dance finale at SP Open House.'],
    ['2025 — 2026', 'Track & field', '', 'Ran with the track team until a leg injury moved me over to dragon boat.'],
    ['2025 — 2026', 'DJ', 'SPDJs', 'I DJ — and sometimes teach the juniors how to.'],
    ['2025 — Now', 'Peer supporter', 'SP Peer Supporters', 'A friendly face and a listening ear for fellow students.'],
    ['2026 — Now', 'Dragon boat', '', 'Joined in 2026 after switching over from track & field.'],
  ];
  const awards = [
    ['2024', 'Best in Art', 'Mayflower Secondary School', ''],
    ['2023', 'Silver Award, Youth', 'Singapore International Original Comics Competition', ''],
    ['2023', 'Consolation Prize', '15th SWS National Junior On-the-Spot Painting Competition', ''],
    ['2022', 'Consolation Award', '14th SWS National Junior Watercolour Competition', ''],
    ['2020', 'EAGLES Award', 'Edusave Award for Achievement, Good Leadership & Service (MOE)', ''],
  ];
  const rows = list => list.map(([d, t, o, x]) => `<div class="it-row"><span class="mono">${d}</span><div><h4>${esc(t)}</h4>${o ? `<p class="org">${esc(o)}</p>` : ''}${x ? `<p>${esc(x)}</p>` : ''}</div></div>`).join('');
  const rot = k => ((k * 37) % 7 - 3) * 0.9;

  const body = `
<section class="about-top" aria-labelledby="about-title">
  <div class="wrap about-hero2">
    <div class="ah-left">
      ${shape('spark', 'ah-spark bob')}
      <h1 class="display it ah-about" id="about-title" aria-label="About me"><span data-split>About</span></h1>
      <div class="ah-row">
        <div class="ah-intro" data-reveal>
          <p>HII!! I’m Xu Zi Xuan, a Media, Arts &amp; Design student at Singapore Polytechnic, specialising in Experience &amp; Product Design!</p>
          <p>I’m drawn to unconventional ideas, unexpected perspectives and exploring possibilities beyond the obvious~</p>
        </div>
        <span class="display it ah-me" aria-hidden="true" data-split="200">Me</span>
      </div>
    </div>
    <div class="ah-right">
      <span class="ah-badge spin" aria-hidden="true"><svg viewBox="0 0 100 100"><g fill="#fff">${scallop()}</g><g fill="var(--blush)">${Array.from({ length: 14 }, (_, k) => { const a = (2 * Math.PI * k) / 14; return `<circle cx="${(50 + 30 * Math.cos(a)).toFixed(2)}" cy="${(50 + 30 * Math.sin(a)).toFixed(2)}" r="3"/>`; }).join('')}</g></svg></span>
      <figure class="polaroid" data-reveal="pop"><span class="tape tc"></span><img src="assets/img/portrait.webp" alt="Portrait of Xu Zi Xuan" fetchpriority="high"></figure>
    </div>
  </div>
</section>

<section class="tabs-sec" aria-label="About me and education">
  <div class="tabbar"><div class="wrap" role="tablist" aria-label="About">
    <button role="tab" id="t-edu" aria-controls="p-edu" aria-selected="true">Education</button>
    <button role="tab" id="t-about" aria-controls="p-about" aria-selected="false" tabindex="-1">About me</button>
  </div></div>
  <div class="wrap tabpanels">
    <div role="tabpanel" id="p-about" aria-labelledby="t-about" class="statement" hidden>
      <h2 class="display h-m">Curious by nature, unconventional by instinct, intentional by design</h2>
      <p class="lede">I’m interested in the intersection of creativity, technology and human experience. I enjoy exploring unconventional approaches to problem-solving, translating ideas into digital experiences that feel intuitive, engaging and purposeful.</p>
    </div>
    <div role="tabpanel" id="p-edu" aria-labelledby="t-edu" class="edu-panel">
      <h2 class="display edu-h">Where I’ve studied.</h2>
      <div class="edu-t">
        <div class="er on"><span class="mono">Apr 2025 — May 2028</span><h3>Singapore Polytechnic</h3><p>Diploma in Experience &amp; Product Design · Media, Arts &amp; Design. Activities: MADA (HR subcommittee), Strictly Dance Zone, SPDJs, Dragon Boat.</p></div>
        <div class="er"><span class="mono">2020 — 2024</span><h3>Mayflower Secondary School</h3><p>Class chairperson (2021, 2024) · Best in Art (2024) · Edusave EAGLES Award (2020).</p></div>
      </div>
    </div>
  </div>
</section>

<section class="sec" data-room="navy" style="background:var(--bg);color:var(--fg)" aria-labelledby="think">
  ${shape('spark', 'spin', 'style="width:clamp(50px,6vw,90px);right:8%;top:12%;color:var(--blush)"')}
  <div class="wrap">
    <h2 class="display h-l" id="think" style="margin-bottom:clamp(40px,6vw,80px)" data-split>How I think about design.</h2>
    <div class="think">
      <article class="card" data-reveal><span class="n">01</span><h3>Beyond the Brief</h3><p>I enjoy looking beyond the immediate problem, uncovering new possibilities and finding opportunities to approach challenges differently</p></article>
      <article class="card" data-reveal style="--d:100ms"><span class="n">02</span><h3>Start with people</h3><p>I believe good design goes beyond aesthetics. It's about understanding people and creating experiences that feel intuitive, thoughtful and effortless</p></article>
      <article class="card" data-reveal style="--d:200ms"><span class="n">03</span><h3>Jack of Creative Trades</h3><p>From visual communication to digital experiences, traditional art and physical products, I enjoy working across disciplines and bringing different creative perspectives together</p></article>
    </div>
  </div>
</section>

<section class="sec" aria-labelledby="keep">
  <div class="wrap">
    <h2 class="display h-l" id="keep" data-split>Things I keep <em class="it pink">coming back to.</em></h2>
    <span class="pills-note hand pink" style="font-size:1.6rem;margin-top:16px">drag me!</span>
    <div class="pills">${keep.map((k, i) => `<span class="pill" style="--r:${rot(i)}deg" data-cursor="Drag">${esc(k)}</span>`).join('')}</div>
  </div>
</section>

<section class="sec" data-room="pink" style="background:var(--bg);color:var(--fg)" aria-labelledby="skills">
  <div class="wrap skills">
    <div>
      <h2 class="display h-l" id="skills" style="margin-bottom:36px" data-split>Skills &amp; <em class="it" style="color:var(--paper)">tools.</em></h2>
      <ul class="list">${skills.map(s => `<li>${ico('ast')}${esc(s)}</li>`).join('')}</ul>
    </div>
    <div>
      <span class="mono kicker" style="margin-top:12px">Daily drivers</span>
      <ul class="tools">${tools.map(([f, n], k) => `<li data-reveal="pop" style="--d:${k * 60}ms"><span class="tool"><img src="assets/tools/${f}.webp" alt="" loading="lazy"></span><span class="mono lbl">${n}</span></li>`).join('')}</ul>
    </div>
  </div>
</section>

<section class="sec" aria-labelledby="exp">
  <div class="wrap">
    <h2 class="display h-l" id="exp" style="margin-bottom:clamp(30px,5vw,60px)" data-split>Experience &amp; <em class="it pink">involvement.</em></h2>
    <div class="acc">
      <details><summary><span class="lab">Work<span class="cnt">(${work.length})</span></span><span class="pm" aria-hidden="true">+</span></summary><div class="items">${rows(work)}</div></details>
      <details><summary><span class="lab">Co-curriculars<span class="cnt">(${cca.length})</span></span><span class="pm" aria-hidden="true">+</span></summary><div class="items">${rows(cca)}</div></details>
      <details><summary><span class="lab">Awards<span class="cnt">(${awards.length})</span></span><span class="pm" aria-hidden="true">+</span></summary><div class="items">${rows(awards)}</div></details>
    </div>
  </div>
</section>

<section class="sec" data-room="blush" style="background:var(--bg);color:var(--fg)" aria-labelledby="cv">
  <div class="wrap cv-block">
    <div>
      <h2 class="display h-l" id="cv" data-split>Want the <em class="it">short version?</em></h2>
      <p class="lede" data-reveal>One page, all the good bits — school, work, CCAs and awards.</p>
      <a class="btn big" href="${SITE.cv}" ${extAttr} style="margin-top:20px" data-magnetic>Download CV (PDF) ↓</a>
    </div>
    <a class="cv-paper" href="${SITE.cv}" ${extAttr} aria-label="Download my CV (PDF)" data-cursor="Download">
      <span class="sheet back"></span>
      <span class="sheet front">
        <span class="who"><i></i><span><b>Xu Zi Xuan</b><span>Experience &amp; product design</span></span></span>
        <span class="sec-l">Education</span><span class="ln" style="width:90%"></span><span class="ln" style="width:70%"></span>
        <span class="sec-l">Experience</span><span class="ln" style="width:95%"></span><span class="ln" style="width:80%"></span><span class="ln" style="width:60%"></span>
        <span class="sec-l">Co-curriculars</span><span class="ln" style="width:85%"></span><span class="ln" style="width:65%"></span>
        <span class="sec-l">Awards</span><span class="ln" style="width:75%"></span>
      </span>
      <span class="badge-rot" aria-hidden="true"><svg class="ring" viewBox="0 0 100 100"><defs><path id="circ2" d="M50 50m-38 0a38 38 0 1 1 76 0a38 38 0 1 1-76 0"/></defs><text><textPath href="#circ2">my cv ✱ my cv ✱ my cv ✱ my cv ✱</textPath></text></svg><span class="core">↓</span></span>
    </a>
  </div>
</section>

`;
  return layout({ title: 'About — Xu Zi Xuan', desc: 'Xu Zi Xuan — Media, Arts & Design student at Singapore Polytechnic, specialising in Experience & Product Design.', page: 'about', body });
}

/* --------------------------------------------------------------- CONTACT */
function contact() {
  const base = '';
  const ch = [
    ['@', 'Email', SITE.email, `mailto:${SITE.email}`],
    ['in', 'LinkedIn', 'linkedin.com/in/zixuandoesart', SITE.linkedin],
    ['ig', 'Instagram', '@xu.zixu4n', SITE.instagram],
    ['tg', 'Telegram', '@xuzixu4n', SITE.telegram],
    ['↓', 'CV (PDF)', 'Download my CV', SITE.cv],
  ];
  const body = `
<section class="c-hero" data-room="navy" aria-labelledby="c-title">
  <div class="wrap contact-hero">
    <div>
      <h1 class="display c-title" id="c-title"><span data-split>Have something</span><span class="int" data-split="150">interesting</span><span data-split="300">in mind?</span></h1>
      <p class="lede" data-reveal>I’m looking for design internships and always up for a good brief, a collab, or a weird idea. Tell me what you’re working on !!</p>
      <div class="btns" data-reveal>
        <a class="btn" href="mailto:${SITE.email}" data-magnetic>Email me ${arr}</a>
        <a class="btn ghost" href="${SITE.cv}" ${extAttr} data-magnetic>Download CV ${arr}</a>
      </div>
      <span class="mono mail-mono">${SITE.email}</span>
    </div>
    <div class="c-right">
      <div class="tearoff" data-reveal="pop">
        <span class="hint hand">click a tab — tear one off!</span>
        <div class="sheet">
          <div class="top">
            <h2>Have a project in mind?</h2>
            <p style="margin:0">Tell me a little about it.</p>
            <a href="mailto:${SITE.email}?subject=${encodeURIComponent('A project idea')}">Start a project ↗</a>
          </div>
          <div class="tabs">
            <button class="tab" type="button" data-href="${SITE.telegram}" data-handle="@xuzixu4n"><span>Telegram</span></button>
            <button class="tab" type="button" data-href="${SITE.instagram}" data-handle="@xu.zixu4n"><span>Instagram</span></button>
            <button class="tab" type="button" data-href="mailto:${SITE.email}" data-handle="${SITE.email}"><span>Email</span></button>
            <button class="tab" type="button" data-href="${SITE.linkedin}" data-handle="zixuandoesart"><span>LinkedIn</span></button>
          </div>
        </div>
        <div class="slips" aria-live="polite"></div>
      </div>
      <div class="c-deco">
        ${shape('squig', 'c-squig bob')}
        <a class="talk-burst" href="mailto:${SITE.email}" aria-label="Let's talk — email me">${ico('burst24', 'ico tb-bg')}<span>Let’s talk<br>↘</span></a>
      </div>
    </div>
  </div>
</section>

<section class="c-rest" data-room="blush" aria-labelledby="pick">
  ${marquee('c-marq')}
  <div class="wrap">
    <h2 class="display h-l" id="pick" data-split>Pick your channel.</h2>
    <ul class="channels">
      ${ch.map(([i, n, h, u]) => `<li data-reveal><a href="${u}" ${u.startsWith('mailto') ? '' : extAttr}><span class="ic" aria-hidden="true">${i}</span><span class="nm">${n}</span><span class="hd">${h}</span><span class="ar" aria-hidden="true">→</span></a></li>`).join('\n      ')}
    </ul>
    <p class="avail" data-reveal>Currently open to design internships — March 2027 to September 2027.</p>
  </div>
</section>
`;
  return layout({ title: 'Contact — Xu Zi Xuan', desc: 'Get in touch with Xu Zi Xuan — open to design internships from March 2027 to September 2027.', page: 'contact', room: 'blush', body });
}

/* ------------------------------------------------------------------- 404 */
function notFound() {
  // absolute-ish paths would break on a project subpath; GitHub Pages serves 404.html at any depth,
  // so links use the repository base, detected at runtime.
  const body = `<section class="lost">
  ${shape('burst24', 'spin', 'style="width:220px;left:8%;top:18%;color:var(--blush)"')}
  ${shape('scallop', 'bob', 'style="width:120px;right:10%;bottom:16%;color:var(--navy)"')}
  <div>
    <p class="mono">Error 404 — wandered off</p>
    <h1 class="display h-xxl">Oops!</h1>
    <p class="lede" style="margin:20px auto 34px">This page doesn’t exist (yet). Maybe it’s still on the sketchbook.</p>
    <a class="btn" id="home-link" href="./index.html">Take me home ${arr}</a>
  </div>
  ${smiley('', 'style="--s:110px;right:22%;top:20%"')}
</section>
`;
  const headExtra = `<script>(function(){var p=location.pathname.split('/').filter(Boolean);var b=location.hostname.endsWith('github.io')&&p.length?'/'+p[0]+'/':'/';document.write('<base href="'+b+'">')})();</script>\n`;
  return layout({ title: 'Page not found — Xu Zi Xuan', desc: 'This page does not exist.', page: '404', body, headExtra });
}

/* ----------------------------------------------------------------- write */
mkdirSync('work', { recursive: true });
writeFileSync('index.html', home());
writeFileSync('work.html', work());
writeFileSync('about.html', about());
writeFileSync('contact.html', contact());
writeFileSync('404.html', notFound());
P.forEach(p => writeFileSync(`work/${p.slug}.html`, project(p)));
console.log(`Built ${5 + P.length} pages.`);
