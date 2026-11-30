/* ============================================================
   Creative ON — bg-field.js (2026-11-30)
   마우스를 따라 움직이는 배경 입자장.
   참고: antigravity.google 배경(커서 중심 동심원 대시 입자). 코드는 새로 작성.
   - 짧은 대시 입자가 격자에 흩어져 있고, 커서를 중심으로 동심원 물결이 퍼진다.
   - 커서 근처 입자는 살짝 밀려나고 밝아진다 (무대 조명이 지나가는 느낌).
   - 동작 줄이기 설정이면 정지 화면 1장만 그린다. 탭이 숨으면 멈춘다.
   ============================================================ */
(function () {
  const canvas = document.getElementById("bgField");
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext("2d");
  // 마우스 없는 기기·동작 줄이기 설정이면 아예 돌리지 않는다 (CSS에서도 숨김)
  if (matchMedia("(hover: none), (prefers-reduced-motion: reduce)").matches) return;
  const reduce = false;

  // 사이트 팔레트 2색만: ON 주황(--on) · 웜화이트(--tx)
  const COLORS = [
    [255, 79, 36],
    [244, 242, 238],
    [244, 242, 238],
  ];

  let W = 0, H = 0, dpr = 1, parts = [];
  const mouse = { x: 0, y: 0, active: false };
  const c = { x: 0, y: 0 };        // 물결 중심 (커서를 부드럽게 따라감)
  let t = 0, raf = 0, last = 0;

  function build() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    canvas.style.width = W + "px"; canvas.style.height = H + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const gap = W < 700 ? 30 : 26;
    parts = [];
    for (let y = gap / 2; y < H + gap; y += gap) {
      for (let x = gap / 2; x < W + gap; x += gap) {
        parts.push({
          hx: x + (Math.random() - 0.5) * gap * 0.9,
          hy: y + (Math.random() - 0.5) * gap * 0.9,
          col: COLORS[(Math.random() * COLORS.length) | 0],
          seed: Math.random() * Math.PI * 2,
          len: 2.2 + Math.random() * 2.2,
        });
      }
    }
    if (!mouse.active) { c.x = W * 0.5; c.y = H * 0.45; }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    const reach = Math.max(W, H) * 0.55;  // 물결이 보이는 반경
    ctx.lineCap = "round";
    ctx.lineWidth = 1.6;

    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      const dx = p.hx - c.x, dy = p.hy - c.y;
      const d = Math.hypot(dx, dy) || 0.001;
      const ux = dx / d, uy = dy / d;

      // 동심원 물결: 바깥으로 퍼지는 사인파
      const wave = Math.sin(d * 0.045 - t * 1.6 + p.seed * 0.15);
      const fall = Math.max(0, 1 - d / reach);           // 중심에서 멀수록 약해짐
      const peak = Math.max(0, wave) * fall;               // 물결 마루에서만 밝음

      // 커서 근처는 밀려남
      const push = Math.max(0, 1 - d / 140);
      const off = wave * 5 * fall + push * push * 22;
      const x = p.hx + ux * off;
      const y = p.hy + uy * off;

      const a = 0.05 + peak * 0.7 + push * 0.35;
      if (a < 0.06 && d > reach) continue;                 // 먼 곳의 희미한 점은 건너뜀
      const L = p.len * (0.6 + peak * 1.4 + push);

      ctx.strokeStyle = "rgba(" + p.col[0] + "," + p.col[1] + "," + p.col[2] + "," + Math.min(a, 0.95).toFixed(3) + ")";
      ctx.beginPath();
      ctx.moveTo(x - ux * L, y - uy * L);                  // 대시는 중심을 향해(방사 방향) 눕는다
      ctx.lineTo(x + ux * L, y + uy * L);
      ctx.stroke();
    }
  }

  function frame(now) {
    const dt = Math.min((now - last) / 1000 || 0.016, 0.05);
    last = now;
    t += dt;

    // 커서가 없으면(모바일·첫 진입) 천천히 떠다니는 중심
    let tx = mouse.x, ty = mouse.y;
    if (!mouse.active) {
      tx = W * (0.5 + Math.cos(t * 0.17) * 0.22);
      ty = H * (0.45 + Math.sin(t * 0.23) * 0.18);
    }
    const k = 1 - Math.pow(0.0025, dt);                    // 프레임률과 무관한 부드러운 추적
    c.x += (tx - c.x) * k;
    c.y += (ty - c.y) * k;

    draw();
    raf = requestAnimationFrame(frame);
  }

  function start() { if (!raf && !reduce) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  function stop() { cancelAnimationFrame(raf); raf = 0; }

  window.addEventListener("pointermove", function (e) {
    if (e.pointerType === "touch") return;
    mouse.x = e.clientX; mouse.y = e.clientY; mouse.active = true;
  }, { passive: true });
  document.addEventListener("pointerleave", function () { mouse.active = false; });
  document.addEventListener("visibilitychange", function () { document.hidden ? stop() : start(); });

  let rt = 0;
  window.addEventListener("resize", function () {
    clearTimeout(rt);
    rt = setTimeout(function () { build(); if (reduce) draw(); }, 150);
  });

  build();
  if (reduce) { draw(); } else { start(); }
})();
