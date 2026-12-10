// Short Fuse: the explosion, drawn on a canvas over the stage. A white flash, two shockwaves, a
// fireball that cools from white to red, smoke that rolls up and away, sparks and bomb shards that
// fall under gravity, and embers that drift down last.

type Bit = {
  kind: "fire" | "smoke" | "spark" | "shard" | "ember";
  x: number; y: number; vx: number; vy: number;
  /** Seconds lived, and how long it lives. */
  age: number; life: number;
  size: number; spin: number; angle: number;
  /** When it appears, in seconds after the blast. */
  from: number;
};

const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const TAU = Math.PI * 2;
/** Heat ramp: white, yellow, orange, red, then nearly black. `t` is 0 (hot) to 1 (cold). */
const STOPS: [number, number, number][] = [[255, 250, 225], [255, 214, 92], [255, 138, 30], [214, 44, 18], [46, 14, 10]];
function heat(t: number, alpha: number) {
  const at = Math.min(0.999, Math.max(0, t)) * (STOPS.length - 1);
  const a = STOPS[Math.floor(at)];
  const b = STOPS[Math.floor(at) + 1];
  const k = at % 1;
  return `rgba(${Math.round(a[0] + (b[0] - a[0]) * k)},${Math.round(a[1] + (b[1] - a[1]) * k)},${Math.round(a[2] + (b[2] - a[2]) * k)},${alpha})`;
}

function bits(u: number): Bit[] {
  const out: Bit[] = [];
  const add = (kind: Bit["kind"], n: number, make: (dir: number) => Partial<Bit> & { speed: number; life: number; size: number }) => {
    for (let i = 0; i < n; i++) {
      const dir = rnd(0, TAU);
      const { speed, ...rest } = make(dir);
      out.push({ kind, x: 0, y: 0, vx: Math.cos(dir) * speed, vy: Math.sin(dir) * speed, age: 0, spin: 0, angle: rnd(0, TAU), from: 0, ...rest });
    }
  };
  // `u` is the bomb's size on screen, so the blast scales with the window.
  add("fire", 90, () => ({ speed: rnd(0.4, 4.6) * u, life: rnd(0.35, 0.9), size: rnd(0.16, 0.5) * u }));
  add("fire", 30, () => ({ speed: rnd(0.2, 1.6) * u, life: rnd(0.5, 1.1), size: rnd(0.3, 0.7) * u, from: rnd(0.05, 0.2) }));
  add("smoke", 34, () => ({ speed: rnd(0.3, 2.2) * u, life: rnd(1.4, 2.6), size: rnd(0.35, 0.8) * u, from: rnd(0.1, 0.5), spin: rnd(-1, 1) }));
  add("spark", 70, () => ({ speed: rnd(3, 11) * u, life: rnd(0.5, 1.3), size: rnd(0.012, 0.03) * u }));
  add("shard", 16, () => ({ speed: rnd(2.5, 7) * u, life: rnd(1, 1.8), size: rnd(0.07, 0.16) * u, spin: rnd(-14, 14) }));
  add("ember", 40, () => ({ speed: rnd(0.5, 3.5) * u, life: rnd(1.6, 3), size: rnd(0.02, 0.045) * u, from: rnd(0.15, 0.6) }));
  return out;
}

/** Play one explosion centred on (cx, cy), in CSS pixels of the canvas. `unit` is the bomb's size. Returns a stop function. */
export function explode(canvas: HTMLCanvasElement, cx: number, cy: number, unit: number): () => void {
  const g = canvas.getContext("2d");
  if (!g) return () => {};
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  const all = bits(unit);
  const gravity = unit * 9;
  const reach = Math.hypot(w, h);
  const start = performance.now();
  let last = start;
  let frame = 0;

  const draw = (now: number) => {
    const t = (now - start) / 1000;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);

    // The whole scene lights up for a moment, then a glow hangs where the bomb was.
    if (t < 0.5) {
      g.globalCompositeOperation = "lighter";
      const flash = g.createRadialGradient(cx, cy, 0, cx, cy, reach * 0.7);
      const a = Math.max(0, 1 - t / 0.5) ** 2;
      flash.addColorStop(0, `rgba(255,252,235,${a})`);
      flash.addColorStop(0.25, `rgba(255,190,90,${a * 0.6})`);
      flash.addColorStop(1, "rgba(255,90,20,0)");
      g.fillStyle = flash;
      g.fillRect(0, 0, w, h);
    }

    let alive = false;
    const moving = (b: Bit) => t >= b.from && b.age < b.life;
    const step = (b: Bit, drag: number, pull: number) => {
      b.age += dt;
      b.vx *= Math.exp(-drag * dt);
      b.vy = b.vy * Math.exp(-drag * dt) + pull * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.angle += b.spin * dt;
      alive = true;
    };

    // Smoke first, under the fire.
    g.globalCompositeOperation = "source-over";
    for (const b of all) {
      if (b.kind !== "smoke" || !moving(b)) continue;
      step(b, 1.6, -unit * 0.9);
      const k = b.age / b.life;
      const r = b.size * (0.6 + k * 2.2);
      const puff = g.createRadialGradient(cx + b.x, cy + b.y, 0, cx + b.x, cy + b.y, r);
      const a = Math.sin(Math.min(1, k * 4) * Math.PI * 0.5) * (1 - k) * 0.55;
      puff.addColorStop(0, `rgba(58,50,48,${a})`);
      puff.addColorStop(0.6, `rgba(30,26,26,${a * 0.6})`);
      puff.addColorStop(1, "rgba(20,18,18,0)");
      g.fillStyle = puff;
      g.beginPath();
      g.arc(cx + b.x, cy + b.y, r, 0, TAU);
      g.fill();
    }

    // Shockwaves: a sharp ring, then a wider, softer one.
    g.globalCompositeOperation = "lighter";
    for (const [delay, speed, width] of [[0, 2.4, 0.09], [0.08, 1.5, 0.2]]) {
      const k = (t - delay) / 0.7;
      if (k <= 0 || k >= 1) continue;
      alive = true;
      g.strokeStyle = `rgba(255,225,170,${(1 - k) ** 2 * 0.8})`;
      g.lineWidth = unit * width * (1 - k * 0.6);
      g.beginPath();
      g.arc(cx, cy, unit * 0.4 + (1 - (1 - k) ** 3) * reach * 0.32 * speed * 0.5, 0, TAU);
      g.stroke();
    }

    for (const b of all) {
      if (b.kind === "smoke" || !moving(b)) continue;
      const k = b.age / b.life;
      const x = cx + b.x;
      const y = cy + b.y;
      if (b.kind === "fire") {
        step(b, 3.2, -unit * 1.2);
        const r = b.size * (0.5 + k * 1.3);
        const ball = g.createRadialGradient(x, y, 0, x, y, r);
        ball.addColorStop(0, heat(k * 0.9, (1 - k) * 0.9));
        ball.addColorStop(0.5, heat(k * 0.9 + 0.2, (1 - k) * 0.5));
        ball.addColorStop(1, heat(1, 0));
        g.fillStyle = ball;
        g.beginPath();
        g.arc(x, y, r, 0, TAU);
        g.fill();
      } else if (b.kind === "spark") {
        step(b, 1.1, gravity);
        g.strokeStyle = heat(k * 0.6, 1 - k);
        g.lineWidth = b.size;
        g.lineCap = "round";
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x - b.vx * 0.045, y - b.vy * 0.045);
        g.stroke();
      } else if (b.kind === "ember") {
        step(b, 2.2, gravity * 0.12);
        // Embers flicker as they drift down.
        g.fillStyle = heat(0.3 + k * 0.5, (1 - k) * (0.6 + 0.4 * Math.sin(b.age * 30 + b.angle)));
        g.beginPath();
        g.arc(x + Math.sin(b.age * 3 + b.angle) * unit * 0.08, y, b.size, 0, TAU);
        g.fill();
      } else {
        // Bomb shards: dark, tumbling, with a hot edge while they are fresh.
        g.globalCompositeOperation = "source-over";
        step(b, 0.5, gravity);
        g.save();
        g.translate(x, y);
        g.rotate(b.angle);
        g.fillStyle = `rgba(22,22,26,${Math.min(1, (1 - k) * 3)})`;
        g.strokeStyle = heat(0.3 + k, Math.max(0, 0.9 - k * 2.5));
        g.lineWidth = b.size * 0.18;
        g.beginPath();
        g.moveTo(-b.size, -b.size * 0.4);
        g.lineTo(b.size * 0.7, -b.size * 0.7);
        g.lineTo(b.size, b.size * 0.5);
        g.lineTo(-b.size * 0.5, b.size * 0.6);
        g.closePath();
        g.fill();
        g.stroke();
        g.restore();
        g.globalCompositeOperation = "lighter";
      }
    }

    if (alive || t < 0.6) frame = requestAnimationFrame(draw);
    else g.clearRect(0, 0, w, h);
  };
  frame = requestAnimationFrame(draw);
  return () => {
    cancelAnimationFrame(frame);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, canvas.width, canvas.height);
  };
}
