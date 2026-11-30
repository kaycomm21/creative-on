/* ============================================================
   Creative ON — bg-field.js (2026-11-30 v2)
   마우스를 따라오는 입자 고리. 참고: antigravity.google 배경 (코드는 새로 작성).
   - 화면 전체에는 아주 옅은 점만 깔려 있고 거의 움직이지 않는다.
   - 커서를 중심으로 한 큰 고리(띠)에 걸린 입자만 색 대시로 켜진다.
   - 커서 바로 근처는 비워 둔다. 고리는 0.5초쯤 늦게 천천히 따라온다.
   - 색은 고리를 따라 각도별로 바뀐다: 블루 → ON 주황 → 앰버 → 블루.
   - 마우스 없는 기기·동작 줄이기 설정이면 돌리지 않는다 (CSS에서도 숨김).
   ============================================================ */
(function () {
  const canvas = document.getElementById("bgField");
  if (!canvas || !canvas.getContext) return;
  if (matchMedia("(hover: none), (prefers-reduced-motion: reduce)").matches) return;
  const ctx = canvas.getContext("2d");

  // 고리 색 정거장 (각도 0~1을 한 바퀴로)
  const STOPS = [
    [0.00, [90, 130, 255]],   // 블루
    [0.30, [255, 79, 36]],    // ON 주황 (--on)
    [0.55, [255, 176, 46]],   // 앰버
    [0.80, [90, 130, 255]],   // 블루
    [1.00, [90, 130, 255]],
  ];
  function hueAt(f) {
    f = f - Math.floor(f);
    for (let i = 1; i < STOPS.length; i++) {
      if (f <= STOPS[i][0]) {
        const a = STOPS[i - 1], b = STOPS[i], k = (f - a[0]) / (b[0] - a[0]);
        return [a[1][0] + (b[1][0] - a[1][0]) * k, a[1][1] + (b[1][1] - a[1][1]) * k, a[1][2] + (b[1][2] - a[1][2]) * k];
      }
    }
    return STOPS[0][1];
  }

  let W = 0, H = 0, dpr = 1, parts = [], R0 = 300, BW = 70;
  const mouse = { x: 0, y: 0, active: false };
  const c = { x: 0, y: 0 };
  let t = 0, raf = 0, last = 0;

  function build() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    canvas.style.width = W + "px"; canvas.style.height = H + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const m = Math.min(W, H);
    R0 = Math.max(240, Math.min(460, m * 0.45));   // 고리 반지름
    BW = R0 * 0.2;                                  // 고리 띠 두께

    const gap = 32;
    parts = [];
    for (let y = gap / 2; y < H + gap; y += gap) {
      for (let x = gap / 2; x < W + gap; x += gap) {
        parts.push({
          hx: x + (Math.random() - 0.5) * gap * 0.8,
          hy: y + (Math.random() - 0.5) * gap * 0.8,
          seed: Math.random() * Math.PI * 2,
          len: 2 + Math.random() * 2,
        });
      }
    }
    if (!mouse.active) { c.x = W * 0.5; c.y = H * 0.5; }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    const R = R0 * (1 + Math.sin(t * 0.7) * 0.04);  // 고리가 아주 조금 숨 쉰다
    const spin = t * 0.04;                           // 색이 아주 천천히 돈다
    ctx.lineCap = "round";
    ctx.lineWidth = 1.7;

    // 1) 바탕 점: 옅고 거의 정지
    ctx.fillStyle = "rgba(244,242,238,0.13)";
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      const dx = p.hx - c.x, dy = p.hy - c.y;
      const d = Math.hypot(dx, dy);
      const band = Math.exp(-((d - R) * (d - R)) / (BW * BW));
      p._band = band; p._d = d;
      if (band > 0.12) continue;
      if (d < R - BW) {                               // 고리 안쪽(커서 주변)은 더 비운다
        if ((p.seed * 10 | 0) % 3) continue;
      }
      const jx = Math.sin(t * 0.5 + p.seed) * 0.8, jy = Math.cos(t * 0.45 + p.seed) * 0.8;
      ctx.fillRect(p.hx + jx - 0.6, p.hy + jy - 0.6, 1.2, 1.2);
    }

    // 2) 고리에 걸린 입자: 색 대시, 중심 방향으로 눕는다
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      const band = p._band;
      if (band <= 0.12) continue;
      const d = p._d || 0.001;
      const ux = (p.hx - c.x) / d, uy = (p.hy - c.y) / d;
      const ang = Math.atan2(uy, ux);
      const col = hueAt(ang / (Math.PI * 2) + 0.5 + spin);
      const wob = Math.sin(t * 1.3 + p.seed) * 2.5 * band;     // 띠 안에서 살짝 일렁임
      const off = band * 10 + wob;
      const x = p.hx + ux * off, y = p.hy + uy * off;
      const L = p.len * (0.5 + band);
      const a = Math.min(0.95, 0.15 + band * 0.85);
      ctx.strokeStyle = "rgba(" + (col[0] | 0) + "," + (col[1] | 0) + "," + (col[2] | 0) + "," + a.toFixed(3) + ")";
      ctx.beginPath();
      ctx.moveTo(x - ux * L, y - uy * L);
      ctx.lineTo(x + ux * L, y + uy * L);
      ctx.stroke();
    }
  }

  function frame(now) {
    const dt = Math.min((now - last) / 1000 || 0.016, 0.05);
    last = now;
    t += dt;
    let tx = mouse.x, ty = mouse.y;
    if (!mouse.active) {                               // 커서가 없으면 화면 가운데 근처에서 아주 느리게
      tx = W * (0.5 + Math.cos(t * 0.12) * 0.06);
      ty = H * (0.5 + Math.sin(t * 0.15) * 0.06);
    }
    const k = 1 - Math.pow(0.15, dt);                  // 약 0.5초 늦게 따라온다
    c.x += (tx - c.x) * k;
    c.y += (ty - c.y) * k;
    draw();
    raf = requestAnimationFrame(frame);
  }

  function start() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  function stop() { cancelAnimationFrame(raf); raf = 0; }

  window.addEventListener("pointermove", function (e) {
    if (e.pointerType === "touch") return;
    mouse.x = e.clientX; mouse.y = e.clientY; mouse.active = true;
  }, { passive: true });
  document.addEventListener("pointerleave", function () { mouse.active = false; });
  document.addEventListener("visibilitychange", function () { document.hidden ? stop() : start(); });

  let rt = 0;
  window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(build, 150); });

  build();
  start();
})();
