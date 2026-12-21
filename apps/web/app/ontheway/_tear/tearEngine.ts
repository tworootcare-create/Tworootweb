import {
  LEFT,
  RATIO,
  RIGHT,
  TEAR,
  TOP,
  WIDTH,
  bodyShape,
  jag,
  tornEdge,
} from "./sachetShape";

// Runs the sachet: the peel that follows a finger, the wipe rising out and
// unfolding. Plain canvas and transforms, no animation library, because this
// page is where every ad lands.

export type TornBy = "swipe" | "button";

interface Parts {
  stage: HTMLElement;
  /** Where CSS puts the unopened sachet. Everything is measured from it. */
  slot: HTMLElement;
  shade: HTMLElement;
  back: HTMLElement;
  front: HTMLElement;
  wipe: HTMLElement;
  flap: HTMLElement;
  canvas: HTMLCanvasElement;
}

interface Hooks {
  /** First real pull, or the button: hide the headline. */
  onPull: (pulling: boolean) => void;
  /** The top is off. */
  onTorn: (by: TornBy) => void;
  /** The wipe has started to show. */
  onRise: () => void;
  /** Everything is still, the form can be used. */
  onOpen: () => void;
}

const SLICES = 150;
/** The corner is already lifted, so it reads as "pull me". */
const START = 0.1;

type Ease = (t: number) => number;
const easeOut: Ease = (t) => 1 - (1 - t) ** 3;
const easeInOut: Ease = (t) =>
  t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
const linear: Ease = (t) => t;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export function startTear(parts: Parts, hooks: Hooks) {
  const { stage, slot, shade, back, front, wipe, flap, canvas } = parts;
  const cut = front.querySelector<SVGPathElement>("[data-cut]")!;
  const fibre = front.querySelector<SVGPathElement>("[data-fibre]")!;
  const g = canvas.getContext("2d")!;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  let state: "shut" | "opening" | "open" = "shut";
  let alive = true;
  let vw = 0;
  let vh = 0;
  let dpr = 1;
  let size = 0;
  let ox = 0;
  let oy = 0;
  let sealHeight = 0;
  let strips: HTMLCanvasElement[] = [];
  let torn = START;
  /** 1 tears left to right, -1 right to left. */
  let dir = 1;
  let lift = 1;
  let hinting = true;
  let flight = 0;
  let mist: {
    x: number;
    y: number;
    vx: number;
    vy: number;
    r: number;
    t: number;
    life: number;
  }[] = [];

  const place = (el: HTMLElement, x: number, y: number, s = 1) => {
    el.style.transform = `translate(${x}px, ${y}px) scale(${s})`;
  };
  const placeSachet = (x: number, y: number, s: number) => {
    for (const el of [back, front, shade]) place(el, x, y, s);
  };

  function drawSeal(): HTMLCanvasElement {
    const c = document.createElement("canvas");
    const k = (size / WIDTH) * dpr;
    c.width = Math.ceil(size * dpr);
    c.height = Math.ceil((TEAR - TOP + 6) * k);
    const p = c.getContext("2d")!;
    p.scale(k, k);
    p.translate(-LEFT, -TOP);
    p.beginPath();
    for (let i = 0, x = LEFT; x <= RIGHT; i++, x += 7)
      p.lineTo(x, TOP + (i % 2 ? 0 : 7));
    for (let x = RIGHT; x >= LEFT; x -= 7) p.lineTo(x, TEAR + jag(x) + 1);
    p.closePath();
    p.clip();
    p.fillStyle = "#f9f6f1";
    p.fillRect(LEFT, TOP, WIDTH, 90);
    for (let x = LEFT; x < RIGHT; x += 9) {
      p.fillStyle = "rgba(255,255,255,.7)";
      p.fillRect(x, TOP, 2.4, 90);
      p.fillStyle = "rgba(18,58,99,.13)";
      p.fillRect(x + 4.4, TOP, 2.4, 90);
    }
    const font = Math.max(25, 13 / (size / WIDTH));
    p.font = `600 ${font}px ${getComputedStyle(stage).fontFamily}`;
    p.textBaseline = "middle";
    const words = "Tear here";
    const w = p.measureText(words).width;
    const x = LEFT + WIDTH / 2 - w / 2 - 26;
    const y = TOP + 42;
    p.fillStyle = "#f9f6f1";
    p.fillRect(x - 18, TOP + 18, w + 112, 48);
    p.fillStyle = p.strokeStyle = "#084070";
    p.fillText(words, x, y);
    p.lineWidth = 3;
    p.lineCap = p.lineJoin = "round";
    const a = x + w + 18;
    p.beginPath();
    p.moveTo(a, y);
    p.lineTo(a + 46, y);
    p.moveTo(a + 34, y - 10);
    p.lineTo(a + 46, y);
    p.lineTo(a + 34, y + 10);
    p.stroke();
    return c;
  }

  function mirrored(c: HTMLCanvasElement): HTMLCanvasElement {
    const m = document.createElement("canvas");
    m.width = c.width;
    m.height = c.height;
    const p = m.getContext("2d")!;
    p.translate(c.width, 0);
    p.scale(-1, 1);
    p.drawImage(c, 0, 0);
    return m;
  }

  // The seal is drawn as thin upright slices. Those past the tear lie flat,
  // the rest curl away from it, more the longer the loose end gets.
  function drawStrip() {
    const w = size / SLICES;
    const tex = dir > 0 ? strips[0]! : strips[1]!;
    const texW = tex.width / SLICES;
    const texH = tex.height / dpr;
    const first = Math.ceil(torn * SLICES);
    const base = sealHeight;
    const slices: [index: number, x: number, y: number, angle: number][] = [];
    for (let i = first; i < SLICES; i++) slices.push([i, (i + 1) * w, base, 0]);
    let x = first * w;
    let y = base;
    for (let i = first - 1; i >= 0; i--) {
      const loose = (first - i) * w;
      const angle =
        (2.5 / size) *
        lift *
        loose *
        (0.35 + 0.65 * Math.min(1, loose / (size * 0.3)));
      slices.push([i, x, y, angle]);
      x -= Math.cos(angle) * w;
      y -= Math.sin(angle) * w;
    }
    g.save();
    g.translate(ox + (dir < 0 ? size : 0), oy);
    g.scale(dir, 1);
    if (flight) {
      g.globalAlpha = Math.max(0, 1 - flight * flight);
      g.translate(
        size * 0.8 + flight * size * 0.5,
        -flight * vh * 0.3 + flight * flight * vh * 0.35,
      );
      g.rotate(flight * 1.3);
      g.translate(-size * 0.8, 0);
    }
    for (const shadow of [true, false])
      for (const [i, sx, sy, angle] of slices) {
        if (shadow && angle < 0.3) continue;
        g.save();
        g.translate(sx + (shadow ? 5 : 0), sy + (shadow ? 9 : 0));
        g.rotate(angle);
        if (shadow) {
          g.fillStyle = "rgba(6,28,56,.08)";
          g.fillRect(-w, -base, w + 0.5, base);
        } else {
          g.drawImage(
            tex,
            i * texW,
            0,
            texW + 0.6,
            tex.height,
            -w - 0.4,
            -base,
            w + 0.9,
            texH,
          );
          const dark = Math.sin(Math.min(angle, 3)) * 0.2;
          if (dark > 0.01) {
            g.fillStyle = `rgba(10,45,85,${dark})`;
            g.fillRect(-w - 0.2, -base + 3, w + 0.3, base - 3);
          }
        }
        g.restore();
      }
    g.restore();
  }

  const puff = document.createElement("canvas");
  puff.width = puff.height = 128;
  {
    const p = puff.getContext("2d")!;
    const r = p.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, "rgba(236,246,252,.15)");
    r.addColorStop(1, "rgba(236,246,252,0)");
    p.fillStyle = r;
    p.fillRect(0, 0, 128, 128);
  }
  function breathe() {
    for (let i = 0; i < 22; i++)
      mist.push({
        x: ox + size * (0.15 + Math.random() * 0.7),
        y: oy + size * 0.12,
        vx: (Math.random() - 0.5) * 46,
        vy: -30 - Math.random() * 70,
        r: size * (0.1 + Math.random() * 0.16),
        t: -Math.random() * 0.5,
        life: 1.6 + Math.random(),
      });
  }

  let last = 0;
  function frame(now: number) {
    if (!alive) return;
    const dt = Math.min(0.04, (now - last) / 1000);
    last = now;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, vw, vh);
    if (state !== "open") {
      if (hinting && !calm)
        lift =
          1.5 + Math.sin(now / 420) * Math.max(0, Math.sin(now / 1300)) * 1.3;
      else lift += (1 - lift) * 0.15;
      if (flight < 1) drawStrip();
      fibre.setAttribute(
        "stroke-dasharray",
        dir > 0
          ? `${torn * WIDTH * 1.01} 9999`
          : `0 ${(1 - torn) * WIDTH} 9999 0`,
      );
    }
    mist = mist.filter((m) => m.t < m.life);
    for (const m of mist) {
      m.t += dt;
      if (m.t < 0) continue;
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      const q = m.t / m.life;
      const r = m.r * (1 + q * 1.6);
      g.globalAlpha = Math.sin(Math.PI * Math.min(1, q));
      g.drawImage(puff, m.x - r, m.y - r, r * 2, r * 2);
    }
    g.globalAlpha = 1;
    // Nothing moves once it is open: stop, so the phone can rest.
    if (state !== "open" || mist.length) requestAnimationFrame(frame);
  }

  const tween = (ms: number, ease: Ease, step: (t: number) => void) =>
    new Promise<void>((done) => {
      if (calm) {
        step(1);
        done();
        return;
      }
      const from = performance.now();
      const tick = (now: number) => {
        if (!alive) return;
        const t = Math.min(1, Math.max(0, (now - from) / ms));
        step(ease(t));
        if (t < 1) requestAnimationFrame(tick);
        else done();
      };
      requestAnimationFrame(tick);
    });

  /** Where everything sits once open, from the wipe's own height. */
  function restingPlace() {
    const wide = vw >= 900;
    const w = wipe.offsetWidth;
    const h = wipe.offsetHeight;
    const scale = Math.max(1, (w + (wide ? 70 : 46)) / size);
    const centre = ox + size / 2;
    const top = wide ? Math.max(28, vh * 0.07) : 18;
    const sachetY = top + h - sealHeight * scale - 24;
    return {
      wipeX: centre - w / 2,
      wipeY: top,
      x: centre - size / 2,
      y: sachetY,
      scale,
      height: Math.max(vh, sachetY + size * scale * (wide ? 0.8 : 0.74)),
    };
  }

  function settle() {
    const r = restingPlace();
    stage.style.height = `${r.height}px`;
    placeSachet(r.x, r.y, r.scale);
    place(wipe, r.wipeX, r.wipeY);
    cut.setAttribute("d", bodyShape(1));
    fibre.setAttribute("d", tornEdge(1));
    fibre.removeAttribute("stroke-dasharray");
    flap.style.transform = "none";
  }

  function layout() {
    if (state === "opening") return;
    vw = stage.clientWidth;
    vh = window.innerHeight;
    dpr = Math.min(3, devicePixelRatio || 1);
    size = slot.offsetWidth;
    ox = slot.offsetLeft;
    oy = slot.offsetTop;
    sealHeight = ((TEAR - TOP) * size) / WIDTH;
    for (const el of [back, front, shade]) el.style.width = `${size}px`;
    shade.style.height = `${size * RATIO - sealHeight}px`;
    shade.style.marginTop = `${sealHeight}px`;
    canvas.width = vw * dpr;
    canvas.height = vh * dpr;
    canvas.style.width = `${vw}px`;
    canvas.style.height = `${vh}px`;
    if (state === "open") {
      settle();
      return;
    }
    const seal = drawSeal();
    strips = [seal, mirrored(seal)];
    placeSachet(ox, oy, 1);
  }

  async function open(by: TornBy) {
    if (state !== "shut") return;
    state = "opening";
    hinting = false;
    hooks.onPull(true);
    hooks.onTorn(by);
    const from = torn;
    await tween(380 * (1 - from) + 80, easeOut, (t) => {
      torn = mix(from, 1, t);
    });
    if (!calm) breathe();
    hooks.onRise();
    const flying = tween(750, linear, (t) => {
      flight = Math.max(0.001, t);
    });
    const r = restingPlace();
    const small = (0.74 * size) / wipe.offsetWidth;
    const x0 = ox + size / 2 - wipe.offsetWidth / 2;
    const y0 = oy + sealHeight + 34 - flap.offsetHeight * small;
    flap.style.transform = "rotateX(-180deg)";
    place(wipe, x0, y0, small);
    await tween(420, easeInOut, (t) => {
      cut.setAttribute("d", bodyShape(t));
      fibre.setAttribute("d", tornEdge(t));
    });
    stage.style.height = `${r.height}px`;
    const rising = tween(1150, easeInOut, (t) => {
      place(wipe, mix(x0, r.wipeX, t), mix(y0, r.wipeY, t), mix(small, 1, t));
      placeSachet(mix(ox, r.x, t), mix(oy, r.y, t), mix(1, r.scale, t));
    });
    if (!calm) await new Promise((done) => setTimeout(done, 760));
    const unfolding = tween(850, easeInOut, (t) => {
      flap.style.transform = `rotateX(${-180 * (1 - t)}deg)`;
    });
    await Promise.all([rising, flying, unfolding]);
    if (!alive) return;
    state = "open";
    layout();
    hooks.onOpen();
  }

  // Swipe anywhere on the sachet, either way. A tear never heals: letting go
  // halfway leaves it halfway.
  let drag: { x: number; torn: number; id: number } | null = null;
  const down = (e: PointerEvent) => {
    if (state !== "shut" || e.button > 0) return;
    const box = stage.getBoundingClientRect();
    const x = e.clientX - box.left - ox;
    const y = e.clientY - box.top - oy;
    if (x < -30 || x > size + 30 || y < -50 || y > size * RATIO) return;
    if (torn <= START) dir = x > size * 0.6 ? -1 : 1;
    drag = { x: e.clientX, torn, id: e.pointerId };
    front.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent) => {
    if (!drag || state !== "shut" || e.pointerId !== drag.id) return;
    const pulled = (e.clientX - drag.x) * dir;
    if (pulled > 4 && hinting) {
      hinting = false;
      hooks.onPull(true);
    }
    torn = Math.min(1, Math.max(torn, drag.torn + pulled / (size * 0.82)));
    if (torn >= 0.97) {
      drag = null;
      void open("swipe");
    }
  };
  const up = () => {
    if (!drag) return;
    drag = null;
    if (torn > 0.5) void open("swipe");
    else {
      hinting = torn <= START + 0.02;
      hooks.onPull(false);
    }
  };
  // The headline and button sit outside the sachet, so only it listens.
  front.addEventListener("pointerdown", down);
  front.addEventListener("pointermove", move);
  front.addEventListener("pointerup", up);
  front.addEventListener("pointercancel", up);

  // The slot moves with the screen, the font and the cookie bar; the wipe
  // grows and shrinks with its content.
  const watch = new ResizeObserver(layout);
  watch.observe(slot);
  watch.observe(wipe);
  watch.observe(stage);
  layout();
  requestAnimationFrame(frame);
  void document.fonts.ready.then(() => alive && layout());

  return {
    open: () => void open("button"),
    stop() {
      alive = false;
      watch.disconnect();
      front.removeEventListener("pointerdown", down);
      front.removeEventListener("pointermove", move);
      front.removeEventListener("pointerup", up);
      front.removeEventListener("pointercancel", up);
    },
  };
}
