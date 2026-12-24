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
const money = (n) => `${n.toString().replace(/\B(?=(\d{3})+$)/g, ".")}đ`;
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

/* Robot DeskAI, nạp lúc trang rảnh hoặc khi sắp nhìn thấy, chia nhỏ để không khựng khi cuộn */
const stage = $("[data-robot]");
const idle = () => new Promise((r) => (window.requestIdleCallback ? requestIdleCallback(r, { timeout: 1000 }) : setTimeout(r, 30)));
let asked = false;
const load = () => {
  if (asked) return;
  asked = true;
  const lib = document.createElement("script");
  lib.src = `${stage.dataset.robot}three.min.js`;
  lib.onload = () => robot().catch(() => stage.parentElement.remove());
  lib.onerror = () => stage.parentElement.remove();
  document.head.append(lib);
};
onView(stage, load, "0px 0px 600px 0px");
addEventListener("load", () => opened.then(() => wait(3000)).then(load));

async function robot() {
  const T = window.THREE;
  const buf = await (await fetch(`${stage.dataset.robot}robot.glb`)).arrayBuffer();
  await idle();
  const size = new DataView(buf).getUint32(12, true);
  const gltf = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 20, size)));
  const bin = 28 + size;
  const TYPE = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array };
  const attr = (i) => {
    const a = gltf.accessors[i], v = gltf.bufferViews[a.bufferView], n = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[a.type];
    return new T.BufferAttribute(new TYPE[a.componentType](buf, bin + (v.byteOffset || 0) + (a.byteOffset || 0), a.count * n), n, !!a.normalized);
  };
  const lin = (hex) => new T.Color(hex).convertSRGBToLinear();
  const pbr = (hex, o) => new T.MeshPhysicalMaterial({ color: lin(hex), vertexColors: true, clearcoatRoughness: 0.06, ...o });
  const mats = {
    vo: pbr(0xf1f6f9, { roughness: 0.32, clearcoat: 0.55 }), xanh: pbr(0x2f6d8f, { roughness: 0.3, clearcoat: 1 }),
    cao_su: pbr(0x12293a, { roughness: 0.55 }), kinh: pbr(0x0a1a27, { roughness: 0.09, clearcoat: 1 }),
    thep: pbr(0xc4d3dc, { roughness: 0.22, metalness: 1 }), sang: new T.MeshBasicMaterial({ color: lin(0x9fdcf2), toneMapped: false }),
    thau_kinh: new T.MeshBasicMaterial({ color: lin(0xbfe3f0), transparent: true, opacity: 0.2, depthWrite: false }),
  };
  const N = {};
  const make = (i) => {
    const n = gltf.nodes[i], g = new T.Group();
    N[n.name] = g;
    if (n.translation) g.position.fromArray(n.translation);
    if (n.rotation) g.quaternion.fromArray(n.rotation);
    if (n.scale) g.scale.fromArray(n.scale);
    if (n.mesh !== undefined) for (const p of gltf.meshes[n.mesh].primitives) {
      const geo = new T.BufferGeometry();
      geo.setAttribute("position", attr(p.attributes.POSITION));
      geo.setAttribute("normal", attr(p.attributes.NORMAL));
      if (p.attributes.COLOR_0 !== undefined) geo.setAttribute("color", attr(p.attributes.COLOR_0));
      geo.setIndex(attr(p.indices));
      g.add(new T.Mesh(geo, mats[gltf.materials[p.material].name]));
    }
    for (const c of n.children || []) g.add(make(c));
    return g;
  };
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 0.1, 30);
  cam.position.z = 11;
  for (const i of gltf.scenes[gltf.scene || 0].nodes) scene.add(make(i));
  scene.add(new T.HemisphereLight(0xffffff, 0x7fa9c0, 0.35));
  for (const [c, p, x, y, z] of [[0xfffaf4, 1.15, 4, 7, 6], [0xa9d3e6, 1, -6, 2, -3]]) {
    const l = new T.DirectionalLight(c, p);
    l.position.set(x, y, z);
    scene.add(l);
  }
  await idle();
  const gl = new T.WebGLRenderer({ canvas: stage, antialias: true, alpha: true });
  gl.outputEncoding = T.sRGBEncoding;
  gl.toneMapping = T.LinearToneMapping;
  gl.toneMappingExposure = 0.75;
  const room = new T.Scene();
  const lamp = (c, k, w, h, x, y, z) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: lin(c).multiplyScalar(k), side: T.DoubleSide }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    room.add(m);
  };
  room.add(new T.Mesh(new T.SphereGeometry(20, 24, 16), new T.MeshBasicMaterial({ color: lin(0x72a5c2), side: T.BackSide })));
  lamp(0xffffff, 3.2, 9, 3.2, 2, 9, 7); lamp(0xd8ecf5, 2.6, 2.4, 9, -11, 1, 4); lamp(0xe9f1f6, 1.1, 14, 14, 0, -12, 0);
  await idle();
  const pm = new T.PMREMGenerator(gl);
  scene.environment = pm.fromScene(room, 0.035).texture;

  N.vuiT.visible = N.vuiP.visible = N.kinhlup.visible = false;
  let sized = "";
  const fit = () => {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (sized === `${w}x${h}`) return;
    sized = `${w}x${h}`;
    gl.setPixelRatio(Math.min(devicePixelRatio, 2));
    gl.setSize(w, h, false);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
  };
  fit();
  addEventListener("resize", fit);

  await idle();
  gl.compile(scene, cam);
  await idle();
  const want = { x: 0, y: 0 }, now = { x: 0, y: 0 };
  addEventListener("pointermove", (e) => {
    const b = stage.getBoundingClientRect();
    want.x = clamp((e.clientX - b.left - b.width / 2) / innerWidth * 1.6, -1, 1);
    want.y = clamp((e.clientY - b.top - b.height / 2) / innerHeight * 1.6, -1, 1);
  });
  const pose = (ms) => {
    const t = ms / 1000, wave = t % 7 < 2.2 ? Math.sin((t % 7) / 2.2 * Math.PI) : 0, blink = t % 4.1 < 0.13 ? 0.1 : 1;
    now.x += (want.x - now.x) * 0.07;
    now.y += (want.y - now.y) * 0.07;
    N.robot.position.y = 0.12 + Math.sin(t * 1.5) * 0.07;
    N.robot.rotation.y = now.x * 0.25;
    N.dau.rotation.set(0.03 + now.y * 0.3, now.x * 0.5, 0.05 * Math.sin(t * 1.3));
    N.matT.scale.y = N.matP.scale.y = blink;
    N.vaiT.rotation.z = -0.35 + Math.sin(t * 1.5) * 0.05;
    N.khuyuT.rotation.z = -0.3;
    N.vaiP.rotation.z = 1.75;
    N.khuyuP.rotation.z = 1.55 + wave * (0.6 + 0.35 * Math.sin(t * 9));
    gl.render(scene, cam);
  };
  stage.classList.add("ready");
  if (still) return pose(3000);
  new IntersectionObserver(([x]) => gl.setAnimationLoop(x.isIntersecting ? pose : null)).observe(stage);
}

/* Xem ảnh lớn */
const view = $(".view");
$$("[data-zoom]").forEach((btn) => btn.addEventListener("click", () => {
  const src = $("img", btn), big = $("img", view);
  big.src = src.src;
  big.alt = src.alt;
  view.showModal();
}));
view.addEventListener("click", (e) => { if (e.target.tagName !== "IMG") view.close(); });
