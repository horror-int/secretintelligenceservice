(() => {
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const site = window.SITE || {};
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Recruitment status and optional links, set in config.js */
  const open = site.recruitment === "open";
  $$("[data-when]").forEach(el => { el.hidden = (el.dataset.when === "open") !== open; });
  $$("[data-status]").forEach(el => el.classList.toggle("is-open", open));
  $$("[data-link]").forEach(a => {
    const url = site[a.dataset.link];
    if (url) a.href = url; else (a.closest("[data-optional]") || a).hidden = true;
  });

  /* Header */
  const head = $(".masthead"), menu = $(".menu");
  const solid = () => head.classList.toggle("solid", scrollY > 60);
  addEventListener("scroll", solid, { passive: true }); solid();
  menu.addEventListener("click", () => {
    const now = menu.getAttribute("aria-expanded") !== "true";
    menu.setAttribute("aria-expanded", now); $(".links").classList.toggle("open", now);
  });

  /* Opening sequence, once per visit */
  const root = document.documentElement;
  if (root.classList.contains("intro")) setTimeout(() => root.classList.remove("intro"), 2600);

  /* Purpose statement lights up as it is read */
  const said = $(".statement");
  if (said && !calm) {
    said.innerHTML = said.textContent.trim().split(/\s+/).map(w => `<span>${w}</span>`).join(" ");
    const words = [...said.children];
    const light = () => { const b = said.getBoundingClientRect(), p = (innerHeight * .88 - b.top) / (b.height + innerHeight * .3); words.forEach((w, i) => w.classList.toggle("lit", i / words.length < p)); };
    addEventListener("scroll", light, { passive: true }); light();
  }

  /* Crests turn to face the pointer */
  if (!calm) $$(".tilt").forEach(box => {
    const img = $("img", box), area = box.closest("section, .title"), lim = v => Math.max(-15, Math.min(15, v));
    area.addEventListener("pointermove", e => { if (e.pointerType !== "mouse") return; const b = box.getBoundingClientRect(); img.style.transform = `rotateX(${lim(-(e.clientY - b.top - b.height / 2) / 26)}deg) rotateY(${lim((e.clientX - b.left - b.width / 2) / 26)}deg)`; });
    area.addEventListener("pointerleave", () => { img.style.transform = ""; });
  });

  /* Contents menu follows the section being read */
  const links = $$(".contents a");
  if (links.length) {
    const heads = links.map(a => $(a.hash));
    const spy = () => {
      let i = heads.findLastIndex(h => h.getBoundingClientRect().top < innerHeight * .35);
      if (scrollY + innerHeight >= document.documentElement.scrollHeight - 4) i = heads.length - 1;
      links.forEach((a, n) => n === Math.max(i, 0) ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"));
    };
    addEventListener("scroll", spy, { passive: true }); spy();
  }

  /* Office of Analysis panels */
  const panels = $$(".panel");
  panels.forEach(p => $("button", p).addEventListener("click", () => panels.forEach(q => { q.classList.toggle("on", q === p); $("button", q).setAttribute("aria-expanded", q === p); })));

  /* Withheld entries on the structure chart */
  const note = $(".chart-note"), replies = ["This entry is classified.", "Still classified. Your interest has been noted.", "You are not cleared for this information.", "Asking again will not change the answer."];
  let asked = 0;
  $$(".chart button").forEach(b => b.addEventListener("click", () => {
    note.textContent = replies[Math.min(asked++, replies.length - 1)];
    b.classList.remove("asked"); void b.offsetWidth; b.classList.add("asked");
  }));

  /* Night vision lens: a round window onto a second copy of the picture */
  $$(".stage").forEach(stage => {
    const el = $(".lens", stage), view = $(".lens-view", stage);
    const hero = stage.dataset.lens === "hero", phone = innerWidth <= 800;
    const at = hero ? { x: .2, y: .35 } : { x: .3, y: .2 }, to = hero ? { x: phone ? .58 : .77, y: phone ? .28 : .36 } : { x: phone ? .55 : .42, y: .5 };
    let w, h, r, raf = 0, speed = .03;
    if (calm) Object.assign(at, to);
    const draw = () => {
      const x = at.x * w - r, y = at.y * h - r;
      el.style.transform = `translate3d(${x}px,${y}px,0)`; view.style.transform = `translate3d(${-x}px,${-y}px,0)`;
    };
    const tick = () => {
      at.x += (to.x - at.x) * speed; at.y += (to.y - at.y) * speed; draw();
      raf = Math.hypot(to.x - at.x, to.y - at.y) > .0005 ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => { if (!raf) raf = requestAnimationFrame(tick); };
    new ResizeObserver(() => { w = stage.clientWidth; h = stage.clientHeight; r = el.offsetWidth / 2; view.style.width = w + "px"; view.style.height = h + "px"; draw(); el.classList.add("on"); }).observe(stage);
    const move = e => { const b = stage.getBoundingClientRect(); speed = calm ? 1 : .16; to.x = (e.clientX - b.left) / b.width; to.y = (e.clientY - b.top) / b.height; wake(); };
    stage.addEventListener("pointermove", move); stage.addEventListener("pointerdown", move);
    if (!calm) new IntersectionObserver(([e], io) => { if (e.isIntersecting) { io.disconnect(); setTimeout(wake, root.classList.contains("intro") ? 2100 : 500); } }, { threshold: .35 }).observe(stage);
  });

  /* How intelligence is produced: noise, then links, then a report */
  const canvas = $(".process canvas");
  if (canvas) {
    const ctx = canvas.getContext("2d"), BLUE = "#b1bfff", INK = "#bfccc3";
    let seed = 7;
    const rnd = () => { let t = seed += 0x6D2B79F5; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const hubs = [[.5, .47], [.2, .27], [.78, .22], [.86, .62], [.58, .82], [.17, .7], [.42, .1]];
    const edges = [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [1, 6], [2, 6], [3, 4], [1, 5]];
    const slots = Array.from({ length: 16 }, (_, y) => y === 4 || y === 10 ? 0 : y === 3 || y === 9 || y === 15 ? 13 : 23 + Math.floor(rnd() * 6)).flatMap((n, y) => Array.from({ length: n }, (_, x) => [x, y]));
    const pts = slots.map((s, i) => {
      const k = hubs[i % hubs.length], a = rnd() * 6.283, d = Math.pow(rnd(), 1.7) * .1;
      return { ax: .03 + rnd() * .94, ay: .03 + rnd() * .94, bx: k[0] + Math.cos(a) * d, by: k[1] + Math.sin(a) * d, cx: s[0] / 28, cy: s[1] / 15, row: s[1], lag: rnd() * .35, ph: rnd() * 6.283, r: 1 + rnd() * 1.1, hot: i < 7 };
    });
    const smooth = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
    let W, H, p = 0, goal = 0, last = 0, live = false;
    function paint(time) {
      ctx.clearRect(0, 0, W, H);
      const s = Math.min(W * .84, H * .84), bx = (W - s) / 2, by = (H - s) / 2;
      const dh = Math.min(H * .7, W * .9), dw = dh * .78, dx = (W - dw) / 2, dy = (H - dh) / 2, m = dw * .1;
      const sheet = smooth((p - 1.35) / .5), web = smooth((p - .55) / .4) * (1 - smooth((p - 1.1) / .3));
      if (sheet) { ctx.globalAlpha = sheet; ctx.fillStyle = "#164237"; ctx.strokeStyle = "#4b6b62"; ctx.lineWidth = 1; ctx.beginPath(); ctx.rect(dx - m, dy - m, dw + 2 * m, dh + 2 * m); ctx.fill(); ctx.stroke(); ctx.globalAlpha = 1; }
      if (web) {
        ctx.globalAlpha = web; ctx.strokeStyle = BLUE; ctx.lineWidth = 1.5;
        edges.forEach(([a, b]) => { const x = bx + hubs[a][0] * s, y = by + hubs[a][1] * s; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(mix(x, bx + hubs[b][0] * s, web), mix(y, by + hubs[b][1] * s, web)); ctx.stroke(); });
        ctx.globalAlpha = 1;
      }
      for (const q of pts) {
        const t1 = smooth((p - q.lag) / .65), t2 = smooth((p - 1 - q.lag) / .65), wob = calm ? 0 : (1 - t2) * (1 - t1 * .7) * 5;
        const x = mix(mix(q.ax * W, bx + q.bx * s, t1), dx + q.cx * dw, t2) + Math.sin(time * .5 + q.ph) * wob;
        const y = mix(mix(q.ay * H, by + q.by * s, t1), dy + q.cy * dh, t2) + Math.cos(time * .4 + q.ph * 2) * wob;
        const hot = q.hot ? 1 - t2 : 0, sz = q.r * 2 + hot * 4;
        ctx.fillStyle = hot || ((q.row === 3 || q.row === 9) && t2 > .5) ? BLUE : INK;
        const pw = mix(sz, dw / 28 * .86, t2), ph = mix(sz, 3, t2);
        ctx.beginPath(); ctx.roundRect(x - pw / 2, y - ph / 2, pw, ph, Math.min(pw, ph) / 2 * (1 - t2)); ctx.fill();
        if (hot && t1 < 1) { ctx.globalAlpha = 1 - t1; ctx.strokeStyle = BLUE; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, 12, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; }
      }
    }
    const loop = now => {
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      const d = goal - p; p += Math.sign(d) * Math.min(Math.abs(d), dt * .85);
      paint(now / 1000); if (live) requestAnimationFrame(loop);
    };
    new ResizeObserver(() => { const d = Math.min(devicePixelRatio || 1, 2); W = canvas.clientWidth; H = canvas.clientHeight; canvas.width = W * d; canvas.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); paint(0); }).observe(canvas);
    if (!calm) new IntersectionObserver(([e]) => { if (e.isIntersecting && !live) { live = true; last = performance.now(); requestAnimationFrame(loop); } else if (!e.isIntersecting) live = false; }).observe(canvas);
    const steps = $$(".process button");
    steps.forEach((b, i) => b.addEventListener("click", () => { steps.forEach(o => o.setAttribute("aria-pressed", o === b)); goal = i; if (calm) { p = i; paint(0); } }));
  }

  /* Site search */
  const list = $(".results");
  if (list) {
    const q = (new URLSearchParams(location.search).get("q") || "").trim();
    $$("input[name=q]").forEach(i => { i.value = q; });
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    const hits = words.length ? window.SITE_INDEX.map(d => {
      const t = d.title.toLowerCase(), b = (d.text + " " + d.keys).toLowerCase();
      return { d, s: words.every(w => t.includes(w) || b.includes(w)) ? words.reduce((n, w) => n + (t.includes(w) ? 3 : 1), 0) : 0 };
    }).filter(h => h.s).sort((a, b) => b.s - a.s) : [];
    $(".count").textContent = !q ? "Enter a word or phrase to search this site." : hits.length ? `${hits.length} result${hits.length > 1 ? "s" : ""} for “${q}”` : `No results for “${q}”. Check the spelling, or try a broader word such as “report”.`;
    hits.forEach(({ d }) => { const li = document.createElement("li"), a = document.createElement("a"), p = document.createElement("p"); a.href = d.url; a.textContent = d.title; p.textContent = d.text; li.append(a, p); list.append(li); });
  }
})();
