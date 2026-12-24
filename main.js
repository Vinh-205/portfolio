const root = document.documentElement;
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const wide = matchMedia("(min-width: 821px) and (min-height: 620px)");
const $ = (q, el = document) => el.querySelector(q);
const $$ = (q, el = document) => [...el.querySelectorAll(q)];
const clamp = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n));
const pinned = () => wide.matches && !still;

// Tiến độ cuộn qua một cảnh được ghim: 0 lúc bắt đầu, 1 lúc rời đi
const progress = (el) => {
  const box = el.getBoundingClientRect();
  return clamp(-box.top / (box.height - innerHeight));
};
const goTo = (el, p) => {
  const box = el.getBoundingClientRect();
  scrollTo({ top: scrollY + box.top + p * (box.height - innerHeight), behavior: "smooth" });
};
const onView = (el, run, margin = "0px 0px -25% 0px") => {
  const io = new IntersectionObserver((list) => {
    if (list.some((x) => x.isIntersecting)) { io.disconnect(); run(); }
  }, { rootMargin: margin });
  io.observe(el);
};
root.classList.toggle("pinned", pinned());
wide.addEventListener("change", () => { root.classList.toggle("pinned", pinned()); draw(); });
if (still) $$("svg").forEach((s) => s.pauseAnimations());

/* Màn hình tải: chờ ảnh và phông chữ, tối thiểu đủ để xem trọn nét vẽ, tối đa khoảng 6 giây */
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const opened = !root.classList.contains("loading") ? Promise.resolve() : (async () => {
  const box = $(".loader");
  const ready = Promise.race([Promise.allSettled([document.fonts.ready, $(".shot img").decode(), $(".tag img").decode()]), wait(4000)]);
  await Promise.all([wait(120), Promise.race([document.fonts.load("800 1em Archivo"), wait(800)])]); box.classList.add("l1");
  await wait(620); box.classList.add("l2");
  await Promise.all([ready, wait(430)]); box.classList.add("l3");
  await wait(780);
  scrollTo({ top: 0, behavior: "instant" });
  root.classList.add("opening");
  await wait(520); // cửa sổ chữ V vừa mở rộng thì phần mở đầu mới bắt đầu chuyển động
  root.classList.remove("loading");
  setTimeout(() => { root.classList.remove("opening"); box.remove(); }, 780);
})();

/* Nguồn sáng ở phần mở đầu nhích theo chuột */
if (!still && matchMedia("(hover: hover)").matches) {
  const stage0 = $(".hero"), at0 = { x: 0, y: 0 }, to = { x: 0, y: 0 };
  let id = 0;
  const glide = () => {
    at0.x += (to.x - at0.x) * 0.07;
    at0.y += (to.y - at0.y) * 0.07;
    stage0.style.setProperty("--mx", at0.x.toFixed(4));
    stage0.style.setProperty("--my", at0.y.toFixed(4));
    id = Math.abs(to.x - at0.x) + Math.abs(to.y - at0.y) > 0.002 ? requestAnimationFrame(glide) : 0;
  };
  // Đọc vị trí một lần khi chuột vào vùng chữ, mỗi khung hình chỉ ghi biến
  const text = $(".hero-text"), words = $$(".techs li");
  let spots, frame = 0, mx = 0, my = 0;
  const measure = () => {
    const b = text.getBoundingClientRect();
    spots = { x: b.left, y: b.top, list: words.map((w) => { const r = w.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }) };
  };
  text.addEventListener("pointerenter", () => { measure(); text.classList.add("near"); });
  text.addEventListener("pointerleave", () => { text.classList.remove("near"); words.forEach((w) => w.style.removeProperty("--l")); });
  text.addEventListener("pointermove", (e) => {
    mx = e.clientX; my = e.clientY;
    if (!frame) frame = requestAnimationFrame(() => {
      frame = 0;
      if (!text.classList.contains("near")) return;
      text.style.setProperty("--lx", `${mx - spots.x}px`);
      text.style.setProperty("--ly", `${my - spots.y}px`);
      words.forEach((w, k) => w.style.setProperty("--l", clamp(1 - Math.hypot(mx - spots.list[k][0], (my - spots.list[k][1]) * 1.6) / 130).toFixed(2)));
    });
  });
  stage0.addEventListener("pointermove", (e) => {
    to.x = e.clientX / innerWidth * 2 - 1;
    to.y = e.clientY / innerHeight * 2 - 1;
    if (!id) id = requestAnimationFrame(glide);
  });
}

/* Thẻ nhân viên: dây là chuỗi điểm Verlet, thẻ là đoạn cứng nối vào cuối dây */
{
  const box = $("[data-badge]"), tag = $(".tag", box), spin = $(".spin", box);
  const front = $(".s-front", box), back = $(".s-back", box), line = $("#day", box);
  const N = 9, DT = 1 / 120;
  let ax, len, high, wide1, pts, grab = null, flip = 0, turn = 0, spinV = 0, raf = 0, last = 0, rest = 0, seen = true;

  const measure = () => {
    const cs = getComputedStyle(tag), m = new DOMMatrix(tag.dataset.home || (tag.dataset.home = cs.transform));
    ax = m.e; len = m.f; high = tag.offsetHeight; wide1 = tag.offsetWidth;
  };
  // Điểm 0 cố định trên mép trang, điểm N-1 là móc, điểm N là đáy thẻ. w là nghịch đảo khối lượng
  const place = (dropped) => {
    pts = Array.from({ length: N + 1 }, (_, i) => {
      const k = Math.min(i, N - 1) / (N - 1);
      const x = ax + (dropped ? k * wide1 * 0.3 : 0);
      const y = dropped ? -high - 60 + (i === N ? high : k * 20) : i === N ? len + high : -20 + k * (len + 20);
      return { x, y, px: x, py: y, w: i === 0 ? 0 : i < N - 1 ? 1 : i === N - 1 ? 0.3 : 0.14 };
    });
    if (dropped) { pts[0].x = pts[0].px = ax; pts[0].y = pts[0].py = -20; }
  };
  const hold = (a, b, d, slack) => {
    const dx = b.x - a.x, dy = b.y - a.y, r = Math.hypot(dx, dy) || 0.001;
    if (slack && r < d) return;
    const k = (r - d) / r / (a.w + b.w);
    a.x += dx * k * a.w; a.y += dy * k * a.w;
    b.x -= dx * k * b.w; b.y -= dy * k * b.w;
  };
  const step = () => {
    for (const p of pts) {
      if (!p.w) continue;
      const vx = clamp(p.x - p.px, -22, 22) * 0.993, vy = clamp(p.y - p.py, -9, 11) * 0.993; // chặn tốc độ để thẻ không bị hất lộn ngược
      p.px = p.x; p.py = p.y;
      p.x += vx; p.y += vy + 2900 * DT * DT;
    }
    const seg = (len + 20) / (N - 1), top = pts[N - 1], end = pts[N];
    for (let n = 0; n < 14; n++) {
      if (grab) {
        const ux = (end.x - top.x) / high, uy = (end.y - top.y) / high;
        const ex = grab.x - (top.x + ux * grab.s - uy * grab.d), ey = grab.y - (top.y + uy * grab.s + ux * grab.d);
        const f = clamp(grab.s / high);
        top.x += ex * 0.3 * (1.2 - f); top.y += ey * 0.3 * (1.2 - f);
        end.x += ex * 0.3 * (0.2 + f); end.y += ey * 0.3 * (0.2 + f);
      }
      for (let i = 0; i < N - 1; i++) hold(pts[i], pts[i + 1], seg, true);
      hold(top, end, high);
    }
    // Lật và xoay nhẹ theo đà ngang
    const aim = flip * 180 + clamp((end.x - end.px) * 9, -38, 38);
    spinV += ((aim - turn) * 70 - spinV * 9) * DT;
    turn += spinV * DT;
  };
  const path = (off) => {
    const q = pts.slice(0, N).map((p, i) => [p.x + off * (1 - i / (N - 1)), p.y]);
    q[N - 1][1] -= wide1 * 0.05;
    let d = `M${q[0].map((n) => n.toFixed(1))}`;
    for (let i = 1; i < N - 1; i++) d += `Q${q[i].map((n) => n.toFixed(1))} ${((q[i][0] + q[i + 1][0]) / 2).toFixed(1)},${((q[i][1] + q[i + 1][1]) / 2).toFixed(1)}`;
    return `${d}L${q[N - 1].map((n) => n.toFixed(1))}`;
  };
  const paint = () => {
    const a = pts[N - 1], b = pts[N];
    tag.style.transform = `translate(${a.x.toFixed(2)}px, ${a.y.toFixed(2)}px) rotate(${(Math.atan2(a.x - b.x, b.y - a.y)).toFixed(4)}rad)`;
    spin.style.transform = `rotateY(${turn.toFixed(2)}deg)`;
    const f = path(wide1 * -0.16);
    front.setAttribute("d", f); line.setAttribute("d", f); back.setAttribute("d", path(wide1 * 0.16));
  };
  const frame = (now) => {
    let t = Math.min((now - last) / 1000, 0.05) + (frame.left || 0);
    last = now;
    for (; t >= DT; t -= DT) step();
    frame.left = t;
    paint();
    const e = pts[N], still0 = Math.hypot(e.x - e.px, e.y - e.py) < 0.012 && Math.abs(spinV) < 0.4 && Math.abs(turn - flip * 180) < 0.4;
    rest = still0 && !grab ? rest + 1 : 0;
    raf = rest < 40 && seen ? requestAnimationFrame(frame) : 0;
  };
  const wake = () => { rest = 0; if (!raf && !still && seen) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  const toggle = () => {
    flip = 1 - flip;
    box.classList.add("tried");
    if (still) { turn = flip * 180; paint(); } else wake();
  };

  const at = (e) => { const b = box.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  let moved = 0, sx = 0, sy = 0, dragged = false;
  tag.addEventListener("pointerdown", (e) => {
    if (e.button || !raf && still) return;
    const [x, y] = at(e), a = pts[N - 1], b = pts[N], ux = (b.x - a.x) / high, uy = (b.y - a.y) / high;
    grab = { x, y, s: (x - a.x) * ux + (y - a.y) * uy, d: (y - a.y) * ux - (x - a.x) * uy };
    moved = 0; sx = e.clientX; sy = e.clientY; dragged = false;
    tag.setPointerCapture(e.pointerId);
    tag.classList.add("held");
    wake();
  });
  tag.addEventListener("pointermove", (e) => {
    if (!grab) { // Lướt ngang qua thì thẻ bị đẩy nhẹ
      if (e.pointerType === "mouse" && !still) { pts[N].px -= clamp(e.movementX, -14, 14) * 0.035; wake(); }
      return;
    }
    [grab.x, grab.y] = at(e);
    moved = Math.max(moved, Math.hypot(e.clientX - sx, e.clientY - sy));
    if (moved > 6) { dragged = true; box.classList.add("tried"); }
  });
  const drop = () => { grab = null; tag.classList.remove("held"); wake(); };
  tag.addEventListener("pointerup", drop);
  tag.addEventListener("pointercancel", drop);
  tag.addEventListener("click", () => { if (dragged) { dragged = false; return; } toggle(); });
  tag.addEventListener("dragstart", (e) => e.preventDefault());

  const start = () => {
    measure();
    place(!still);
    paint();
    box.classList.add("ready");
    wake();
  };
  tag.style.visibility = still ? "" : "hidden";
  opened.then(() => wait(still ? 0 : 900)).then(() => { tag.style.visibility = ""; start(); });
  let w0 = innerWidth;
  addEventListener("resize", () => {
    if (!pts || innerWidth === w0 && innerWidth < 821) return;
    w0 = innerWidth;
    tag.style.transform = ""; tag.dataset.home = ""; grab = null;
    measure(); place(false); paint(); wake();
  });
  new IntersectionObserver(([x]) => { seen = x.isIntersecting; if (pts) wake(); }).observe($(".hero"));
}

/* Tiêu đề sáng dần khi cuộn tới; xong thì trả về chữ thường */
if (!still) $$("h2").forEach((h) => {
  h.classList.add("lamp");
  onView(h, () => {
    h.classList.add("on");
    setTimeout(() => h.classList.remove("lamp", "on"), 1700);
  }, "0px 0px -12% 0px");
});

/* Phần cuối trang: chữ V vẽ lại khi nhìn thấy, nút sao chép email */
if (!still) {
  const box = $(".end");
  box.classList.add("wait");
  new IntersectionObserver(([x], io) => {
    if (x.isIntersecting) { box.classList.remove("wait"); io.disconnect(); }
  }, { threshold: 0.3 }).observe($(".end-main"));
}
const copy = $("[data-copy]");
if (navigator.clipboard) {
  const word = $("span", copy), first = word.textContent;
  let back;
  copy.hidden = false;
  copy.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(copy.dataset.copy); } catch { location.href = `mailto:${copy.dataset.copy}`; return; }
    word.textContent = copy.dataset.done;
    clearTimeout(back);
    back = setTimeout(() => { word.textContent = first; }, 2200);
  });
}

/* Quy tắc R29 */
const trace = $(".trace");
const chart = $(".chart");
const total = $("[data-total]");
const SUM = { empty: 0, before: 5400000, after: 1000000 };
const money = (n) => root.lang === "vi" ? `${n.toLocaleString("vi-VN")}đ` : `${n.toLocaleString("en-US")}₫`;
let shown = SUM.before, count;

function setRun(run) {
  if (chart.dataset.state === run) return;
  chart.dataset.state = run;
  $$("[data-run]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.run === run));
  if (run !== "empty") $$("[data-say]").forEach((p) => (p.hidden = p.dataset.say !== run));
  cancelAnimationFrame(count);
  const from = shown, to = SUM[run], start = performance.now(), time = still ? 1 : 850;
  const tick = (now) => {
    const p = clamp((now - start) / time);
    shown = from + (to - from) * p;
    total.textContent = money(Math.round(shown / 100000) * 100000);
    if (p < 1) count = requestAnimationFrame(tick);
  };
  count = requestAnimationFrame(tick);
}
$$("[data-run]").forEach((b) => b.addEventListener("click", () =>
  pinned() ? goTo(trace, b.dataset.run === "after" ? 0.8 : 0.35) : setRun(b.dataset.run)));
if (!still) {
  setRun("empty");
  onView(chart, () => { if (!pinned()) setRun("before"); });
}

/* Một chiếc máy đi qua hệ thống */
const walk = $(".walk");
const cards = $$(".card");
const items = $$(".walk li");
$$("[data-step]").forEach((b) => b.addEventListener("click", () => {
  const i = +b.dataset.step;
  pinned() ? goTo(walk, i / (cards.length - 1)) : cards[i].scrollIntoView({ behavior: still ? "auto" : "smooth", block: "center" });
}));

function deck() {
  // Mỗi màn hình đứng yên một lúc rồi mới nhường chỗ
  const raw = progress(walk) * (cards.length - 1);
  const base = Math.floor(raw), f = clamp((raw - base - 0.3) / 0.4);
  const pos = base + f * f * (3 - 2 * f);
  cards.forEach((c, i) => {
    const d = i - pos;
    c.style.transform = d < 0
      ? `translateY(${d * 115}%) rotateX(${d * -28}deg)`
      : `translate3d(${d * 3.5}%, ${d * -5}%, ${d * -170}px)`;
    c.style.opacity = d < 0 ? clamp(1 + d * 1.15) : clamp(1.6 - d * 0.5);
    c.style.visibility = d <= -0.9 ? "hidden" : "";
    c.style.zIndex = 10 - i;
    c.inert = Math.abs(d) > 0.5;
    // Ảnh cuộn dần trong cửa sổ, chi tiết phóng to nổi lên khi màn hình đứng yên
    const lo = Math.max(0, i - 0.35), hi = Math.min(cards.length - 1, i + 0.35);
    c.style.setProperty("--pan", clamp((raw - lo) / (hi - lo)).toFixed(3));
    c.style.setProperty("--q", clamp(1 - Math.abs(d) * 2.6).toFixed(3));
  });
  items.forEach((li, i) => li.classList.toggle("on", i === Math.round(pos)));
  walk.style.setProperty("--p", pos / (cards.length - 1));
}

/* Vẽ theo cuộn trang */
const hero = $(".hero"), sheets = $(".sheets"), drifts = $$("[data-drift]");
let queued;
function draw() {
  queued = false;
  if (pinned()) {
    const t = trace.getBoundingClientRect();
    if (t.top < innerHeight && t.bottom > 0) {
      const p = progress(trace);
      setRun(t.top > innerHeight * 0.35 ? "empty" : p < 0.58 ? "before" : "after");
    }
    const w = walk.getBoundingClientRect();
    if (w.top < innerHeight && w.bottom > 0) deck();
  } else {
    cards.forEach((c) => { c.removeAttribute("style"); c.inert = false; });
  }
  if (still) return;
  // Đọc hết vị trí rồi mới ghi, và bỏ qua cảnh ngoài màn hình, để trình duyệt chỉ dàn trang một lần
  const vh = innerHeight, y = scrollY;
  const seen = (b) => b.top < vh * 1.2 && b.bottom > vh * -0.2;
  const u = sheets.getBoundingClientRect();
  const drift = drifts.map((el) => [el, el.getBoundingClientRect()]);
  if (y < vh * 1.3) hero.style.setProperty("--s", clamp(y / vh));
  if (seen(u)) sheets.style.setProperty("--open", clamp((vh * 0.95 - u.top) / (vh * 0.75)));
  for (const [el, b] of drift) if (seen(b)) el.style.setProperty("--y", clamp((vh - b.top) / (vh + b.height)));
}
addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(draw); } }, { passive: true });
addEventListener("resize", draw);
draw();

onView($(".gt"), () => $(".gt").classList.add("run"));

/* Đường hầm VeilNet: chữ trong đoạn giữa bị mã hóa, ra ngoài thì đọc được */
const tunnel = $(".tunnel");
{
  const text = tunnel.dataset.text, code = "#%&@$§0147ΔΣΞ/\\<>=+*";
  const pipe = document.createElement("div");
  pipe.className = "pipe";
  tunnel.append(pipe);
  let cells = [], step = 0, timer;
  const build = () => {
    const w = parseFloat(getComputedStyle(tunnel).fontSize) * 0.72;
    const n = Math.ceil(tunnel.clientWidth / w);
    cells.forEach((c) => c.remove());
    cells = Array.from({ length: n }, (_, i) => {
      const c = document.createElement("i");
      c.style.width = `${w}px`;
      c.dataset.in = +((i + 0.5) / n > 0.3 && (i + 0.5) / n < 0.7);
      tunnel.append(c);
      return c;
    });
    type();
  };
  const type = () => cells.forEach((c, i) => {
    const ch = text[(((i - step) % text.length) + text.length) % text.length];
    c.textContent = ch === " " ? "\u00a0" : c.dataset.in === "1" ? code[(ch.charCodeAt(0) * 7 + i * 3 + step) % code.length] : ch;
  });
  build();
  // Thanh địa chỉ trên điện thoại co giãn cũng gọi resize, chỉ dựng lại khi đổi bề rộng
  let wide0 = innerWidth;
  addEventListener("resize", () => { if (innerWidth !== wide0) { wide0 = innerWidth; build(); } });
  if (!still) new IntersectionObserver(([x]) => {
    clearInterval(timer);
    if (x.isIntersecting) timer = setInterval(() => { step++; type(); }, 150);
  }).observe(tunnel);
}

/* Nút email và số điện thoại: máy tính hiện bảng chọn, điện thoại mở thẳng ứng dụng */
{
  const pick = $(".pick"), name = $("strong", pick), value = $("p", pick);
  const touch = matchMedia("(hover: none) and (pointer: coarse)");
  $$("[data-pick]").forEach((a) => a.addEventListener("click", (e) => {
    if (touch.matches) return;
    e.preventDefault();
    $$("ul", pick).forEach((u) => {
      u.hidden = u.dataset.for !== a.dataset.pick;
      if (!u.hidden) { name.textContent = u.dataset.title; value.textContent = u.dataset.value; }
    });
    pick.showModal();
  }));
  $$("li button", pick).forEach((b) => {
    const first = b.textContent;
    b.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(value.textContent); b.textContent = b.dataset.done; } catch { getSelection().selectAllChildren(value); }
      setTimeout(() => { b.textContent = first; }, 1800);
    });
  });
  $$("a", pick).forEach((a) => a.addEventListener("click", () => pick.close()));
  $(".pick-x", pick).addEventListener("click", () => pick.close());
  pick.addEventListener("click", (e) => { if (e.target === pick) pick.close(); });
}

/* Robot DeskAI vẽ từng điểm ảnh trên lưới 88 x 96, không dùng thư viện */
const deskAI = (() => {
  const W = 88, H = 96;
  const C = (s) => s.split(" ").map((h) => (0xff000000 | parseInt(h.slice(4) + h.slice(2, 4) + h.slice(0, 2), 16)) >>> 0);
  const VO = C("ffffff e3eef5 b7cfde 86a8be"), XANH = C("a6d4ea 5a9abf 34739a 1f4f6e"), THEP = C("eef4f7 a9bcc8 6f8796");
  const [MUC, KINH, KINH2, SANG, NHAT] = C("0d2232 10293b 1c4159 9fe3ff 5fb4d6"), [BONG] = C("c2d5e1");
  const WRENCH = ["..abb..", "..abb..", "..abb..", "..abb..", "..abb..", ".aabbc.", "aaabbbc", "aab.bbc", "aa...bc", "aa...bc", ".a...c."];
  const BEAT = [0, 0, 0, 0, -1, 0, 0, 1, -1, -3, -1, 1, 3, 1, 0, 0];
  const buf = new Uint32Array(W * H);
  let cur = new Map();
  const put = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < W && y < H) cur.set(y * W + x, c); };
  // Mỗi bộ phận có viền mực riêng để tách khối
  const part = (draw) => {
    cur = new Map();
    draw();
    for (const i of cur.keys()) for (const j of [i - 1, i + 1, i - W, i + W]) if (!cur.has(j)) buf[j] = MUC;
    for (const [i, c] of cur) buf[i] = c;
  };
  // Tô theo hướng sáng từ trên bên trái, chia thành các mảng màu phẳng
  const tone = (nx, ny, ramp, stops) => { const l = -(nx * 0.5 + ny * 0.87), k = stops.findIndex((s) => l > s); return ramp[k < 0 ? ramp.length - 1 : k]; };
  const S_VO = [-0.16, -0.5, -0.86], S_XANH = [0.55, -0.12, -0.6];
  const ball = (cx, cy, rx, ry, p, ramp, stops) => {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const u = (x - cx) / (rx - 0.05), v = (y - cy) / (ry - 0.05);
      if (Math.abs(u) ** p + Math.abs(v) ** p > 1) continue;
      put(x, y, Array.isArray(ramp) ? tone(Math.sign(u) * Math.abs(u) ** (p - 1), Math.sign(v) * Math.abs(v) ** (p - 1), ramp, stops) : ramp);
    }
  };
  const limb = (x0, y0, x1, y1, r, ramp, stops) => {
    const dx = x1 - x0, dy = y1 - y0, n = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.max(y0, y1) + r; y++) for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.max(x0, x1) + r; x++) {
      const k = clamp(((x - x0) * dx + (y - y0) * dy) / n), a = (x - x0 - dx * k) / r, b = (y - y0 - dy * k) / r;
      if (a * a + b * b <= 1) put(x, y, tone(a, b, ramp, stops));
    }
  };
  const row = (x, y, w, c) => { for (let i = 0; i < w; i++) put(x + i, y, c); };

  /* t: giây, mx/my: hướng nhìn -1..1, mood: 0 cười, 1 đang chẩn đoán, 2 xong; load: tiến độ 0..1 */
  const paint = (t, mx, my, mood, load) => {
    buf.fill(0);
    const by = Math.round(Math.sin(t * 1.8) * 1.4), hy = Math.round(Math.sin(t * 1.8 - 0.6) * 1.4) + Math.round(my * 1.4), hx = Math.round(mx * 2);
    const frame = Math.floor(t * 10), wave = t % 7 > 0.6 && t % 7 < 3 ? Math.sin(t * 8) : 0;

    // Bóng dưới đất, mép kẻ ô để giữ chất pixel
    for (let y = -2; y <= 2; y++) for (let x = -17; x <= 17; x++) {
      const d = (x / (17 - by)) ** 2 + (y / 2.4) ** 2;
      if (d <= 0.62 || (d <= 1 && (x + y) & 1)) buf[(92 + y) * W + 43 + x] = BONG;
    }
    // Luồng đẩy
    for (const [x, n] of [[-5, 2], [-4, 3], [-1, 4], [0, 5], [1, 4], [4, 3], [5, 2]]) for (let i = 0; i < n + ((frame + x) & 1); i++) buf[(83 + by + i) * W + 43 + x] = i < 2 ? SANG : NHAT;

    // Đế, cổ
    part(() => ball(43, 79 + by, 9, 3.4, 3, C2, [0.4, -0.3]));
    part(() => { ball(43, 50 + by, 6, 4, 4, C2, [0.6, -0.2]); row(38, 49 + by, 11, MUC); row(38, 51 + by, 11, MUC); });

    // Tay trái cầm cờ lê
    const lx = 14 + (Math.sin(t * 1.8) > 0.5 ? 1 : 0), ly = 76 + by;
    part(() => WRENCH.forEach((r, j) => [...r].forEach((q, i) => { if (q !== ".") put(lx - 3 + i, ly + 3 + j, THEP["abc".indexOf(q)]); })));
    part(() => limb(24, 60 + by, 17, 68 + by, 3.2, VO, S_VO));
    part(() => ball(17, 68 + by, 3.6, 3.6, 2, XANH, S_XANH));
    part(() => limb(16, 70 + by, lx + 0.5, ly - 1, 3, VO, S_VO));
    part(() => { ball(lx, ly + 1, 4.2, 3.6, 2.6, VO, S_VO); row(lx - 2, ly + 2, 4, VO[2]); });

    // Thân
    part(() => {
      ball(43, 64 + by, 18, 14, 2.7, VO, S_VO);
      for (let x = 24; x <= 62; x++) for (let y = 71; y <= 74; y++) if (cur.has((y + by) * W + x)) put(x, y + by, y === 71 ? MUC : x < 33 ? XANH[1] : x < 53 ? XANH[2] : XANH[3]);
    });
    part(() => ball(24, 58 + by, 4.6, 4.6, 2, XANH, S_XANH));
    part(() => {
      ball(43, 62 + by, 9.4, 6.6, 7, XANH, S_XANH);
      ball(43, 62 + by, 7.4, 4.6, 9, KINH);
      let last = 0;
      for (let i = 0; i < 13; i++) {
        const v = BEAT[(i + Math.floor(frame / 1.5)) % 16];
        const d = Math.sign(v - last);
        for (let y = last + d; ; y += d) { put(37 + i, 62 + by + y, i > 10 ? VO[0] : SANG); if (y === v) break; }
        last = v;
      }
    });

    // Đầu
    const X = 43 + hx, Y = 29 + hy;
    part(() => {
      for (let y = -27; y <= 0; y++) for (let x = -31; x <= 31; x++) {
        const o = (x / 30.5) ** 2 + (y / 26.5) ** 2, n = (x / 26.5) ** 2 + (y / 22.5) ** 2;
        if (o <= 1 && n > 1) put(X + x, Y + y, o > 0.93 && x < 8 ? XANH[0] : x > 14 || n < 1.1 ? XANH[2] : XANH[1]);
      }
    });
    part(() => ball(X, Y, 25.4, 18.6, 3.6, VO, S_VO));
    const fx = X + Math.round(mx * 1.6), fy = Y + 1 + Math.round(my);
    part(() => {
      ball(fx, fy, 20.4, 13.4, 4.6, MUC);
      ball(fx, fy, 18.6, 11.6, 4.8, KINH);
      for (let y = -11; y <= 11; y++) for (let x = -19; x <= 19; x++) {
        const d = x + y;
        if (cur.get((fy + y) * W + fx + x) === KINH && ((d > 13 && d < 18) || d === 20)) put(fx + x, fy + y, KINH2);
      }
      const ex = fx + Math.round(mx * 1.6), ey = fy + Math.round(my * 1.4), blink = mood === 0 && t % 4.3 < 0.2;
      if (mood === 1) {
        for (const s of [-9, 5]) row(ex + s, ey - 4, 5, SANG);
        for (let i = 0; i < 21; i++) for (let j = 0; j < 4; j++) if (j === 0 || j === 3 || i === 0 || i === 20) put(fx - 10 + i, fy + 2 + j, NHAT); else if (i < 1 + load * 19) put(fx - 10 + i, fy + 2 + j, SANG);
      } else {
        for (const s of [-10, 7]) {
          if (blink) row(ex + s, ey, 4, SANG);
          else if (mood === 2) [[0, 0], [1, -1], [2, -1], [3, 0], [0, 1], [3, 1], [1, 0], [2, 0], [-1, 1], [4, 1]].forEach(([a, b]) => put(ex + s + a, ey - 2 + b, SANG));
          else for (let j = -4; j <= 3; j++) for (let i = 0; i < 4; i++) if (!((j === -4 || j === 3) && (i === 0 || i === 3))) put(ex + s + i, ey + j, j === -3 && i === 1 ? VO[0] : SANG);
        }
        const m = mood === 2 ? [[-4, 4], [-3, 4], [-2, 4], [-1, 4], [0, 4], [1, 4], [2, 4], [3, 4], [-3, 5], [-2, 5], [-1, 5], [0, 5], [1, 5], [2, 5], [-2, 6], [-1, 6], [0, 6], [1, 6]] : [[-4, 4], [-3, 5], [-2, 6], [-1, 6], [0, 6], [1, 6], [2, 5], [3, 4]];
        for (const [a, b] of m) put(ex + a, ey + b, SANG);
      }
    });

    // Tai nghe và mic
    for (const s of [-1, 1]) {
      const x = X + s * 27 - Math.round(mx);
      part(() => ball(x - s * 3, Y + 2, 2.6, 8, 5, C2, [0.6, -0.2]));
      part(() => ball(x, Y + 2, 4.4, 10, 3.4, XANH, S_XANH));
    }
    const ax = X - 27 - Math.round(mx);
    part(() => { for (const [a, b] of [[0, 13], [0, 14], [1, 15], [2, 16], [3, 17], [4, 17], [5, 18], [6, 18], [7, 18], [8, 18]]) { put(ax + a, Y + b, XANH[2]); } });
    part(() => ball(ax + 11, Y + 18, 3.4, 2.2, 2.6, C2, [0.3, -0.4]));

    // Tay phải vẫy
    const wx = 75 + Math.round(wave * 3), wy = 53 + by - Math.round(Math.abs(wave));
    part(() => limb(62, 60 + by, 70, 65 + by, 3.2, VO, S_VO));
    part(() => ball(62, 58 + by, 4.6, 4.6, 2, XANH, S_XANH));
    part(() => limb(71, 63 + by, wx - 0.5, wy + 5, 3, VO, S_VO));
    part(() => ball(71, 65 + by, 3.6, 3.6, 2, XANH, S_XANH));
    part(() => {
      ball(wx, wy, 4, 3.6, 2.6, VO, S_VO);
      for (const [a, h] of [[-3, 3], [-1, 4], [1, 4], [3, 3]]) for (let j = 0; j < h; j++) put(wx + a, wy - 3 - j, VO[a > 2 ? 1 : 0]);
      put(wx - 5, wy - 1, VO[0]); put(wx - 5, wy - 2, VO[0]);
    });
    return buf;
  };
  const C2 = C("4c7189 1f4358 142f41");
  return { W, H, paint };
})();

{
  const stage = $("[data-robot]"), { W, H, paint } = deskAI, g = stage.getContext("2d"), shot = new ImageData(W, H), out = new Uint32Array(shot.data.buffer);
  stage.width = W;
  stage.height = H;
  // Phóng theo bội số nguyên của điểm ảnh màn hình để cạnh luôn sắc
  const fit = () => {
    const box = stage.parentElement, r = devicePixelRatio || 1, k = Math.max(1, Math.floor(Math.min(box.clientWidth / W, box.clientHeight / H) * r)) / r;
    stage.style.width = `${W * k}px`;
    stage.style.height = `${H * k}px`;
  };
  fit();
  addEventListener("resize", fit);
  const want = { x: 0, y: 0 }, now = { x: 0, y: 0 };
  let start = 0, scan = 7, tick = -1, loop = 0;
  const show = (t, shown) => {
    const s = t - scan, mood = s < 0 ? 0 : s < 1.8 ? 1 : s < 3.4 ? 2 : 0;
    if (s > 3.4) scan = t + 7;
    const px = paint(t, now.x, now.y, mood, clamp(s / 1.6));
    // Hiện dần từng điểm ảnh từ trên xuống
    for (let i = 0; i < px.length; i++) out[i] = shown >= 1 || ((i * 7919) % 101) / 101 * 0.4 + (i / W / H) * 0.6 < shown ? px[i] : 0;
    g.putImageData(shot, 0, 0);
  };
  const turn = (ms) => {
    loop = requestAnimationFrame(turn);
    start ||= ms;
    const t = (ms - start) / 1000, f = Math.floor(t * 12);
    if (f === tick) return;
    tick = f;
    now.x += (want.x - now.x) * 0.35;
    now.y += (want.y - now.y) * 0.35;
    show(t, t / 0.9);
  };
  if (still) show(1.2, 1);
  else {
    addEventListener("pointermove", (e) => {
      const b = stage.getBoundingClientRect();
      want.x = clamp((e.clientX - b.left - b.width / 2) / innerWidth * 2, -1, 1);
      want.y = clamp((e.clientY - b.top - b.height / 3) / innerHeight * 2, -1, 1);
    });
    stage.addEventListener("click", () => { scan = Math.max(0, tick / 12); });
    new IntersectionObserver(([x]) => {
      cancelAnimationFrame(loop);
      if (x.isIntersecting) loop = requestAnimationFrame(turn);
    }, { threshold: 0.25 }).observe(stage);
  }
}

/* Sơ đồ UML: khung nhìn tự đi qua từng phần, bấm vào phần nào thì dừng ở phần đó */
{
  const list = $$(".sheet"), tabs = $$("[data-tab]"), stop = $(".pause");
  let at = 0, k = 0, auto = !still, near = false;
  const run = () => {
    sheets.classList.toggle("run", auto && near);
    stop.textContent = auto ? stop.dataset.stop : stop.dataset.go;
  };
  const look = (move) => {
    const paper = $(".paper", list[at]), points = $$("[data-at]", list[at]), board = paper.parentElement;
    const [x0, y0, x1, y1] = points[k].dataset.at.split(",").map(Number);
    const w = +paper.style.getPropertyValue("--w"), h = +paper.style.getPropertyValue("--h");
    const W = board.clientWidth, H = board.clientHeight;
    const s = Math.min(W * 0.92 / ((x1 - x0) * w), H * 0.9 / ((y1 - y0) * h), 1.15);
    paper.classList.toggle("move", move && !still);
    paper.style.transform = `translate(${W / 2 - (x0 + x1) / 2 * w * s}px, ${H / 2 - (y0 + y1) / 2 * h * s}px) scale(${s})`;
    $(".net", paper).style.clipPath = `inset(${y0 * 100}% ${(1 - x1) * 100}% ${(1 - y1) * 100}% ${x0 * 100}%)`;
    paper.style.setProperty("--f", k ? 1 : 0);
    paper.style.setProperty("--b", (3 / s).toFixed(1));
    points.forEach((p, n) => n === k ? p.setAttribute("aria-current", "true") : p.removeAttribute("aria-current"));
  };
  const open = (n) => {
    at = n; k = 0;
    list.forEach((l, m) => l.classList.toggle("on", m === n));
    tabs.forEach((b, m) => b.setAttribute("aria-pressed", m === n));
    look(false);
  };
  tabs.forEach((b, n) => b.addEventListener("click", () => { open(n); run(); }));
  list.forEach((l) => {
    $$("[data-at]", l).forEach((p, n) => p.addEventListener("click", () => { k = n; auto = false; look(true); run(); }));
    l.addEventListener("animationend", (e) => {
      if (e.animationName !== "chay") return;
      if (k + 1 < $$("[data-at]", l).length) { k++; look(true); } else open((at + 1) % list.length);
    });
  });
  stop.hidden = still;
  stop.addEventListener("click", () => { auto = !auto; run(); });
  new IntersectionObserver(([x]) => { near = x.isIntersecting; run(); }, { threshold: 0.35 }).observe($(".plan"));
  new ResizeObserver(() => look(false)).observe($(".plan"));
  look(false);
}

/* Xem trước CV: chạm vào trang để phóng to hoặc thu nhỏ, không có JS thì nút mở thẳng file PDF */
{
  const box = $("dialog.cv"), page = $(".cv-page", box), sheet = $(".cv-sheet", page), img = $("img", page);
  const [halo, ink] = $$(".cv-ink", page).map((l) => [...l.children]);
  let ready;
  const load = () => ready ||= (() => {
    img.src = img.dataset.src;
    const masks = still ? [] : $$(".cv-ink", page).map((l) => {
      const m = new Image();
      m.src = l.dataset.mask;
      l.style.maskImage = `url("${m.src}")`;
      return m;
    });
    return Promise.all([img, ...masks].map((m) => m.decode())).then(() => true, () => false);
  })();
  // Ánh sáng lóe bên trong nét chữ, lần lượt từng cụm từ trên xuống; cụm nằm dưới sẽ lóe khi cuộn tới
  const eye = new IntersectionObserver((list) => list.filter((x) => x.isIntersecting).forEach((x, k) => {
    eye.unobserve(x.target);
    [x.target, halo[ink.indexOf(x.target)]].forEach((n) => { n.style.setProperty("--d", `${k * 170}ms`); n.classList.add("go"); });
  }), { root: page, threshold: 0.35 });
  $$("[data-cv]").forEach((a) => {
    a.addEventListener("pointerenter", load, { once: true });
    a.addEventListener("click", (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      page.classList.remove("big");
      eye.disconnect();
      [...halo, ...ink].forEach((n) => n.classList.remove("go"));
      box.showModal();
      page.scrollTo(0, 0);
      load().then((ok) => { if (ok && !still && box.open) ink.forEach((n) => eye.observe(n)); });
    });
  });
  img.addEventListener("click", (e) => {
    const r = img.getBoundingClientRect(), x = (e.clientX - r.x) / r.width, y = (e.clientY - r.y) / r.height;
    page.classList.toggle("big");
    page.scrollTo(x * img.offsetWidth - page.clientWidth / 2, y * img.offsetHeight - page.clientHeight / 2);
  });
  page.addEventListener("click", (e) => { if (e.target === page) box.close(); });
  $("button", box).addEventListener("click", () => box.close());
}

/* Xem ảnh lớn */
const view = $(".view");
$$("[data-zoom]").forEach((btn) => btn.addEventListener("click", () => {
  const src = $("img", btn), big = $("img", view);
  big.src = btn.dataset.zoom || src.src;
  big.alt = src.alt;
  view.showModal();
}));
view.addEventListener("click", (e) => { if (e.target.tagName !== "IMG") view.close(); });
