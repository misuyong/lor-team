// Рисует экраны из шаблона, подгоняет сцену под размер экрана и помнит, где человек остановился
(() => {
  const app = document.getElementById('app'), I = new Scenario(), KEY = 'lor-team-2026';
  const start = Object.assign({}, I.state);
  try { const old = JSON.parse(sessionStorage.getItem(KEY)); if (old && typeof old.step === 'number') Object.assign(I.state, old); } catch (e) {}
  Object.defineProperties(LOR, { v: { get: () => v }, app: { value: I } });
  let v = I.renderVals();

  // привязки шаблона: атрибуты, тексты, условия
  const HOLE = /\{\{ (\w+) \}\}/g, binds = [];
  const fill = (t) => t.replace(HOLE, (m, k) => v[k] === undefined ? '' : v[k]);
  function bind(root, list) {
    for (const el of [...root.children]) {
      if (el.localName === 'sc-if') {
        const key = /\w+/.exec(el.getAttribute('value').replace('{{', ''))[0], html = el.innerHTML;
        el.innerHTML = ''; [...el.attributes].forEach((a) => el.removeAttribute(a.name));
        let inner = null;
        list.push(() => {
          if (!!v[key] !== !!inner) {
            if (inner) { el.innerHTML = ''; inner = null; }
            else { inner = []; el.innerHTML = html.replace(/ src="\{\{/g, ' data-src="{{'); bind(el, inner); }
          }
          inner && inner.forEach((f) => f());
        });
        continue;
      }
      for (const a of [...el.attributes]) {
        if (!a.value.includes('{{')) continue;
        const name = a.name, t = a.value;
        if (name.startsWith('on')) {
          const k = t.replace(/[{} ]/g, ''); el.removeAttribute(name);
          el.addEventListener(name === 'onchange' ? 'input' : 'click', (e) => v[k](e));
        } else {
          const to = name === 'data-src' ? 'src' : name; if (to !== name) el.removeAttribute(name);
          let was = null;
          list.push(() => {
            const now = fill(t); if (now === was) return; was = now;
            if (to === 'value') { if (el.value !== now) el.value = now; } else el.setAttribute(to, now);
          });
          if (to === 'value') el.setAttribute('value', '');
        }
      }
      for (const n of [...el.childNodes]) if (n.nodeType === 3 && n.data.includes('{{')) {
        const t = n.data; let was = null;
        list.push(() => { const now = fill(t); if (now !== was) n.data = was = now; });
      }
      bind(el, list);
    }
  }
  app.innerHTML = document.getElementById('tpl').innerHTML.replace(/ src="\{\{/g, ' data-src="{{');
  bind(app, binds);

  // верх и низ того, что должно быть видно на каждом экране, в координатах макета 390 × 844
  const EXT = { 0: [370, 724], 1: [138, 640], 2: [134, 642], 3: [126, 590], 4: [160, 606], 5: [138, 649, .82], 6: [134, 590], 7: [128, 484], 8: [168, 622], 9: [108, 574], 10: [222, 632], 11: [188, 494], 12: [162, 494], 13: [132, 628], 14: [90, 588], 15: [128, 640], 16: [238, 712] };
  let W = 390, H = 844, scale = 1, desk = false;
  const q = (s) => app.querySelector(s);
  function size() {
    const vw = innerWidth, vh = innerHeight;
    desk = vw >= 900 && vw / vh > 1.1;
    if (desk) scale = Math.max(.62, Math.min(1.5, vw / 1440, vh / 800));
    else scale = Math.min(vw / 390, Math.max(vw / 470, vh / 760));
    if (!desk && vw < 520) scale = vw / 390;
    W = vw / scale; H = vh / scale;
    app.style.width = W + 'px'; app.style.height = H + 'px'; app.style.transform = 'scale(' + scale + ')';
    app.classList.toggle('desk', desk); app.classList.toggle('low', !desk && H < 760);
  }
  function fit() {
    const s = I.state.step, set = (k, x) => app.style.setProperty(k, x);
    const full = s === 0 || s >= 16, rw = desk && !full ? W * .56 : W;
    set('--rw', rw + 'px');
    set('--ck', desk ? Math.max(.8, Math.min(1.7, (H - 90) / 482, (W - 360 - 70 - 110) / 680)) : Math.max(.74, Math.min(1.1, (H - 234) / 482)));
    const h1 = q('[data-l="Question"]') || q('[data-l="Unboxing"] h1') || q('[data-l="Start"] h1');
    let tb = 0; if (h1) tb = h1.offsetTop + h1.offsetHeight;
    set('--tb', tb + 'px');
    const back = q('[data-l="Card back"]');
    if (back) {
      const h = back.querySelector('h2'), dl = back.querySelector('dl'), rows = [...dl.children];
      h.style.whiteSpace = 'nowrap'; h.style.width = 'max-content'; h.style.lineHeight = '29px'; let px = 27;
      do { h.style.fontSize = px + 'px'; px -= 1; } while (h.offsetWidth > 196 && px > 13);
      let p = 7; do { rows.forEach((r) => { r.style.padding = p + 'px 0 ' + (p - 1) + 'px'; }); p -= .5; } while (dl.offsetTop + dl.offsetHeight > 474 && p >= 1.5);
    }
    const e = EXT[s]; if (!e) return;
    const sheet = q('[data-l="Sheet"]'), hint = q('.hint');
    let x = 0, w = rw, t, b;
    if (s === 0) { if (desk) { x = W * .48; w = W * .5; t = 90; b = H - 70; } else { const p = q('[data-l="Start"] p'); t = p.offsetTop + p.offsetHeight + 14; b = H - 92; } }
    else if (s === 16) { t = tb + 16; b = H - (desk ? 130 : 104); }
    else if (desk) { t = 56; b = H - 70; }
    else { t = tb + 10 + (hint ? 24 : 0) - (s === 14 ? 4 : 0); b = sheet.offsetTop - (s === 5 || s === 7 ? 0 : 6); }
    const need = e[1] - e[0]; let k = Math.min(desk ? 1.7 : 1.16, (b - t) / need, w / (s === 0 ? 384 : 376));
    const closeUp = e[2] && !desk; if (closeUp) k = Math.max(k, e[2]);
    const gy = b, y = closeUp ? t - e[0] * k : s === 9 ? (t + b - (e[0] + e[1]) * k) / 2 : b - e[1] * k;
        set('--k', k); set('--gy', gy + 'px'); set('--gb', (desk ? H : Math.min(H + 60, b + 100 + 220 * Math.max(0, 1 - k))) + 'px');
    set('--scene', 'translate(' + (x + w / 2 - 195 * k) + 'px,' + y + 'px) scale(' + k + ')');
  }

  let shown = -1;
  function draw() {
    v = I.renderVals();
    const s = I.state.step, moved = s !== shown;
    binds.forEach((f) => f()); fit();
    if (moved) {
      if (shown === 0 || s === 0 || shown === -1) { app.classList.add('noanim'); void app.offsetWidth; requestAnimationFrame(() => app.classList.remove('noanim')); }
      if (shown !== -1) { const d = document.activeElement; if (d && d !== document.body) d.blur(); }
      shown = s;
    }
    try { sessionStorage.setItem(KEY, JSON.stringify(I.state)); } catch (e) {}
    if (s === 17) window.LOR.prepare();
  }

  // кнопка «назад» телефона и браузера ведёт на прошлый вопрос
  const setState = I.setState.bind(I); let silent = false;
  history.replaceState({ s: I.state.step, n: (history.state && history.state.n) || 0 }, '');
  I.setState = (x) => {
    const was = I.state.step; setState(x); const now = I.state.step;
    if (now === was || silent) return;
    if (now === was - 1 && history.state && history.state.n > 0 && history.state.s === was) history.back();
    else history.pushState({ s: now, n: ((history.state && history.state.n) || 0) + 1 }, '');
  };
  addEventListener('popstate', (e) => { const s = e.state && e.state.s; if (typeof s !== 'number' || s === I.state.step) return; silent = true; setState(s < 16 ? { step: s, open: 0 } : { step: s }); silent = false; });
  I.onchange = draw;

  // при пустом имени и заново
  const rv = I.renderVals.bind(I);
  I.renderVals = () => { const r = rv(); r.restart = () => I.setState(Object.assign({}, start, { name: I.state.name, step: 0 })); return r; };

  addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.target.blur(); return; }
    if (e.target.tagName === 'INPUT') return;
    if (e.key === 'ArrowRight' && q('[aria-label="Следующий вариант"]')) v.next();
    if (e.key === 'ArrowLeft' && q('[aria-label="Предыдущий вариант"]')) v.prev();
  });
  // пролистывание пальцем
  let x0 = null, y0 = 0;
  app.addEventListener('touchstart', (e) => { x0 = e.touches.length === 1 && !e.target.closest('input') ? e.touches[0].clientX : null; y0 = e.touches[0].clientY; }, { passive: true });
  app.addEventListener('touchend', (e) => {
    if (x0 === null || !q('[aria-label="Следующий вариант"]')) return;
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.6) dx < 0 ? v.next() : v.prev();
  }, { passive: true });

  let lastW = 0;
  function resize() { const a = document.activeElement; if (a && a.tagName === 'INPUT' && innerWidth === lastW) return; lastW = innerWidth; size(); fit(); }
  addEventListener('resize', () => { app.classList.add('noanim'); resize(); requestAnimationFrame(() => app.classList.remove('noanim')); });
  addEventListener('focusout', () => setTimeout(() => { scrollTo(0, 0); resize(); }, 120));
  size(); lastW = innerWidth; draw();
  document.fonts && document.fonts.ready.then(fit);
  // остальные картинки подгружаем заранее, чтобы вещи надевались без задержки
  const all = [...new Set((document.getElementById('tpl').innerHTML + Scenario.toString()).match(/assets\/[\w-]+\.webp/g))];
  const go = () => { const pull = () => { const u = all.shift(); if (!u) return; const i = new Image(); i.onload = i.onerror = pull; i.src = u; }; for (let i = 0; i < 6; i++) pull(); };
  document.readyState === 'complete' ? go() : addEventListener('load', go);
})();
