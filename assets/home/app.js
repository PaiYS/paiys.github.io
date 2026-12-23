/* Homepage interactions. All content comes from data.js, which _plugins/home_data.rb generates. */
(function () {
  'use strict';
  const D = window.SITE_DATA, P = D.publications;
  const $ = s => document.querySelector(s);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = () => innerWidth <= 960;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const count = (n, one) => n + ' ' + one + (n === 1 ? '' : 's');
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const button = (cls, html, fn) => { const b = el('button', cls, html); b.type = 'button'; if (fn) b.addEventListener('click', fn); return b; };
  const press = (b, on) => b.setAttribute('aria-pressed', on ? 'true' : 'false');
  const go = sel => $(sel).scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
  const ACC = ['var(--sky)', 'var(--sun)', 'var(--leaf)', 'var(--coral)'];

  /* ---------- theme, menu, brand ---------- */
  const root = document.documentElement;
  function themeLabel() { $('#theme').setAttribute('aria-label', root.dataset.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'); }
  $('#theme').addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('paiTheme', root.dataset.theme); } catch (e) {}
    themeLabel();
  });
  themeLabel();

  function menu(open) {
    $('#menu').classList.toggle('open', open);
    $('#burger').setAttribute('aria-expanded', open);
    $('#burger').setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  $('#burger').addEventListener('click', () => menu(!$('#menu').classList.contains('open')));
  $('#menu').addEventListener('click', e => { if (e.target.closest('a')) menu(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); });

  $('#brand').addEventListener('click', e => {
    scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
    if (calm) return;
    const r = e.currentTarget.getBoundingClientRect();
    ['π', '🥧', '3', '.', '1', '4', '1', '5', '9', 'π', '🥧', '2', '6'].forEach((t, i) => {
      const s = el('div', 'slice', t); document.body.append(s);
      const x = r.left + 30, y = r.bottom, dx = 40 + Math.random() * innerWidth * .6, up = Math.random() * 60;
      s.animate([{ transform: `translate(${x}px,${y}px)` }, { transform: `translate(${x + dx * .5}px,${y + up}px) rotate(200deg)`, offset: .4 },
        { transform: `translate(${x + dx}px,${innerHeight + 60}px) rotate(560deg)` }], { duration: 1500 + i * 60, easing: 'ease-in' }).onfinish = () => s.remove();
    });
  });

  const spy = new IntersectionObserver(es => es.forEach(e => {
    const a = $('#menu a[href="#' + e.target.id + '"]'); if (a) a.classList.toggle('here', e.isIntersecting);
  }), { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('main section[id]').forEach(s => spy.observe(s));

  /* ---------- hero: the reality to virtuality slider ---------- */
  const cv = $('#portrait'), cx = cv.getContext('2d'), layer = document.createElement('canvas'), face = new Image(), avatar = new Image();
  const NOTES = [[12, 'Reality. Just me and a camera.'], [45, 'Augmented reality. Same world, a few extra layers.'],
    [80, 'Augmented virtuality. Mostly digital, still recognisably me.'], [101, 'Virtual reality. Hello from the other side.']];
  function drawPortrait() {
    if (!face.complete || !face.naturalWidth) return;
    const v = +$('#reality').value, W = cv.width, ease = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
    cx.drawImage(face, 0, 0, W, W);
    if (v > 0 && avatar.complete && avatar.naturalWidth) {
      // The two pictures line up, so this is a plain fade. The world around me turns virtual first, my face last.
      const lx = layer.getContext('2d'), mask = lx.createRadialGradient(W * .5, W * .42, W * .14, W * .5, W * .42, W * .46);
      layer.width = layer.height = W; lx.drawImage(avatar, 0, 0, W, W);
      mask.addColorStop(0, `rgba(0,0,0,${ease((v - 30) / 70)})`); mask.addColorStop(1, `rgba(0,0,0,${ease(v / 70)})`);
      lx.globalCompositeOperation = 'destination-in'; lx.fillStyle = mask; lx.fillRect(0, 0, W, W);
      cx.drawImage(layer, 0, 0);
    }
    const k = 50 * (1 - v / 100), b = [k * .9, k * 1.1, k * 1.05, k * .85].map(x => Math.min(50, x + 5) + '%').join(' ');
    cv.style.borderRadius = b;
    $('#stage').classList.toggle('on', v >= 12 && v < 80);
    const note = NOTES.find(x => v < x[0])[1];
    if ($('#realityNote').textContent !== note) $('#realityNote').textContent = note;
  }
  face.onload = avatar.onload = drawPortrait; face.src = '/assets/home/thumbs/portrait.webp'; avatar.src = '/assets/home/thumbs/avatar.webp';
  $('#reality').addEventListener('input', drawPortrait);

  /* ---------- about, news ---------- */
  $('#bio').innerHTML = D.bio.map(p => '<p>' + p + '</p>').join('');
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const reel = $('#reel'); reel.innerHTML = '';
  D.news.forEach(n => {
    const [y, m, d] = n.date.split('-').map(Number), li = el('li', '', `<time datetime="${n.date}">${d} ${MON[m - 1]} ${y}</time>${n.html}`);
    li.dataset.year = y; reel.append(li);
  });
  const slide = x => reel.scrollTo({ left: x, behavior: calm ? 'auto' : 'smooth' });
  [...new Set(D.news.map(n => n.date.slice(0, 4)))].forEach(y => $('#newsYears').append(button('chip', y, () => {
    slide(reel.querySelector(`[data-year="${y}"]`).offsetLeft - reel.firstElementChild.offsetLeft);
  })));
  $('#newsPrev').addEventListener('click', () => slide(reel.scrollLeft - reel.clientWidth * .7));
  $('#newsNext').addEventListener('click', () => slide(reel.scrollLeft + reel.clientWidth * .7));

  /* ---------- floating balls ---------- */
  // items: {id, label, n, color, weight, img}. Lays out before painting, so it never needs animation frames to be usable.
  function pack(box, items, opt) {
    const W = box.clientWidth, H = box.clientHeight, sum = d3.sum(items, d => d.weight * d.weight) * Math.PI;
    const f = Math.sqrt(opt.fill * W * H / sum), max = Math.min(W, H) * .21;
    items.forEach((d, i) => {
      d.r = d.fixedR || Math.max(opt.min, Math.min(max, d.weight * f));
      const a = i * 2.4; d.x = W / 2 + Math.cos(a) * (40 + i * 6) * W / H; d.y = H / 2 + Math.sin(a) * (40 + i * 6);
      if (d.pin) { d.fx = W / 2; d.fy = H / 2; }
    });
    const clamp = () => items.forEach(d => { d.x = Math.max(d.r + 4, Math.min(W - d.r - 4, d.x)); d.y = Math.max(d.r + 6, Math.min(H - d.r - 6, d.y)); });
    const sim = d3.forceSimulation(items).velocityDecay(.35)
      .force('x', d3.forceX(W / 2).strength(.045 * Math.min(1, H / W))).force('y', d3.forceY(H / 2).strength(.045 * Math.min(1, W / H)))
      .force('c', d3.forceCollide(d => d.r + opt.gap).iterations(4)).force('q', d3.forceManyBody().strength(-opt.push)).stop();
    if (opt.links) sim.force('l', d3.forceLink(opt.links).id(d => d.id).distance(l => l.source.r + l.target.r + 24).strength(l => Math.min(.12, l.n * .012)));
    for (let i = 0; i < 320; i++) { sim.tick(); clamp(); }
    const place = () => { clamp(); items.forEach(d => { d.el.style.transform = `translate(${d.x - d.r}px,${d.y - d.r}px)`; }); opt.moved && opt.moved(); };
    items.forEach((d, i) => {
      const longest = Math.max(...d.label.split(' ').map(w => w.length)), words = d.label.split(' ').length;
      const fs = Math.min(23, d.r * 1.6 / (longest * .56), d.r * 1.35 / ((words + 1) * 1.08));
      const b = d.el = button('ball' + (d.pin ? ' me' : ''), d.img ? `<img src="${d.img}" alt="">` : `<span style="--c:${d.color};font-size:${Math.max(10.5, fs).toFixed(1)}px;animation-delay:-${i * .7}s"><i>${esc(d.label)}</i><small>${d.n}</small></span>`);
      b.style.width = b.style.height = d.r * 2 + 'px';
      b.setAttribute('aria-label', opt.aria(d)); press(b, false);
      let from = null, dragged = false;
      b.addEventListener('pointerdown', e => { dragged = false; if (e.pointerType === 'mouse' && e.button === 0) from = [e.clientX, e.clientY, d.x, d.y]; });
      const move = e => {
        if (!from) return;
        const dx = e.clientX - from[0], dy = e.clientY - from[1];
        if (!dragged && Math.hypot(dx, dy) < 6) return;
        if (!dragged) { dragged = true; sim.alphaTarget(.25).restart(); }
        d.fx = from[2] + dx; d.fy = from[3] + dy;
      };
      const up = () => { if (!from) return; from = null; if (dragged) { sim.alphaTarget(0); if (!d.pin) d.fx = d.fy = null; } };
      addEventListener('pointermove', move, { signal: opt.signal }); addEventListener('pointerup', up, { signal: opt.signal });
      b.addEventListener('dragstart', e => e.preventDefault());
      b.addEventListener('click', () => { if (dragged) { dragged = false; return; } opt.pick(d); });
      box.append(b);
    });
    sim.on('tick', place); place();
    return sim;
  }
  function whenResized(box, fn) {
    let w = box.clientWidth, t;
    new ResizeObserver(() => { if (Math.abs(box.clientWidth - w) < 8) return; w = box.clientWidth; clearTimeout(t); t = setTimeout(fn, 150); }).observe(box);
  }

  /* ---------- publications ---------- */
  const F = { topics: new Set(), q: '', year: '', selected: false, person: '', shown: 8 };
  const match = (p, skip) => (skip || [...F.topics].every(t => p.topics.includes(t))) && (!F.year || p.year === +F.year) && (!F.selected || p.selected) &&
    (!F.person || p.people.includes(F.person)) && (!F.q || F.q.split(/\s+/).every(w => p.hay.includes(w)));
  P.forEach(p => { p.hay = [p.title, p.authors.join(' '), p.people.join(' '), p.venue, p.series, p.year, p.topics.join(' ')].join(' ').toLowerCase(); });
  let topicBalls = [], topicRun;
  function drawTopics() {
    if (topicRun) topicRun.abort(); topicRun = new AbortController();
    const box = $('#bubbles'); box.innerHTML = '';
    topicBalls = D.topics.map((t, i) => ({ id: t, label: t, n: P.filter(p => p.topics.includes(t)).length, color: ACC[i % 4] }));
    topicBalls.forEach(d => { d.weight = Math.sqrt(d.n + 9); });
    pack(box, topicBalls, { fill: small() ? .6 : .54, min: 38, gap: 5, push: 4, signal: topicRun.signal,
      aria: d => `${d.label}, ${count(d.n, 'paper')}`,
      pick: d => { F.topics.has(d.id) ? F.topics.delete(d.id) : F.topics.add(d.id); F.shown = 8; list(); if (innerWidth <= 960 && F.topics.size) go('.pub-side'); } });
    list();
  }
  function setOnly(o) { F.topics = new Set(o.topic ? [o.topic] : []); F.person = o.person || ''; F.q = ''; F.year = ''; F.selected = false; F.shown = 8; $('#q').value = ''; $('#year').value = ''; list(); go(small() ? '.pub-side' : '#publications'); }
  const paperLink = p => p.html || (p.pdf ? '/assets/pdf/' + encodeURI(p.pdf) : '');

  function list() {
    const hits = P.filter(p => match(p));
    topicBalls.forEach(d => {
      const n = hits.filter(p => p.topics.includes(d.id)).length;
      press(d.el, F.topics.has(d.id)); d.el.classList.toggle('dim', !n);
      const s = d.el.querySelector('small'); if (s) s.textContent = n;
    });
    press($('#selected'), F.selected);
    const st = $('#pubStatus'); st.innerHTML = '';
    st.append(el('span', '', hits.length === P.length ? `All ${P.length} papers, newest first` : count(hits.length, 'paper')));
    const chip = (label, off) => st.append(button('chip', `${esc(label)} ×`, () => { off(); F.shown = 8; list(); }));
    F.topics.forEach(t => chip(t, () => F.topics.delete(t)));
    if (F.person) chip('with ' + F.person, () => { F.person = ''; });
    if (hits.length !== P.length) st.append(button('chip', 'Clear all', () => { F.topics.clear(); F.person = F.q = F.year = ''; F.selected = false; $('#q').value = ''; $('#year').value = ''; F.shown = 8; list(); }));
    const ol = $('#publist'); ol.innerHTML = '';
    if (!hits.length) ol.append(el('li', 'pub noimg', '<p>No papers match all of that. Remove a filter to see more.</p>'));
    hits.slice(0, F.shown).forEach(p => ol.append(card(p)));
    $('#more').hidden = hits.length <= F.shown; $('#more').style.display = hits.length <= F.shown ? 'none' : '';
    $('#more').textContent = `Show more papers (${hits.length - F.shown} left)`;
  }
  function card(p) {
    const li = el('li', 'pub' + (p.img ? '' : ' noimg'));
    li.innerHTML = (p.img ? `<img src="${esc(p.img)}" alt="" loading="lazy">` : '') + `<div><h3>${esc(p.title)}</h3>
      <p>${p.authors.map(a => a === 'Yun Suen Pai' ? '<b>Yun Suen Pai</b>' : esc(a)).join(', ')}</p>
      <p><b>${p.year}</b>${p.venue ? ' · ' + esc(p.venue) : ''}${p.vol ? ', ' + esc(p.vol) : ''}</p><div class="acts"></div></div>`;
    const acts = li.querySelector('.acts');
    const link = (t, h) => { const a = el('a', 'btn', t); a.href = h; a.target = '_blank'; a.rel = 'noopener'; acts.append(a); };
    const extra = (t, tag, txt) => { const b = button('btn', t, () => {
      const was = li.querySelector('.extra'), same = was && was.dataset.t === t; if (was) was.remove();
      acts.querySelectorAll('[aria-expanded]').forEach(x => x.setAttribute('aria-expanded', 'false'));
      if (!same) { const x = el(tag, 'extra'); x.textContent = txt; x.dataset.t = t; li.append(x); b.setAttribute('aria-expanded', 'true'); }
    }); b.setAttribute('aria-expanded', 'false'); acts.append(b); };
    if (p.html) link('Paper', p.html);
    if (p.pdf) link('PDF', '/assets/pdf/' + encodeURI(p.pdf));
    if (p.project != null) acts.append(button('btn', 'Video', () => openProject(p.project)));
    if (p.abstract) extra('Abstract', 'div', p.abstract);
    extra('BibTeX', 'pre', p.bib);
    return li;
  }
  $('#year').innerHTML = '<option value="">All years</option>' + [...new Set(P.map(p => p.year))].map(y => `<option>${y}</option>`).join('');
  $('#q').addEventListener('input', e => { F.q = e.target.value.trim().toLowerCase(); F.shown = 8; list(); });
  $('#year').addEventListener('change', e => { F.year = e.target.value; F.shown = 8; list(); });
  $('#selected').addEventListener('click', () => { F.selected = !F.selected; F.shown = 8; list(); });
  $('#more').addEventListener('click', () => { F.shown += 12; list(); });
  document.querySelectorAll('.verbs button').forEach(b => b.addEventListener('click', () => setOnly({ topic: b.dataset.topic })));

  /* ---------- projects ---------- */
  const J = D.projects, dlg = $('#dlg'); let cur = 0, all = false;
  function projects() {
    const g = $('#grid'); g.innerHTML = '';
    const first = small() ? 6 : 15;
    J.slice(0, all ? J.length : first).forEach((p, i) => g.append(button('proj', `<img src="${esc(p.img)}" alt="" loading="lazy"><span><b>${esc(p.title)}</b><small>${esc(p.desc)}</small></span>`, () => openProject(i))));
    $('#allProjects').textContent = all ? 'Show fewer' : `Show all ${J.length} projects`;
  }
  $('#allProjects').addEventListener('click', () => { all = !all; projects(); if (!all) go('#projects'); });
  function openProject(i) {
    cur = (i + J.length) % J.length; const p = J[cur];
    $('#dlgBody').innerHTML = `<h3 id="dlgTitle">${esc(p.title)}</h3><p class="d">${esc(p.desc)}</p>
      ${p.video ? `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(p.video)}" title="Video: ${esc(p.title)}" allow="fullscreen; picture-in-picture" allowfullscreen></iframe>` : ''}
      ${p.body.map(b => `<p class="b">${esc(b)}</p>`).join('')}
      <div class="chips"><a class="btn big loud" href="/assets/pdf/${encodeURI(p.pdf)}" target="_blank" rel="noopener">Read the paper</a>
      ${p.video ? `<a class="btn big" href="https://www.youtube.com/watch?v=${encodeURIComponent(p.video)}" target="_blank" rel="noopener">Watch on YouTube</a>` : ''}</div>`;
    if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0;
    history.replaceState(null, '', '#project-' + p.slug);
  }
  $('#dlgPrev').addEventListener('click', () => openProject(cur - 1));
  $('#dlgNext').addEventListener('click', () => openProject(cur + 1));
  $('#dlgClose').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', () => { $('#dlgBody').innerHTML = ''; history.replaceState(null, '', location.pathname + location.search); });
  const fromLink = () => { const i = J.findIndex(p => '#project-' + p.slug === location.hash); if (i >= 0) openProject(i); };
  addEventListener('hashchange', fromLink);
  $('#surprise').addEventListener('click', () => { let i; do i = Math.floor(Math.random() * J.length); while (i === cur); openProject(i); });
  projects();

  /* ---------- people ---------- */
  const who = new Map();
  P.forEach(p => p.people.forEach(n => { if (!who.has(n)) who.set(n, []); who.get(n).push(p); }));
  const ERAS = [[2017, '2014 to 2017', ACC[2]], [2020, '2018 to 2020', ACC[0]], [2023, '2021 to 2023', ACC[1]], [9999, '2024 onwards', ACC[3]]];
  const firstYear = n => d3.min(who.get(n), p => p.year), era = n => ERAS.find(e => firstYear(n) <= e[0]);
  $('#peopleIntro').textContent = `The ${who.size} people I have written papers with. Bigger circles mean more papers together, and lines join people who also wrote with each other.`;
  $('#legend').innerHTML = '<b>First paper together</b>' + ERAS.map(e => `<span><i style="background:${e[2]}"></i>${e[1]}</span>`).join('');
  $('#names').innerHTML = [...who.keys()].sort().map(n => `<option value="${esc(n)}">`).join('');
  let least = small() ? 5 : 3, person = null, balls = [], links = [], netRun;
  function mates(n) { const m = new Map(); who.get(n).forEach(p => p.people.forEach(x => { if (x !== n) m.set(x, (m.get(x) || 0) + 1); })); return [...m].sort((a, b) => b[1] - a[1]); }
  function drawNet() {
    if (netRun) netRun.abort(); netRun = new AbortController();
    const box = $('#net'); box.innerHTML = '';
    const ids = [...who.keys()].filter(n => who.get(n).length >= least).sort((a, b) => who.get(b).length - who.get(a).length), set = new Set(ids);
    balls = ids.map(n => ({ id: n, label: n, n: who.get(n).length, weight: Math.sqrt(who.get(n).length + 2), color: era(n)[2] }));
    const R = Math.min(box.clientWidth, box.clientHeight) * .095;
    balls.unshift({ id: '', label: 'Yun Suen Pai', n: P.length, weight: 1, fixedR: Math.max(44, R), pin: true, img: '/assets/home/thumbs/portrait.webp' });
    const pairs = new Map();
    P.forEach(p => { const s = p.people.filter(n => set.has(n)); s.forEach((a, i) => s.slice(i + 1).forEach(b => { const k = [a, b].sort().join('|'); pairs.set(k, (pairs.get(k) || 0) + 1); })); });
    links = [...pairs].filter(x => x[1] > 1).map(([k, n]) => { const [source, target] = k.split('|'); return { source, target, n }; });
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); box.append(svg);
    links.forEach(l => { l.line = document.createElementNS('http://www.w3.org/2000/svg', 'line'); l.line.setAttribute('stroke-width', Math.min(9, 1 + l.n * .6)); svg.append(l.line); });
    pack(box, balls, { fill: small() ? .5 : .4, min: small() ? 31 : 33, gap: small() ? 4 : 7, push: small() ? 5 : 30, links, signal: netRun.signal,
      aria: d => d.id ? `${d.label}, ${count(d.n, 'shared paper')}` : 'Yun Suen Pai, show everyone', pick: d => pickPerson(d.id),
      moved: () => links.forEach(l => { l.line.setAttribute('x1', l.source.x); l.line.setAttribute('y1', l.source.y); l.line.setAttribute('x2', l.target.x); l.line.setAttribute('y2', l.target.y); }) });
    [...$('#minShared').children].forEach(b => press(b, +b.dataset.n === least));
    light();
  }
  function light() {
    const near = person ? new Set(mates(person).map(m => m[0]).concat(person)) : null;
    balls.forEach(d => { press(d.el, !!d.id && d.id === person); d.el.classList.toggle('dim', !!(near && d.id && !near.has(d.id))); });
    links.forEach(l => { const on = person && (l.source.id === person || l.target.id === person); l.line.setAttribute('class', !person ? '' : on ? 'lit' : 'dim'); });
  }
  const mini = p => `<li class="p"><a href="${esc(paperLink(p) || '#publications')}" target="_blank" rel="noopener">${esc(p.title)}</a><small>${p.year}${p.series ? ', ' + esc(p.series) : ''}</small></li>`;
  function pickPerson(n) {
    person = n && n !== person ? n : null; light();
    const box = $('#personPanel'); box.innerHTML = ''; box.scrollTop = 0;
    if (!person) {
      box.append(el('h3', '', 'Pick someone'), el('p', '', 'Tap a circle to see what we made together and who else they work with. With a mouse you can also fling the circles around.'), el('h4', '', 'Most papers together'));
      const c = el('div', 'chips'); [...who].sort((a, b) => b[1].length - a[1].length).slice(0, 8).forEach(([m, l]) => c.append(button('chip', `${esc(m)} ${l.length}`, () => pickPerson(m)))); box.append(c); return;
    }
    const papers = who.get(person), ms = mates(person);
    box.append(el('h3', '', esc(person)), el('p', '', `${count(papers.length, 'paper')} together, first in ${firstYear(person)}.`), button('btn', 'Show in publications', () => setOnly({ person: n })), el('h4', '', 'Papers'), el('ol', '', papers.map(mini).join('')));
    if (ms.length) { box.append(el('h4', '', 'Also on those papers')); const c = el('div', 'chips'); ms.slice(0, 14).forEach(([m]) => c.append(button('chip', esc(m), () => pickPerson(m)))); box.append(c); }
    if (small()) box.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
  }
  [2, 3, 5, 10].forEach(n => { const b = button('', n + '+', () => { least = n; drawNet(); }); b.dataset.n = n; b.setAttribute('aria-label', `${n} or more shared papers`); $('#minShared').append(b); });
  $('#findPerson').addEventListener('input', e => { const v = e.target.value.trim().toLowerCase(), hit = [...who.keys()].find(n => n.toLowerCase() === v); if (hit && hit !== person) pickPerson(hit); });

  /* ---------- places ---------- */
  const towns = d3.groups(P.filter(p => p.kind === 'city'), p => p.city).map(([city, papers]) => ({ city, papers, ll: [D.cities[city][1], D.cities[city][0]] }));
  const REGION = { World: null, 'Asia Pacific': [[94, 50], [187, small() ? -60 : -47]], Europe: [[-8, 60], [30, 36]], Americas: [[-162, 56], [-70, 12]] };
  const map = $('#map'), svg = d3.select('#map > svg'), gLand = svg.append('g'), gStem = svg.append('g');
  const home = { city: 'Auckland, New Zealand', ll: [174.76, -36.85], home: true }, marks = towns.concat(home);
  // eye is what the map looks at: the longitude and latitude in the middle, and the zoom. Longitude wraps, so the world can spin forever.
  let region = 'World', eye = { lon: 155, lat: 12, k: 1 }, unit = 1, middle = 12, proj, town = null, land = null, borders = null, flight = null;
  const outline = gLand.append('path').attr('class', 'land'), lines = gLand.append('path').attr('class', 'borders');
  const clampTo = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const flat = lon => d3.geoNaturalEarth1().rotate([-lon, 0]);
  function fit() {
    const W = map.clientWidth, H = map.clientHeight;
    const p = flat(155).fitExtent([[10, 10], [W - 10, H - (small() ? 56 : 10)]], { type: 'MultiPoint', coordinates: d3.range(-180, 180, 10).flatMap(l => [[l, -48], [l, 72]]) });
    unit = p.scale(); middle = p.invert([W / 2, H / 2])[1];
    if (region) look(region, true); else { draw(); layout(); }
  }
  function draw() {
    const W = map.clientWidth, H = map.clientHeight;
    proj = flat(eye.lon).scale(unit * eye.k).translate([W / 2, 0]);
    proj.translate([W / 2, H / 2 - proj([eye.lon, eye.lat])[1]]);
    if (land) { const path = d3.geoPath(proj); outline.attr('d', path(land)); lines.attr('d', path(borders)); }
    marks.forEach(t => { const p = proj(t.ll); t.tx = p[0]; t.ty = p[1]; t.out = t.tx < 4 || t.tx > W - 4 || t.ty < 4 || t.ty > H - 4; });
  }
  function look(name, now) {
    region = name; const b = REGION[name]; let to = { lon: 155, lat: middle, k: 1 };   // Pacific in the middle, New Zealand not cut off
    if (b) {
      const lon = (b[0][0] + b[1][0]) / 2, p = flat(lon).scale(unit).translate([0, 0]);
      const pts = [[b[0][0], b[0][1]], [b[1][0], b[1][1]], [b[0][0], b[1][1]], [b[1][0], b[0][1]]].map(p), xs = d3.extent(pts, p => p[0]), ys = d3.extent(pts, p => p[1]);
      to = { lon, lat: p.invert([0, (ys[0] + ys[1]) / 2])[1], k: Math.min(map.clientWidth / (xs[1] - xs[0]), map.clientHeight / (ys[1] - ys[0])) * .9 };
    }
    pressRegion(); fly(to, now);
  }
  function pressRegion() { [...$('#regions').children].forEach(x => press(x, x.textContent === region)); }
  function stopFlight() { if (flight) flight.stop(); flight = null; map.classList.remove('moving'); }
  function fly(to, now) {
    stopFlight();
    if (now || calm) { eye = to; draw(); layout(); return; }
    const from = eye, turn = (to.lon - from.lon + 540) % 360 - 180;   // the short way round
    map.classList.add('moving');
    flight = d3.timer(ms => {
      const u = Math.min(1, ms / 700), q = d3.easeCubicInOut(u);
      eye = { lon: from.lon + turn * q, lat: from.lat + (to.lat - from.lat) * q, k: from.k + (to.k - from.k) * q };
      draw(); follow();
      if (u === 1) { stopFlight(); eye = to; draw(); layout(); }
    });
  }
  // On small screens, cities too close to tell apart share the pin of the biggest one. Tapping it zooms in until they separate.
  const CLOSE = 290, NEAREST = 14;
  const pinSize = t => t.home ? (small() ? 21 : 24) : small() ? 17 + Math.sqrt(t.sum) * 2.4 : 25 + Math.sqrt(t.sum) * 3;
  function gather() {
    const leads = [];
    towns.forEach(t => { t.into = null; t.with = [t]; t.sum = t.papers.length; });
    if (small() && unit * eye.k < CLOSE) [...towns].sort((a, b) => a.out - b.out || b.sum - a.sum).forEach(t => {
      const l = leads.find(l => Math.hypot(l.tx - t.tx, l.ty - t.ty) < (pinSize(l) + pinSize(t)) * .85);
      if (l) { t.into = l; l.with.push(t); l.sum += t.sum; } else leads.push(t);
    });
    towns.forEach(t => {
      t.el.firstChild.data = t.sum; t.el.classList.toggle('many', t.with.length > 1);
      t.el.setAttribute('aria-label', t.with.length > 1 ? `${t.with.map(x => x.city.split(',')[0]).join(', ')}, ${count(t.sum, 'paper')}. Zoom in` : `${t.city}, ${count(t.sum, 'paper')}`);
    });
    mark();
  }
  // Highlight the picked city, or the shared pin it is part of.
  function mark() {
    const on = town && (town.into || town);
    marks.forEach(t => {
      press(t.el, t === on); if (t.home) return;
      const name = (t === on ? town : t).city.split(',')[0]; t.el.lastChild.textContent = t.with.length > 1 && t !== on ? `${name} and ${t.with.length - 1} more` : name;
    });
  }
  function zoomTo(group) {
    const at = group.map(t => t.ll), lons = d3.extent(at, l => (l[0] + 360) % 360), lats = d3.extent(at, l => l[1]), xs = d3.extent(group, t => t.tx), ys = d3.extent(group, t => t.ty);
    const grow = Math.min((map.clientWidth - 130) / Math.max(1, xs[1] - xs[0]), (map.clientHeight - 170) / Math.max(1, ys[1] - ys[0]));
    region = null; pressRegion(); fly({ lon: (lons[0] + lons[1]) / 2, lat: (lats[0] + lats[1]) / 2, k: Math.min(NEAREST, eye.k * grow) });
  }
  // Spread the pins so none overlap. Home stays exactly on New Zealand and the others make room.
  function layout(keep) {
    const W = map.clientWidth, H = map.clientHeight, ring = t => t.with && t.with.length > 1 ? 6 : 0, up = t => t.ty - (t.home ? 0 : t.r + 10);
    gather();
    marks.forEach(t => { t.r = pinSize(t); t.x = keep ? t.tx + t.ox : t.tx; t.y = keep ? t.ty + t.oy : up(t); });
    home.fx = home.tx; home.fy = home.ty;
    const vis = marks.filter(t => !t.out && !t.into);
    const sim = d3.forceSimulation(vis).force('x', d3.forceX(t => t.tx).strength(.12)).force('y', d3.forceY(up).strength(.12)).force('c', d3.forceCollide(t => t.r + ring(t) + 3).iterations(6)).stop();
    for (let i = 0; i < 260; i++) { sim.tick(); vis.forEach(t => { const m = t.r + ring(t) + 4; t.x = clampTo(t.x, m, W - m); t.y = clampTo(t.y, m, H - t.r - 30); }); }
    marks.forEach(t => { const free = t.out || t.into; t.ox = free ? 0 : t.x - t.tx; t.oy = free ? up(t) - t.ty : t.y - t.ty; t.el.style.width = t.el.style.height = t.r * 2 + 'px';
      const half = t.el.lastChild.textContent.length * 4.4 + 14, x = t.tx + t.ox; t.el.style.setProperty('--nudge', Math.round(clampTo(x, Math.min(half, W / 2), Math.max(W - half, W / 2)) - x) + 'px'); });
    follow().style('opacity', 0).transition().delay(calm ? 0 : 500).duration(calm ? 0 : 200).style('opacity', 1);
  }
  // Keep every pin with its city while the map moves.
  function follow() {
    marks.forEach(t => { t.x = t.tx + t.ox; t.y = t.ty + t.oy; t.el.classList.toggle('off', !!(t.out || t.into)); t.el.style.transform = `translate(${t.x - t.r}px,${t.y - t.r}px)`; });
    const s = gStem.selectAll('g').data(towns.filter(t => !t.out), t => t.city).join(e => { const g = e.append('g'); g.append('line').attr('class', 'stem'); g.append('circle').attr('class', 'dot').attr('r', 4); return g; });
    s.select('line').attr('x1', t => t.tx).attr('y1', t => t.ty).attr('x2', t => t.into ? t.tx : t.x).attr('y2', t => t.into ? t.ty : t.y); s.select('circle').attr('cx', t => t.tx).attr('cy', t => t.ty);
    return s.interrupt().style('opacity', 1);
  }
  // Drag anywhere, pins included. Sideways spins the world, up and down slides it. On touch, up and down still scrolls the page.
  function moveMap(from, dx, dy) {
    const W = map.clientWidth, H = map.clientHeight, p = from.proj, row = clampTo(p.invert([W / 2, from.y])[1] || 0, -75, 80);
    const perDegree = p([from.eye.lon + 1, row])[0] - W / 2, mid = clampTo(H / 2 - dy, p([from.eye.lon, 75])[1], p([from.eye.lon, -55])[1]);
    const lon = from.eye.lon - dx / perDegree;
    eye = { lon: ((lon + 180) % 360 + 360) % 360 - 180, lat: p.invert([W / 2, mid])[1], k: from.eye.k };
    region = null; pressRegion(); draw();
  }
  let grab = null, slid = false;
  map.addEventListener('pointerdown', e => {
    slid = false; if (!e.isPrimary || e.button !== 0) return;
    const r = map.getBoundingClientRect(); grab = { id: e.pointerId, sx: e.clientX, sy: e.clientY, y: e.clientY - r.top, touch: e.pointerType === 'touch' };
  });
  addEventListener('pointermove', e => {
    if (!grab || e.pointerId !== grab.id) return;
    const dx = e.clientX - grab.sx, dy = e.clientY - grab.sy;
    if (!slid) { if (Math.hypot(dx, dy) < 6) return; slid = true; stopFlight(); grab.eye = eye; grab.proj = proj; map.classList.add('moving'); }
    moveMap(grab, dx, grab.touch ? 0 : dy); follow();
  });
  const drop = () => { if (!grab) return; grab = null; if (slid) { map.classList.remove('moving'); layout(true); setTimeout(() => { slid = false; }); } };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  map.addEventListener('click', e => { if (slid) { slid = false; e.stopPropagation(); e.preventDefault(); } }, true);
  // Two fingers zoom, around the point between them.
  let pinch = null;
  const fingers = e => { const [a, b] = e.touches, r = map.getBoundingClientRect(); return { d: Math.max(20, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)), x: (a.clientX + b.clientX) / 2 - r.left, y: (a.clientY + b.clientY) / 2 - r.top }; };
  map.addEventListener('touchstart', e => {
    if (e.touches.length !== 2) return;
    e.preventDefault(); stopFlight(); stopTour(); grab = null; const f = fingers(e);
    pinch = { d: f.d, k: eye.k, at: proj.invert([f.x, f.y]) }; map.classList.add('moving');
  }, { passive: false });
  map.addEventListener('touchmove', e => {
    if (!pinch || e.touches.length !== 2) return;
    e.preventDefault(); const f = fingers(e);
    eye = { ...eye, k: clampTo(pinch.k * f.d / pinch.d, 1, NEAREST) }; draw();
    const p = proj(pinch.at); moveMap({ eye, proj, y: p[1] }, f.x - p[0], f.y - p[1]); follow();
  }, { passive: false });
  const unpinch = e => { if (!pinch || e.touches.length > 1) return; pinch = null; map.classList.remove('moving'); layout(true); };
  map.addEventListener('touchend', unpinch); map.addEventListener('touchcancel', unpinch);
  map.addEventListener('dragstart', e => e.preventDefault());
  map.addEventListener('keydown', e => {
    const d = { ArrowLeft: [70, 0], ArrowRight: [-70, 0], ArrowUp: [0, 70], ArrowDown: [0, -70] }[e.key]; if (!d || e.target !== map) return;
    e.preventDefault(); stopFlight(); moveMap({ eye, proj, y: map.clientHeight / 2 }, d[0], d[1]); layout(true);
  });
  function panel(title, papers, note) {
    const box = $('#placePanel'); box.scrollTop = 0;
    box.innerHTML = `<h3>${esc(title)}</h3><p>${note ? esc(note) : count(papers.length, 'paper') + '.'}</p>` + d3.groups(papers, p => (p.series || 'Other') + (p.kind === 'journal' ? '' : ' ' + p.year) + (p.planned ? ', planned for ' + p.planned : '')).map(([k, l]) => `<h4>${esc(k)}</h4><ol>${l.map(mini).join('')}</ol>`).join('');
  }
  function pickTown(t, quiet) {
    town = t; mark(); [...$('#offmap').children].forEach(b => press(b, false));
    if (!t) { $('#placePanel').innerHTML = `<h3>Pick a city</h3><p>${count(towns.length, 'city').replace('citys', 'cities')}, ${count(P.filter(p => p.kind === 'city').length, 'paper')}. The number on each pin is how many papers were presented there.${small() ? ' A pin with a double ring holds a few cities. Tap it to zoom in, or pinch the map.' : ''}</p>`; return; }
    if (t.home) $('#placePanel').innerHTML = '<h3>Auckland, New Zealand</h3><p>🏠 Home base. This is where I work, as a Senior Lecturer at the School of Computer Science, University of Auckland, and director of the Inclusive Reality Lab.</p><p><a class="btn" href="https://profiles.auckland.ac.nz/yun-suen-pai/about">University profile</a> <a class="btn" href="https://inclusiverealitylab.org/">Inclusive Reality Lab</a></p>';
    else panel(t.city, t.papers);
    if (small() && !quiet) $('#placePanel').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
  }
  towns.forEach(t => { t.el = button('pin', `${t.papers.length}<b>${esc(t.city.split(',')[0])}</b>`, () => { stopTour(); if (t.with.length > 1) zoomTo(t.with); else pickTown(town === t ? null : t); }); $('#pins').append(t.el); });
  home.el = button('pin home', '<span aria-hidden="true">🏠</span><b>I work here</b>', () => { stopTour(); pickTown(town === home ? null : home); }); home.el.setAttribute('aria-label', 'Auckland, New Zealand, where I work'); $('#pins').append(home.el);
  Object.keys(REGION).forEach(r => $('#regions').append(button('', r, () => { stopTour(); look(r); })));
  [['online', 'Held online', 'These editions went online during the pandemic, so there is no city to pin.'], ['journal', 'Journals', ''], ['thesis', 'Theses', ''], ['unknown', 'Location not confirmed', 'I could not confirm where these were presented.']].forEach(([k, name, note]) => {
    const l = P.filter(p => p.kind === k); if (!l.length) return;
    const b = button('chip', `${name} ${l.length}`, () => { stopTour(); pickTown(null); press(b, true); panel(name, l, note); if (small()) go('#placePanel'); }); press(b, false); $('#offmap').append(b);
  });
  // Tour, in calendar order. Months are the usual ones for each series.
  const MONTH = { 'IEEE VR': 3, 'Augmented Humans': 3, CHI: 5, EuroHaptics: 5.5, ETRA: 6, SIGGRAPH: 8, INTERACT: 8.5, MobileHCI: 9, UbiComp: 9.5, ISMAR: 10, UIST: 10.5, SUI: 10.4, VRST: 11, MUM: 11.5, 'ICAT-EGVE': 11.8, 'SIGGRAPH Asia': 12 };
  const stops = d3.groups(P.filter(p => p.kind === 'city'), p => p.year + '|' + p.series + '|' + p.city).map(([k, l]) => { const [y, s, c] = k.split('|'); return { y: +y, s, t: towns.find(t => t.city === c), n: l.length }; }).sort((a, b) => a.y - b.y || (MONTH[a.s] || 6) - (MONTH[b.s] || 6));
  let tour = null, at = 0;
  function stopTour() { if (!tour) return; clearInterval(tour); tour = null; $('#caption').textContent = ''; $('#tour').textContent = 'Follow the papers'; }
  function step() { if (at >= stops.length) { stopTour(); return; } const s = stops[at++]; $('#caption').textContent = `${s.y}: ${s.s}, ${s.t.city.split(',')[0]}`; pickTown(s.t, true); }
  $('#tour').addEventListener('click', () => { if (tour) return stopTour(); if (region !== 'World') look('World'); at = 0; tour = setInterval(step, 1300); $('#tour').textContent = 'Stop'; step(); });
  d3.json('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json').then(w => { land = topojson.feature(w, w.objects.countries); borders = topojson.mesh(w, w.objects.countries, (a, b) => a !== b); fit(); }).catch(() => { $('#caption').textContent = 'The map outline could not load, the pins still work.'; });

  /* ---------- cv ---------- */
  const one = r => `<div class="row"><div class="y">${esc(r.year || r.name || '')}</div><div>${r.title ? `<h3>${r.title}</h3>` : ''}${r.institution ? `<p>${r.institution}</p>` : ''}${r.value ? `<div>${r.value}</div>` : ''}${(r.description || r.items) ? `<ul>${(r.description || r.items).map(x => `<li>${x}</li>`).join('')}</ul>` : ''}</div></div>`;
  function cvShow(i, focus) {
    [...$('#cvTabs').children].forEach((b, j) => { b.setAttribute('aria-selected', i === j); b.tabIndex = i === j ? 0 : -1; if (i === j) { $('#cvBody').setAttribute('aria-labelledby', b.id); if (focus) b.focus(); const bar = b.parentElement; bar.scrollTo({ left: b.offsetLeft - bar.offsetLeft - 20, behavior: calm ? 'auto' : 'smooth' }); } });
    const s = D.cv[i]; $('#cvBody').innerHTML = `<div class="${s.contents.length > 6 ? 'two' : ''}">${s.contents.map(one).join('')}</div>`;
  }
  D.cv.forEach((s, i) => { const b = button('', esc(s.title), () => cvShow(i)); b.role = 'tab'; b.setAttribute('role', 'tab'); b.id = 'cvt' + i; b.setAttribute('aria-controls', 'cvBody'); $('#cvTabs').append(b); });
  $('#cvTabs').addEventListener('keydown', e => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const n = D.cv.length, i = [...$('#cvTabs').children].indexOf(document.activeElement); cvShow((i + d + n) % n, true); });
  cvShow(small() ? 0 : 2);

  /* ---------- Bambi ---------- */
  const dog = $('#bambi'), lawn = $('#lawn'); let dx = 0, eaten = 0, busy = false, ignored = null;
  const SAYS = {
    pat: ['Much thanks, hooman!', 'Such pats. Very wow.', 'Heckin good scritches!', 'Boop received!', 'Do not stop, hooman', 'Am good girl? Am good girl!', 'Best hooman. 11/10'],
    snack: ['Ooh! Snacc!', 'Heckin yes!', 'Mine mine mine!', 'Zoomies activated!'],
    eat: ['Nom nom. Much thanks, hooman!', 'Such snacc. So yum.', 'Mlem mlem mlem', 'One more? Pretty pls?', '14/10 would nom again', 'Am full. Just kidding.'],
    ignored: ['Gib food please', 'Hooman? Hello?', 'Am smol and hungry', 'Much ignore. So sad.', 'Will do a sit for snacc', 'Did u forget Bambi?', 'One pat? Smol pat?', 'Did a concern. Need treat.']
  }, turn = {};
  const dogTo = x => { dx = x; dog.style.transform = `translateX(${x}px)`; };
  function bark(mood) {
    const w = $('#woof'), i = turn[mood] = (turn[mood] ?? -1) + 1; w.textContent = SAYS[mood][i % SAYS[mood].length];
    const half = w.offsetWidth / 2 + 10; w.style.left = Math.max(half, Math.min(lawn.clientWidth - half, dx + dog.offsetWidth / 2)) - dx + 'px';   // never cut off at the edge
    w.classList.add('on'); clearTimeout(bark.t); bark.t = setTimeout(() => w.classList.remove('on'), 2600);
  }
  // If nobody plays with her while she is on screen, she asks for attention.
  const waitForHooman = () => { clearInterval(ignored); ignored = setInterval(() => { if (!busy && !document.hidden) bark('ignored'); }, 7000); };
  new IntersectionObserver(([e]) => { if (e.isIntersecting) waitForHooman(); else clearInterval(ignored); }, { threshold: .5 }).observe(lawn);
  dogTo(Math.min(innerWidth * .4, innerWidth - 240));
  dog.addEventListener('click', e => { e.stopPropagation(); waitForHooman(); bark('pat'); dog.classList.remove('hop'); void dog.offsetWidth; dog.classList.add('hop'); });
  const throwTreat = e => {
    if (busy || e.target.closest('a')) return; busy = true; waitForHooman();
    const x = e.clientX - lawn.getBoundingClientRect().left, w = dog.offsetWidth, treat = el('span', 'treat', '🦴'); treat.style.left = x + 'px'; lawn.append(treat);
    const left = x < dx + w / 2, to = Math.max(0, Math.min(lawn.clientWidth - w, left ? x - w * .22 : x - w * .78)), ms = calm ? 10 : Math.max(300, Math.abs(to - dx) * 3.2);
    dog.classList.toggle('left', left); dog.classList.add('walk'); dog.style.transitionDuration = ms + 'ms'; dogTo(to); bark('snack');
    setTimeout(() => { dog.classList.remove('walk'); treat.remove(); eaten++; bark('eat'); $('#lawnHint').textContent = `Treats eaten: ${eaten}`; busy = false; }, ms + 60);
  };
  lawn.addEventListener('click', throwTreat); $('.small').addEventListener('click', throwTreat);   // the strip below is grass too

  /* ---------- chatbot nudge, same rules as the live site ---------- */
  (function () {
    const KEY = 'bpNudgeDismissed', n = $('#bp-nudge'); let at = 0;
    try { at = parseInt(localStorage.getItem(KEY), 10) || 0; } catch (e) {}
    if (Date.now() - at < 7 * 864e5) { n.remove(); return; }
    setTimeout(() => n.classList.add('show'), 2000);
    const bye = () => { n.classList.remove('show'); try { localStorage.setItem(KEY, Date.now()); } catch (e) {} setTimeout(() => n.remove(), 400); };
    const open = () => { try { window.botpress.open(); } catch (e) {} bye(); };
    n.addEventListener('click', open);
    n.addEventListener('keydown', e => { if (e.target === n && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(); } });
    n.querySelector('button').addEventListener('click', e => { e.stopPropagation(); bye(); });
  })();

  /* ---------- go ---------- */
  fromLink();
  drawTopics(); drawNet(); pickPerson(null); fit(); pickTown(null);
  whenResized($('#bubbles'), drawTopics); whenResized($('#net'), drawNet); whenResized(map, fit);
})();
