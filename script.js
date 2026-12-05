/* ============================================================
   Creative ON v3 — script.js (2026-11-12)
   내용은 data/projects.js 와 index.html 에 있다. 여기는 움직임과 조립만 한다.
   ============================================================ */
(function () {
  const S = window.SITE || {}, P = window.PROJECTS || [], A = window.ARCHIVE || [], C = window.CAREER || [];
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const IMG = (n) => `assets/img/${n}.webp`;
  const THUMB = (n) => `assets/img/${n}-t.webp`;
  const WHAT = { festival: "축제", show: "공연 · 콘서트", ceremony: "기념식 · 공식행사", corp: "기업행사" };
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pad = (n) => String(n).padStart(2, "0");
  const bare = (t) => String(t).replace(/^\d{4}\s+/, "");

  /* ---------- nav ---------- */
  const nav = $("#nav"), burger = $("#navBurger");
  burger.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    burger.setAttribute("aria-expanded", open);
    document.body.classList.toggle("is-locked", open);
  });
  const closeMenu = () => { nav.classList.remove("is-open"); burger.setAttribute("aria-expanded", "false"); document.body.classList.remove("is-locked"); };
  $$("#navMenu a").forEach((a) => a.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && nav.classList.contains("is-open")) closeMenu(); });
  addEventListener("resize", () => { if (innerWidth > 900 && nav.classList.contains("is-open")) closeMenu(); });
  const clock = $("#clock");
  const tickClock = () => { const d = new Date(); clock.textContent = `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`; };
  tickClock(); setInterval(tickClock, 1000);

  /* ---------- hero slider ---------- */
  const ORDER = ["parkmusic-2023", "piano-2023", "firework-2019", "wonik-2024", "powerful-2025", "yeongcheon-2025"];
  const heroItems = P.filter((p) => p.hero).sort((a, b) => (ORDER.indexOf(a.id) + 99) % 99 - (ORDER.indexOf(b.id) + 99) % 99).slice(0, 6);
  const slidesEl = $("#heroSlides"), indexEl = $("#heroIndex");
  const DUR = 6000; let cur = 0, timer = 0;
  heroItems.forEach((p, i) => {
    const img = new Image();
    img.className = "hero__slide"; img.alt = `${p.title} 현장`; img.decoding = "async";
    if (i === 0) { img.src = IMG(p.cover); img.fetchPriority = "high"; } else img.dataset.src = IMG(p.cover);
    slidesEl.appendChild(img);
    const li = document.createElement("li"), b = document.createElement("button");
    b.type = "button"; b.setAttribute("aria-label", `${i + 1}번 현장: ${p.title}`); b.style.setProperty("--dur", DUR + "ms");
    b.addEventListener("click", () => { go(i); restart(); });
    li.appendChild(b); indexEl.appendChild(li);
  });
  const slides = $$(".hero__slide"), dots = $$("#heroIndex button");
  function load(i) { const s = slides[i]; if (s && s.dataset.src) { s.src = s.dataset.src; delete s.dataset.src; } }
  function go(i) {
    cur = (i + heroItems.length) % heroItems.length; load(cur); load((cur + 1) % heroItems.length);
    slides.forEach((s, k) => s.classList.toggle("is-active", k === cur));
    dots.forEach((b, k) => { b.classList.remove("is-active"); if (k === cur) { void b.offsetWidth; b.classList.add("is-active"); } });
    const p = heroItems[cur];
    $("#heroNo").textContent = pad(cur + 1);
    $("#heroName").textContent = `${p.client} · ${bare(p.title)}`;
  }
  function restart() { clearInterval(timer); if (!reduce && heroItems.length > 1) timer = setInterval(() => go(cur + 1), DUR); }
  if (heroItems.length) { go(0); restart(); }
  $("#heroCaption").addEventListener("click", () => { location.hash = "p/" + heroItems[cur].id; });
  document.addEventListener("visibilitychange", () => (document.hidden ? clearInterval(timer) : restart()));

  /* ---------- statement: 단어 단위로 쪼개 스크롤에 맞춰 켠다 ---------- */
  const sayTxt = $("#sayTxt"); let words = [];
  if (sayTxt) {
    const split = (node) => [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const f = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((t) => {
          if (!t) return;
          if (/^\s+$/.test(t)) f.appendChild(document.createTextNode(" "));
          else { const s = document.createElement("span"); s.className = "w"; s.textContent = t; f.appendChild(s); }
        });
        n.replaceWith(f);
      } else split(n);
    });
    split(sayTxt); words = $$(".w", sayTxt);
    if (reduce) words.forEach((w) => w.classList.add("on"));
  }

  /* ---------- work cases ---------- */
  const casesEl = $("#cases"); let currentList = P, what = "all";
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); onScroll(); } }), { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
  function renderCases() {
    currentList = P.filter((p) => what === "all" || p.what.includes(what));
    casesEl.innerHTML = currentList.length ? "" : `<p class="cases__empty">이 분류의 사진 사례는 준비 중입니다. 아래 아카이브에서 이력을 확인해 주세요.</p>`;
    currentList.forEach((p, i) => {
      const a = document.createElement("a");
      a.className = "case"; a.href = "#p/" + p.id; a.setAttribute("aria-label", `${p.title} 자세히 보기`);
      a.innerHTML = `
        <figure class="case__media"><img src="${THUMB(p.cover)}" srcset="${THUMB(p.cover)} 760w, ${IMG(p.cover)} 2000w" sizes="(max-width: 860px) 100vw, 66vw" alt="${esc(p.title)} 현장 사진" loading="lazy" decoding="async"></figure>
        <div class="case__body">
          <span class="case__no"><b>CUE ${pad(i + 1)}</b> / ${p.year} · ${esc(p.client)}</span>
          <h3 class="case__hook">${esc(p.hook || p.title)}</h3>
          <p class="case__title">${esc(p.title)}</p>
          <p class="case__meta">${esc(p.role)}</p>
          <span class="case__go">자세히 보기 <i aria-hidden="true">→</i></span>
        </div>`;
      casesEl.appendChild(a); seen.observe(a);
    });
    onScroll();
  }
  $$("#chips button").forEach((b) => b.addEventListener("click", () => {
    what = b.dataset.what; $$("#chips button").forEach((x) => x.classList.toggle("is-on", x === b)); renderCases();
  }));

  /* ---------- 함께한 발주처 띠 (projects.js의 client에서 자동 생성) ---------- */
  const clients = [...new Set(P.flatMap((p) => p.client.split(",").map((c) => c.trim())))];
  const one = clients.map((c, k) => `<span${k % 2 ? ' class="o"' : ""}>${esc(c)}</span><i></i>`).join("");
  $("#clientTrack").innerHTML = one + one;
  $("#clientList").textContent = "함께한 발주처: " + clients.join(", ");

  /* ---------- archive / career / about ---------- */
  const byYear = {};
  A.forEach(([y, t, r]) => (byYear[y] = byYear[y] || []).push([t, r]));
  $("#archiveList").innerHTML = Object.keys(byYear).sort((a, b) => b - a).map((y) =>
    `<div class="arc" data-rv><p class="arc__y">${y}</p><ul>${byYear[y].map(([t, r]) => `<li>${esc(t)}<span>${esc(r)}</span></li>`).join("")}</ul></div>`).join("");
  $("#career").innerHTML = C.map(([y, t, d]) => `<li><b>${esc(y)}</b><div><strong>${esc(t)}</strong><span>${esc(d)}</span></div></li>`).join("");
  $("#factCount").dataset.count = P.length + A.length; $("#factCount").textContent = P.length + A.length;
  if (S.profile) $("#aboutPhoto").innerHTML = `<img src="${IMG(S.profile)}" alt="연출감독 김영근" loading="lazy" decoding="async">`;
  else $("#aboutPhoto").remove();
  $("#year").textContent = new Date().getFullYear();

  /* ---------- 등장 모션 + 숫자 카운트 ---------- */
  const rv = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in"); rv.unobserve(e.target);
    $$("[data-count]", e.target).forEach(count);
  }), { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  $$("[data-rv]").forEach((el) => {
    const sibs = [...el.parentElement.children].filter((x) => x.hasAttribute("data-rv"));
    el.style.setProperty("--d", Math.min(sibs.indexOf(el), 5) * 0.08 + "s");
    rv.observe(el);
  });
  function count(el) {
    if (reduce || el.dataset.done) return; el.dataset.done = 1;
    const end = +el.dataset.count, from = end > 1000 ? end - 30 : 0, t0 = performance.now(), D = 1400;
    (function step(t) {
      const k = Math.min(1, (t - t0) / D), v = Math.round(from + (end - from) * (1 - Math.pow(1 - k, 4)));
      el.textContent = v; if (k < 1) requestAnimationFrame(step);
    })(t0);
  }

  /* ---------- 스크롤 한 번에 처리: 진행 바, 문장 점등, 큐시트, 패럴랙스, 내비 ---------- */
  const bar = $("#progressBar"), say = $("#say"), rows = $$(".row"); let lastY = 0, queued = false;
  function frame() {
    queued = false;
    const y = scrollY, vh = innerHeight, max = document.documentElement.scrollHeight - vh;
    bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    nav.classList.toggle("is-solid", y > vh * 0.7);
    if (!nav.classList.contains("is-open")) nav.classList.toggle("is-hidden", y > lastY && y > vh && y - lastY > 4);
    if (y < lastY) nav.classList.remove("is-hidden");
    lastY = y;
    if (say && words.length && !reduce) {
      const r = say.getBoundingClientRect(), k = Math.max(0, Math.min(1, (-r.top + vh * 0.25) / (r.height - vh * 0.9)));
      const n = Math.round(k * words.length * 1.08);
      words.forEach((w, i) => w.classList.toggle("on", i < n));
    }
    if (rows.length) {
      const line = vh * 0.58; let goIdx = -1;
      rows.forEach((row, i) => { if (row.getBoundingClientRect().top < line) goIdx = i; });
      const last = rows[rows.length - 1].getBoundingClientRect().bottom < vh * 0.3;
      rows.forEach((row, i) => { row.classList.toggle("is-go", i === goIdx && !last); row.classList.toggle("is-done", i < goIdx || (last && i <= goIdx)); });
    }
    if (!reduce) $$(".case.in .case__media").forEach((fig) => {
      const r = fig.getBoundingClientRect(); if (r.bottom < -100 || r.top > vh + 100) return;
      const p = (r.top + r.height / 2 - vh / 2) / vh, m = r.height * 0.07;
      fig.firstElementChild.style.setProperty("--py", Math.max(-m, Math.min(m, -p * m * 1.5)).toFixed(1) + "px");
    });
    // 안전장치: 감시가 늦더라도 화면 안의 것은 반드시 드러낸다
    $$(".case:not(.in), [data-rv]:not(.in)").forEach((el) => { const r = el.getBoundingClientRect(); if (r.top < vh * 0.9 && r.bottom > 0) { el.classList.add("in"); $$("[data-count]", el).forEach(count); } });
  }
  function onScroll() { if (!queued) { queued = true; requestAnimationFrame(frame); } }
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll, { passive: true });
  addEventListener("load", onScroll);
  setTimeout(onScroll, 400);

  /* ---------- 스포트라이트: 포인터를 따라오는 조명 ---------- */
  $$(".spot").forEach((el) => el.addEventListener("pointermove", (e) => {
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", e.clientX - r.left + "px"); el.style.setProperty("--my", e.clientY - r.top + "px");
  }));

  /* ---------- Q&A: 하나 열면 나머지는 닫는다 ---------- */
  $$(".qa").forEach((d) => d.addEventListener("toggle", () => { if (d.open) $$(".qa").forEach((x) => { if (x !== d) x.open = false; }); }));

  /* ---------- 프로젝트 상세 ---------- */
  const modal = $("#modal"), panel = $(".modal__panel"); let openId = null, lastFocus = null;
  function fill(p) {
    const list = currentList.some((x) => x.id === p.id) ? currentList : P, i = list.findIndex((x) => x.id === p.id);
    $("#modalCrumb").textContent = `CUE ${pad(i + 1)} / ${pad(list.length)}`;
    $("#modalClient").textContent = p.client;
    $("#modalTitle").textContent = p.title;
    $("#modalHook").textContent = p.hook || "";
    $("#modalSpec").innerHTML = [["일시", `${p.year}.${p.month}`], ["발주처", p.client], ["분야", p.what.map((w) => WHAT[w]).join(", ")], ["역할", p.role]]
      .map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("");
    $("#modalSummary").textContent = p.summary;
    $("#modalPoints").innerHTML = p.points.map((x) => `<li>${esc(x)}</li>`).join("");
    $("#modalGallery").innerHTML = p.images.map((n, k) => `<img src="${IMG(n)}" alt="${esc(p.title)} 현장 사진 ${k + 1}" ${k ? 'loading="lazy"' : ""} decoding="async">`).join("");
    const prev = list[(i - 1 + list.length) % list.length], next = list[(i + 1) % list.length];
    $("#modalPrev").onclick = () => { location.hash = "p/" + prev.id; };
    $("#modalNext").onclick = () => { location.hash = "p/" + next.id; };
    panel.scrollTop = 0;
  }
  function openModal(p) {
    if (openId === null) lastFocus = document.activeElement;
    openId = p.id; fill(p);
    modal.classList.add("is-open"); modal.setAttribute("aria-hidden", "false"); document.body.classList.add("is-locked");
    setTimeout(() => $("#modalClose").focus({ preventScroll: true }), 60);
  }
  function closeModal() {
    if (openId === null) return; openId = null;
    modal.classList.remove("is-open"); modal.setAttribute("aria-hidden", "true"); document.body.classList.remove("is-locked");
    if (location.hash.startsWith("#p/")) history.replaceState(null, "", location.pathname + location.search);
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
  }
  function route() {
    const m = location.hash.match(/^#p\/(.+)$/), p = m && P.find((x) => x.id === decodeURIComponent(m[1]));
    p ? openModal(p) : closeModal();
  }
  $("#modalClose").addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
  document.addEventListener("keydown", (e) => {
    if (openId === null) return;
    if (e.key === "Escape") closeModal();
    if (e.key === "ArrowRight") $("#modalNext").click();
    if (e.key === "ArrowLeft") $("#modalPrev").click();
  });
  addEventListener("hashchange", route);

  /* ---------- 문의 ---------- */
  const mail = S.email || "", form = $("#contactForm"), status = $("#formStatus");
  $("#mailLink").href = "mailto:" + mail; $("#mailLink").textContent = mail;
  $("#mailCopy").addEventListener("click", async (e) => {
    try { await navigator.clipboard.writeText(mail); e.target.textContent = "복사했습니다"; } catch (_) { e.target.textContent = "직접 복사해 주세요"; }
    setTimeout(() => (e.target.textContent = "주소 복사"), 1800);
  });
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!form.checkValidity()) { status.textContent = "성함, 이메일, 내용은 꼭 적어 주세요."; status.className = "form__status is-err"; return; }
    const fd = new FormData(form);
    if (S.form_endpoint) {
      status.textContent = "보내는 중입니다."; status.className = "form__status";
      try {
        const r = await fetch(S.form_endpoint, { method: "POST", body: fd, headers: { Accept: "application/json" } });
        if (!r.ok) throw new Error(r.status);
        status.textContent = "잘 받았습니다. 영업일 하루 안에 답장 드립니다."; status.className = "form__status is-ok"; form.reset();
      } catch (_) { status.textContent = "전송이 안 됐습니다. 위 이메일로 직접 보내 주세요."; status.className = "form__status is-err"; }
    } else {
      const body = [...fd.entries()].map(([k, v]) => `${k}: ${v}`).join("\n");
      location.href = `mailto:${mail}?subject=${encodeURIComponent(`[Creative ON 문의] ${fd.get("type")} / ${fd.get("name")}`)}&body=${encodeURIComponent(body)}`;
      status.textContent = "메일 앱이 열립니다. 안 열리면 위 주소로 직접 보내 주세요."; status.className = "form__status";
    }
  });

  /* 안전장치: 로더가 어떤 이유로든 남아 있으면 치운다 */
  setTimeout(() => { const l = $(".loader"); if (l) l.remove(); }, 2600);

  renderCases(); route(); onScroll();
})();
