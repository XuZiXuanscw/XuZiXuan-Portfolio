/* XU ZI XUAN — portfolio interactions (no dependencies) */
(() => {
  const d = document, html = d.documentElement, body = d.body;
  html.classList.remove('no-js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, r = d) => r.querySelector(s);
  const $$ = (s, r = d) => [...r.querySelectorAll(s)];

  /* ---------- page transition curtain ---------- */
  const curtain = $('.curtain');
  if (curtain) {
    if (sessionStorage.getItem('zx-nav') === '1' && !reduce) {
      curtain.classList.add('reveal');
      setTimeout(() => curtain.classList.remove('reveal'), 1100);
    }
    html.classList.remove('arriving');
    sessionStorage.removeItem('zx-nav');
    d.addEventListener('click', e => {
      const a = e.target.closest('a');
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      if (a.target === '_blank' || a.hasAttribute('download') || a.dataset.noTransition !== undefined) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.protocol.startsWith('mailto')) return;
      if (url.pathname === location.pathname && url.hash) return; // in-page anchor
      if (reduce) return;
      e.preventDefault();
      sessionStorage.setItem('zx-nav', '1');
      curtain.classList.add('cover');
      setTimeout(() => { location.href = url.href; }, 620);
    });
    addEventListener('pageshow', ev => { if (ev.persisted) { curtain.classList.remove('cover', 'reveal'); html.classList.remove('arriving'); sessionStorage.removeItem('zx-nav'); } });
  }

  /* ---------- header: hide on scroll down ---------- */
  const header = $('.site-header');
  let lastY = scrollY;
  addEventListener('scroll', () => {
    const y = scrollY;
    if (header) header.classList.toggle('hide', y > 200 && y > lastY && !body.classList.contains('menu-open'));
    lastY = y;
  }, { passive: true });

  /* ---------- mobile menu ---------- */
  const menu = $('#menu'), menuBtn = $('.menu-btn'), menuClose = $('.menu-close');
  const setMenu = open => {
    if (!menu) return;
    menu.classList.toggle('open', open);
    body.classList.toggle('menu-open', open);
    menu.setAttribute('aria-hidden', String(!open));
    menuBtn && menuBtn.setAttribute('aria-expanded', String(open));
    if (open) setTimeout(() => menuClose && menuClose.focus(), 50); else menuBtn && menuBtn.focus();
  };
  menuBtn && menuBtn.addEventListener('click', () => setMenu(true));
  menuClose && menuClose.addEventListener('click', () => setMenu(false));
  d.addEventListener('keydown', e => { if (e.key === 'Escape' && menu && menu.classList.contains('open')) setMenu(false); });

  /* ---------- split text ---------- */
  $$('[data-split]').forEach(el => {
    const delay = el.dataset.split || 0;
    let i = 0;
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = d.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(word => {
            if (!word) return;
            if (/^\s+$/.test(word)) { frag.append(d.createTextNode(' ')); return; }
            const w = d.createElement('span'); w.className = 'w';
            [...word].forEach(c => { const s = d.createElement('span'); s.className = 'ch'; s.textContent = c; s.style.setProperty('--i', i++); w.append(s); });
            frag.append(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && !n.matches('svg')) walk(n);
      });
    };
    el.setAttribute('aria-label', el.textContent.trim().replace(/\s+/g, ' '));
    walk(el);
    $$('.w', el).forEach(w => w.setAttribute('aria-hidden', 'true'));
    el.style.setProperty('--d', delay + 'ms');
    el.classList.add('split');
  });

  /* ---------- reveal on scroll ---------- */
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  $$('[data-reveal], .split, .underline-draw, [data-in]').forEach(el => io.observe(el));

  /* ---------- room colour morph (body background follows section) ---------- */
  const rooms = $$('[data-theme-room]');
  if (rooms.length) {
    const base = body.dataset.room;
    const rio = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          body.dataset.room = en.target.dataset.themeRoom;
          const id = en.target.id;
          $$('.room-nav a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + id));
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    rooms.forEach(r => rio.observe(r));
    // restore base when above first room
    addEventListener('scroll', () => {
      const first = rooms[0].getBoundingClientRect().top;
      if (first > innerHeight * 0.5) { body.dataset.room = base; $$('.room-nav a').forEach(a => a.classList.remove('on')); }
    }, { passive: true });
  }

  /* ---------- parallax ---------- */
  const par = $$('[data-speed]');
  if (par.length && !reduce) {
    let ticking = false;
    const run = () => {
      par.forEach(el => {
        const r = el.getBoundingClientRect();
        const c = r.top + r.height / 2 - innerHeight / 2;
        el.style.translate = `0 ${(-c * parseFloat(el.dataset.speed)).toFixed(1)}px`;
      });
      ticking = false;
    };
    addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(run); ticking = true; } }, { passive: true });
    run();
  }

  /* ---------- sound effects (tiny synthesised blips, no files) ---------- */
  let soundOn = localStorage.getItem('zx-sound') !== 'off';
  let actx = null;
  const tone = (f1, f2, dur, type = 'sine', vol = .08, delay = 0) => {
    const t0 = actx.currentTime + delay;
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = type; o.frequency.setValueAtTime(f1, t0); o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + .01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(actx.destination); o.start(t0); o.stop(t0 + dur + .02);
  };
  const sfx = kind => {
    if (!soundOn) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === 'suspended') actx.resume();
      if (kind === 'click') { tone(660, 990, .09, 'triangle', .07); }
      else if (kind === 'hover') { tone(1400, 1700, .05, 'sine', .018); }
      else if (kind === 'pop') { tone(300, 900, .12, 'sine', .09); }
      else if (kind === 'tear') {
        const len = .28, buf = actx.createBuffer(1, actx.sampleRate * len, actx.sampleRate), ch = buf.getChannelData(0);
        for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / ch.length, 2) * (Math.random() < .3 ? 1 : .3);
        const src = actx.createBufferSource(), f = actx.createBiquadFilter(), g = actx.createGain();
        f.type = 'highpass'; f.frequency.value = 1800; g.gain.value = .25;
        src.buffer = buf; src.connect(f).connect(g).connect(actx.destination); src.start();
      }
      else if (kind === 'chime') { [880, 1109, 1319, 1760].forEach((f, i) => tone(f, f, .25, 'sine', .05, i * .07)); }
    } catch (e) { /* audio not available */ }
  };
  const sb = $('.sound-btn');
  const syncSound = () => { if (sb) { sb.setAttribute('aria-pressed', soundOn); sb.classList.toggle('off', !soundOn); } };
  syncSound();
  sb && sb.addEventListener('click', () => { soundOn = !soundOn; localStorage.setItem('zx-sound', soundOn ? 'on' : 'off'); syncSound(); if (soundOn) sfx('chime'); });
  d.addEventListener('click', e => {
    const t = e.target.closest('a, button, summary, [role="tab"], .pill, .sticky, .scard');
    if (!t || t.classList.contains('sound-btn') || t.classList.contains('tab')) return;
    sfx(t.matches('summary, [role="tab"]') ? 'pop' : 'click');
  }, true);
  if (fine) {
    let lastHover = null;
    d.addEventListener('mouseover', e => {
      const t = e.target.closest('.btn, .nav a, .rp, .room-nav a, .channels a, .tabbar [role="tab"], .sticky, .scard, .tearoff .tab');
      if (t && t !== lastHover) sfx('hover');
      lastHover = t;
    });
  }

  /* ---------- sparkly cursor trail ---------- */
  if (fine && !reduce) {
    const cols = ['#ff8cc0', '#f6c6d9', '#cfd2f7', '#e8559a', '#ffffff'];
    let lx = 0, ly = 0, last = 0;
    addEventListener('mousemove', e => {
      const now = performance.now();
      if (now - last < 28 || Math.hypot(e.clientX - lx, e.clientY - ly) < 10) return;
      last = now; lx = e.clientX; ly = e.clientY;
      const sp = d.createElement('i');
      sp.className = 'sparkle' + (Math.random() < .35 ? ' dotty' : '');
      const sz = 8 + Math.random() * 10;
      sp.style.cssText = `left:${e.clientX}px;top:${e.clientY}px;width:${sz}px;height:${sz}px;color:${cols[(Math.random() * cols.length) | 0]}`;
      body.appendChild(sp);
      sp.animate([
        { transform: 'translate(-50%,-50%) scale(0) rotate(0deg)', opacity: 1 },
        { transform: `translate(calc(-50% + ${Math.random() * 30 - 15}px), calc(-50% + ${10 + Math.random() * 24}px)) scale(1) rotate(${Math.random() * 180}deg)`, opacity: 1, offset: .3 },
        { transform: `translate(calc(-50% + ${Math.random() * 40 - 20}px), calc(-50% + ${30 + Math.random() * 30}px)) scale(0) rotate(${180 + Math.random() * 180}deg)`, opacity: 0 }
      ], { duration: 700 + Math.random() * 300, easing: 'ease-out' }).onfinish = () => sp.remove();
    }, { passive: true });
  }

  /* ---------- custom cursor ---------- */
  const cursor = $('.cursor');
  let mx = innerWidth / 2, my = innerHeight / 2;
  if (cursor && fine && !reduce) {
    html.classList.add('has-cursor');
    const dot = $('.dot', cursor), ring = $('.ring', cursor), label = $('span', ring);
    let rx = mx, ry = my;
    addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; dot.style.transform = `translate(${mx}px,${my}px)`; }, { passive: true });
    const loop = () => { rx += (mx - rx) * 0.2; ry += (my - ry) * 0.2; ring.style.transform = `translate(${rx}px,${ry}px)`; requestAnimationFrame(loop); };
    loop();
    d.addEventListener('mouseover', e => {
      const t = e.target.closest('[data-cursor]');
      if (t) { cursor.classList.add('label'); cursor.classList.remove('link'); label.textContent = t.dataset.cursor; return; }
      cursor.classList.remove('label');
      cursor.classList.toggle('link', !!e.target.closest('a, button, summary, [role="button"]'));
    });
    addEventListener('mousedown', () => cursor.classList.add('down'));
    addEventListener('mouseup', () => cursor.classList.remove('down'));
    d.addEventListener('mouseleave', () => cursor.style.opacity = 0);
    d.addEventListener('mouseenter', () => cursor.style.opacity = 1);
  } else {
    addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; }, { passive: true });
  }

  /* ---------- smiley eyes follow the pointer ---------- */
  const smileys = $$('.smiley');
  if (smileys.length && !reduce) {
    const look = () => {
      smileys.forEach(s => {
        const r = s.getBoundingClientRect();
        const dx = mx - (r.left + r.width / 2), dy = my - (r.top + r.height / 2);
        const a = Math.atan2(dy, dx), m = Math.min(1, Math.hypot(dx, dy) / 300) * r.width * 0.06;
        s.style.setProperty('--ex', (Math.cos(a) * m).toFixed(1) + 'px');
        s.style.setProperty('--ey', (Math.sin(a) * m).toFixed(1) + 'px');
      });
      requestAnimationFrame(look);
    };
    look();
    smileys.forEach(s => s.addEventListener('click', () => { s.classList.add('happy'); burst(s); setTimeout(() => s.classList.remove('happy'), 1200); }));
  }

  /* ---------- magnetic ---------- */
  if (fine && !reduce) $$('[data-magnetic]').forEach(el => {
    el.addEventListener('mousemove', e => {
      const r = el.getBoundingClientRect();
      el.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.25}px ${(e.clientY - r.top - r.height / 2) * 0.3}px`;
    });
    el.addEventListener('mouseleave', () => { el.style.translate = ''; });
  });

  /* ---------- draggable things (sticky notes, pills) ---------- */
  const draggable = el => {
    let sx, sy, ox = 0, oy = 0, moved = false, id = null;
    el.addEventListener('pointerdown', e => {
      if (e.button !== 0) return;
      id = e.pointerId; sx = e.clientX - ox; sy = e.clientY - oy; moved = false;
      el.setPointerCapture(id);
    });
    el.addEventListener('pointermove', e => {
      if (id !== e.pointerId) return;
      const nx = e.clientX - sx, ny = e.clientY - sy;
      if (!moved && Math.hypot(nx - ox, ny - oy) < 6) return;
      moved = true; el.classList.add('dragging');
      ox = nx; oy = ny; el.style.translate = `${ox}px ${oy}px`;
    });
    const end = e => { if (id !== e.pointerId) return; id = null; el.classList.remove('dragging'); };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopImmediatePropagation(); moved = false; } }, true);
    el.addEventListener('dragstart', e => e.preventDefault());
  };
  if (fine) $$('[data-drag]').forEach(draggable);
  $$('.pills .pill').forEach(draggable);

  /* ---------- fun-fact sticky ---------- */
  const fact = $('[data-facts]');
  if (fact) {
    const facts = JSON.parse(fact.dataset.facts);
    let i = 0;
    const txt = $('.fact', fact), cnt = $('small', fact);
    const show = () => { txt.style.opacity = 0; setTimeout(() => { txt.innerHTML = facts[i]; cnt.textContent = `${i + 1}/${facts.length} ↻`; txt.style.opacity = 1; }, 200); };
    fact.addEventListener('click', () => { i = (i + 1) % facts.length; show(); });
    fact.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fact.click(); } });
  }

  /* ---------- floating hover preview (curious list, index table) ---------- */
  const fp = $('.float-preview');
  if (fp && fine) {
    const imgs = {};
    $$('[data-preview]').forEach(el => {
      const src = el.dataset.preview;
      if (!imgs[src]) { const im = new Image(); im.src = src; im.alt = ''; im.decoding = 'async'; fp.append(im); imgs[src] = im; }
      el.addEventListener('mouseenter', () => { Object.values(imgs).forEach(i => i.classList.toggle('cur', i === imgs[src])); fp.classList.add('on'); });
      el.addEventListener('mouseleave', () => fp.classList.remove('on'));
    });
    let px = mx, py = my;
    const follow = () => { px += (mx - px) * 0.14; py += (my - py) * 0.14; fp.style.left = px + 'px'; fp.style.top = py + 'px'; requestAnimationFrame(follow); };
    follow();
  }

  /* ---------- work: exhibition / index view toggle ---------- */
  const viewBtns = $$('[data-view]');
  if (viewBtns.length) {
    const set = v => {
      body.classList.toggle('view-index', v === 'index');
      viewBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.view === v)));
      try { localStorage.setItem('zx-view', v); } catch (e) {}
    };
    viewBtns.forEach(b => b.addEventListener('click', () => { set(b.dataset.view); $('#rooms').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); }));
    let saved = 'exhibition';
    try { saved = localStorage.getItem('zx-view') || saved; } catch (e) {}
    set(saved);
  }

  /* ---------- live iframe scaling ---------- */
  $$('.live .view').forEach(v => {
    const f = $('iframe', v);
    if (!f) return;
    const fit = () => v.style.setProperty('--s', (v.clientWidth / 1440).toFixed(4));
    new ResizeObserver(fit).observe(v); fit();
  });

  /* ---------- tear-off tabs ---------- */
  const slips = $('.tearoff .slips');
  $$('.tearoff .tab').forEach(tab => tab.addEventListener('click', () => {
    if (tab.classList.contains('gone')) return;
    const href = tab.dataset.href, name = $('span', tab).textContent, handle = tab.dataset.handle;
    const slip = d.createElement('a');
    slip.className = 'slip';
    slip.href = href;
    if (!href.startsWith('mailto')) { slip.target = '_blank'; slip.rel = 'noopener'; }
    slip.innerHTML = `<span class="sl-n">${name}</span><span class="sl-h">${handle}</span><span class="sl-go">open ↗</span>`;
    const n = slips.children.length;
    slip.style.setProperty('--r', (n % 2 ? 4 : -5) + (Math.random() * 4 - 2) + 'deg');
    slip.style.setProperty('--x', ((n % 2) * 150 - 40 + Math.floor(n / 2) * 30) + 'px');
    slip.style.setProperty('--y', (Math.floor(n / 2) * 70 + (n % 2) * 18) + 'px');
    slips.appendChild(slip);
    tab.classList.add('gone');
    sfx('tear');
    if (reduce) return;
    // fly from the tab's spot to the landing spot
    const a = tab.getBoundingClientRect(), b = slip.getBoundingClientRect();
    const dx = a.left + a.width / 2 - (b.left + b.width / 2), dy = a.top + a.height / 2 - (b.top + b.height / 2);
    slip.animate([
      { transform: `translate(${dx}px, ${dy}px) rotate(90deg) scale(.6)`, offset: 0 },
      { transform: `translate(${dx * .6}px, ${dy * .4}px) rotate(${50 + Math.random() * 20}deg) scale(.85)`, offset: .35 },
      { transform: `translate(0, -14px) rotate(calc(var(--r) * -2))`, offset: .8 },
      { transform: 'translate(0, 0) rotate(var(--r))', offset: 1 }
    ], { duration: 900, easing: 'cubic-bezier(.3,.7,.3,1)' });
  }));

  /* ---------- copy email ---------- */
  const toast = $('.toast');
  const say = msg => { if (!toast) return; toast.textContent = msg; toast.classList.add('on'); clearTimeout(say.t); say.t = setTimeout(() => toast.classList.remove('on'), 2200); };
  $$('[data-copy]').forEach(b => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); say('Email copied — talk soon ✱'); }
    catch (e) { location.href = 'mailto:' + b.dataset.copy; }
  }));

  /* ---------- footer: SG time + back to top ---------- */
  const clock = $('[data-sgtime]');
  if (clock) {
    const tick = () => { clock.textContent = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Singapore', hour: '2-digit', minute: '2-digit' }).format(new Date()); };
    tick(); setInterval(tick, 20000);
  }
  $$('[data-top]').forEach(b => b.addEventListener('click', () => scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })));


  /* ---------- tabs (About: Education / About me) ---------- */
  $$('[role="tablist"]').forEach(list => {
    const tabs = $$('[role="tab"]', list);
    const select = t => {
      tabs.forEach(x => {
        const on = x === t;
        x.setAttribute('aria-selected', String(on));
        x.tabIndex = on ? 0 : -1;
        const panel = d.getElementById(x.getAttribute('aria-controls'));
        if (panel) panel.hidden = !on;
      });
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t));
      t.addEventListener('keydown', e => {
        const k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (!k) return;
        e.preventDefault();
        const n = tabs[(i + k + tabs.length) % tabs.length];
        select(n); n.focus();
      });
    });
  });

  /* ---------- Work hero: cards drift with the pointer ---------- */
  const scards = $$('.scard[data-depth]');
  if (scards.length && fine && !reduce) {
    let tx = 0, ty = 0, cx = 0, cy = 0;
    addEventListener('mousemove', e => { tx = e.clientX - innerWidth / 2; ty = e.clientY - innerHeight / 2; }, { passive: true });
    const drift = () => {
      cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
      if (scrollY < innerHeight * 1.2) scards.forEach(c => { const k = parseFloat(c.dataset.depth); c.style.translate = `${(-cx * k).toFixed(1)}px ${(-cy * k).toFixed(1)}px`; });
      requestAnimationFrame(drift);
    };
    drift();
  }

  /* ---------- confetti (easter eggs) ---------- */
  const shapes = ['#i-ast', '#i-spark', '#i-burst', '#i-scallop'];
  const colors = ['#e8559a', '#000252', '#b88800', '#3d0410', '#deb887', '#f6c6d9'];
  function confetti(n = 70) {
    if (reduce) return;
    const box = d.createElement('div'); box.className = 'confetti';
    for (let k = 0; k < n; k++) {
      const s = d.createElement('span');
      s.style.left = Math.random() * 100 + 'vw';
      s.style.setProperty('--w', 14 + Math.random() * 26 + 'px');
      s.style.setProperty('--c', colors[k % colors.length]);
      s.style.setProperty('--t', 1.8 + Math.random() * 1.8 + 's');
      s.style.setProperty('--x', (Math.random() * 200 - 100) + 'px');
      s.style.setProperty('--r', (Math.random() * 900 - 450) + 'deg');
      s.style.animationDelay = Math.random() * .5 + 's';
      s.innerHTML = `<svg aria-hidden="true"><use href="${shapes[k % shapes.length]}"/></svg>`;
      box.append(s);
    }
    body.append(box);
    setTimeout(() => box.remove(), 4400);
  }
  function burst(el) {
    if (reduce) return;
    const r = el.getBoundingClientRect();
    for (let k = 0; k < 10; k++) {
      const s = d.createElement('span');
      const a = (k / 10) * Math.PI * 2;
      Object.assign(s.style, { position: 'fixed', left: r.left + r.width / 2 + 'px', top: r.top + r.height / 2 + 'px', width: '18px', height: '18px', color: colors[k % colors.length], zIndex: 260, pointerEvents: 'none', transition: 'transform .8s cubic-bezier(.2,.7,.1,1), opacity .8s' });
      s.innerHTML = `<svg width="18" height="18" aria-hidden="true"><use href="#i-spark"/></svg>`;
      body.append(s);
      requestAnimationFrame(() => { s.style.transform = `translate(${Math.cos(a) * 90}px, ${Math.sin(a) * 90}px) rotate(180deg)`; s.style.opacity = 0; });
      setTimeout(() => s.remove(), 900);
    }
  }

  // 1. logo asterisk: click it five times
  const logo = $('.logo');
  if (logo) {
    let clicks = 0, t;
    $('.ast', logo).addEventListener('click', e => {
      e.preventDefault(); e.stopPropagation();
      clicks++; clearTimeout(t); t = setTimeout(() => clicks = 0, 1500);
      $('.ast', logo).animate([{ transform: 'rotate(0)' }, { transform: 'rotate(360deg) scale(1.3)' }, { transform: 'rotate(360deg)' }], { duration: 600, easing: 'ease-out' });
      if (clicks >= 5) { clicks = 0; confetti(); say('You found a secret ✱ hi from Zixuan'); }
    });
  }
  // 2. type "zixuan" anywhere, or the Konami code
  const seq = []; const konami = 'ArrowUp,ArrowUp,ArrowDown,ArrowDown,ArrowLeft,ArrowRight,ArrowLeft,ArrowRight,b,a';
  d.addEventListener('keydown', e => {
    if (e.target.matches('input, textarea')) return;
    seq.push(e.key); if (seq.length > 10) seq.shift();
    if (seq.slice(-6).join('').toLowerCase() === 'zixuan' || seq.join(',') === konami) { confetti(90); say('✱ party mode ✱'); seq.length = 0; }
  });
  // 3. footer name: click every letter
  const big = $('.bigname');
  if (big) {
    const hit = new Set();
    $$('span', big).forEach((s, i) => s.addEventListener('click', () => {
      hit.add(i);
      s.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-25%) rotate(-10deg)' }, { transform: 'translateY(0)' }], { duration: 500, easing: 'cubic-bezier(.34,1.56,.64,1)' });
      if (hit.size === $$('span', big).length) { hit.clear(); confetti(); say('Z-I-X-U-A-N! you spelled it ✱'); }
    }));
  }
  // 4. come-back tab title
  const title = d.title;
  d.addEventListener('visibilitychange', () => { d.title = d.hidden ? 'psst… come back ✱ zixuan' : title; });
  // 5. a hello for the curious ones
  console.log('%c✱ hi, curious one!', 'font: 700 20px serif; color: #e8559a');
  console.log('%cYou opened the console — that’s the kind of thing I’d do too. Try typing “zixuan” on the page, or click the ✱ in the logo five times.\nSay hi: xu.zixuan08@gmail.com', 'font: 13px monospace; color: #000252');
})();
