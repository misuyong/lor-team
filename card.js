// Собирает открытку прямо в браузере: горизонтальный лист, слева лицо, справа ответы (3496 × 2480). Ответы никуда не отправляются
const LOR = window.LOR = {};
(() => {
  const CW = 1748, CH = 2480, U = CW / 350, FA = 1.56, F = .9615, pics = {};
  const load = (u) => pics[u] = pics[u] || new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { delete pics[u]; no(Error(u)); }; i.src = u; });
  const font = (c, px) => { c.font = '500 ' + px + "px 'Golos Text', sans-serif"; if ('letterSpacing' in c) c.letterSpacing = -px * .02 + 'px'; };
  function wrap(c, text, w) {
    const out = []; let line = '';
    for (const word of text.split(' ')) { const t = line ? line + ' ' + word : word; if (line && c.measureText(t).width > w) { out.push(line); line = word; } else line = t; }
    out.push(line); return out;
  }
  const canvas = () => { const e = document.createElement('canvas'); e.width = CW; e.height = CH; const c = e.getContext('2d'); c.imageSmoothingQuality = 'high'; return [e, c]; };
  async function face(v) {
    const S = LOR.app.state, bg = ['forest', 'aurora', 'crimson', 'emerald', 'plum'][S.k];
    const L = [v.base, v.hasFO && v.faceI, v.hasSO && v.scarf, v.hasIO && v.item, v.hasHO && v.hat, v.front].filter(Boolean);
    const [B, a, b, ...hero] = await Promise.all(['assets/k_' + bg + '.webp', v.sk1, v.sk2, ...L].map(load));
    const [e, c] = canvas(), s = Math.max(CW / B.width, CH / B.height);
    c.drawImage(B, (CW - B.width * s) / 2, (CH - B.height * s) / 2, B.width * s, B.height * s);
    const shade = (x, y, w, o) => { c.save(); c.translate(x, y); c.scale(1, 15 / (w / U)); const g = c.createRadialGradient(0, 0, 0, 0, 0, w * .56); g.addColorStop(0, 'rgba(24,16,40,' + o + ')'); g.addColorStop(.55, 'rgba(24,16,40,' + o * .7 + ')'); g.addColorStop(1, 'rgba(24,16,40,0)'); c.fillStyle = g; c.fillRect(-w, -w, w * 2, w * 2); c.restore(); };
    const put = (i, cx, feet, h) => c.drawImage(i, cx - h / FA / 2, feet - h * F, h / FA, h);
    const cx = CW / 2, feet = CH - 22 * U, h1 = 292 * U, h2 = 232 * U, dx = 96 * U, up = 24 * U;
    shade(cx - dx, feet - up, h2 / FA * .7, .4); shade(cx + dx, feet - up, h2 / FA * .7, .4);
    put(a, cx - dx, feet - up, h2); put(b, cx + dx, feet - up, h2);
    shade(cx, feet, h1 / FA * .72, .45); hero.forEach((i) => put(i, cx, feet, h1));
    const px = 18.5 * U, lh = px * 1.22; font(c, px); c.fillStyle = '#FFFFFF';
    const lines = [...(v.hello ? wrap(c, v.hello, 312 * U) : []), ...wrap(c, v.wish, 312 * U)];
    lines.forEach((t, i) => c.fillText(t, 20 * U, 17 * U + lh * i + lh * .5 + px * .35));
    return e;
  }
  async function back(v) {
    const logo = await load('assets/logo.webp'), [e, c] = canvas(), K = CW / 340, x = 20 * K, w = 300 * K;
    c.fillStyle = '#FFFCF7'; c.fillRect(0, 0, CW, CH); c.fillStyle = '#1A1518';
    let ts = 27; do { font(c, ts * K); ts--; } while (c.measureText(v.backT).width > 196 * K && ts > 14);
    c.fillText(v.backT, x, 42 * K);
    c.drawImage(logo, CW - 110 * K, 18 * K, 92 * K, 92 * K * logo.height / logo.width);
    const rows = [['Коронная фраза', v.bPhrase], ['Лучший день', v.bPlace], ['Спасало в трудный день', v.bItem], ['Окрепла суперсила', v.bPower], ['Рядом', v.bMate], ['План на 2027', v.bPlan], ['Берём с собой', v.bTake], ['Себе через год', v.bLetter]];
    font(c, 16 * K); const set = rows.map((r) => wrap(c, r[1], w));
    const extra = set.reduce((n, l) => n + l.length - 1, 0) * 18.4, step = Math.min(50, (482 - 58 - 14 - extra) / 8);
    let y = 58 * K;
    rows.forEach((r, i) => {
      c.fillStyle = 'rgba(26,21,24,.16)'; c.fillRect(x, y, w, K);
      c.fillStyle = '#6A5F63'; font(c, 12 * K); c.fillText(r[0], x, y + 18.5 * K);
      c.fillStyle = '#1A1518'; font(c, 16 * K); set[i].forEach((t, n) => c.fillText(t, x, y + (37 + 18.4 * n) * K));
      y += (step + 18.4 * (set[i].length - 1)) * K;
    });
    return e;
  }
  const blob = (e, t, q) => new Promise((ok, no) => e.toBlob((b) => b ? ok(b) : no(Error('blob')), t, q));
  function spread(a, b) { const e = document.createElement('canvas'); e.width = CW * 2; e.height = CH; const c = e.getContext('2d'); c.drawImage(a, 0, 0); c.drawImage(b, CW, 0); a.width = b.width = 0; return e; }
  async function pdf(sheet) {
    const jpg = [new Uint8Array(await (await blob(sheet, 'image/jpeg', .94)).arrayBuffer())];
    const enc = new TextEncoder(), parts = [], off = []; let len = 0;
    const add = (d) => { d = typeof d === 'string' ? enc.encode(d) : d; parts.push(d); len += d.length; };
    const obj = (n, ...d) => { off[n] = len; add(n + ' 0 obj\n'); d.forEach(add); add('\nendobj\n'); };
    add('%PDF-1.4\n'); obj(1, '<</Type/Catalog/Pages 2 0 R>>'); obj(2, '<</Type/Pages/Kids[3 0 R]/Count 1>>');
    jpg.forEach((j, i) => {
      const n = 3 + i * 3, draw = 'q 595.28 0 0 419.53 0 0 cm /I Do Q';
      obj(n, '<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 419.53]/Resources<</XObject<</I ' + (n + 1) + ' 0 R>>>>/Contents ' + (n + 2) + ' 0 R>>');
      obj(n + 1, '<</Type/XObject/Subtype/Image/Width ' + CW * 2 + '/Height ' + CH + '/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ' + j.length + '>>\nstream\n', j, '\nendstream');
      obj(n + 2, '<</Length ' + draw.length + '>>\nstream\n' + draw + '\nendstream');
    });
    const at = len; add('xref\n0 6\n0000000000 65535 f \n' + off.slice(1).map((o) => String(o).padStart(10, '0') + ' 00000 n \n').join('') + 'trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n' + at + '\n%%EOF');
    return new Blob(parts, { type: 'application/pdf' });
  }
  let key = '', job = null, timer = 0;
  const now = () => { const s = Object.assign({}, LOR.app.state); delete s.back; delete s.tab; return JSON.stringify(s); };
  function make() {
    const k = now(); if (k === key && job) return job; key = k; const v = LOR.v;
    job = (async () => {
      try { await Promise.all(["500 40px 'Golos Text'"].flatMap((f) => [document.fonts.load(f, 'Привет'), document.fonts.load(f, '2027 «»')])); } catch (e) {}
      const sheet = spread(await face(v), await back(v));
      return { png: await blob(sheet, 'image/png'), pdf: await pdf(sheet) };
    })();
    job.catch(() => { key = ''; }); return job;
  }
  LOR.prepare = () => { clearTimeout(timer); timer = setTimeout(() => make().catch(() => {}), 500); };
  const box = document.getElementById('saved');
  function note(text, img) {
    box.innerHTML = '<p></p>' + (img ? '<img alt="Твоя открытка">' : '') + '<button type="button">Закрыть</button>';
    box.firstChild.textContent = text; if (img) box.querySelector('img').src = img;
    box.querySelector('button').onclick = () => { box.hidden = true; box.innerHTML = ''; }; box.hidden = false; box.querySelector('button').focus();
  }
  let busy = false;
  LOR.save = async (kind) => {
    if (busy) return; busy = true;
    try {
      const r = await make(), S = LOR.app.state, who = (S.name || '').trim().replace(/[\\/:*?"<>|.]/g, '');
      const b = r[kind], file = 'Открытка' + (who ? ' ' + who : '') + '.' + kind;
      const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), touch = matchMedia('(pointer: coarse)').matches;
      const pic = () => URL.createObjectURL(r.png);
      if (ios && navigator.canShare) {
        const f = new File([b], file, { type: b.type });
        if (navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
      }
      if (ios) { note('Удерживай картинку пальцем и выбери «Сохранить в Фото»', pic()); return; }
      const u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = file; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000);
      if (touch) note('Открытка сохраняется в загрузки. Если файла там нет, удерживай картинку пальцем и сохрани её или открой ссылку в Chrome', pic());
    } catch (e) { note('Не получилось собрать открытку. Проверь интернет и нажми ещё раз'); }
    finally { busy = false; }
  };
})();
