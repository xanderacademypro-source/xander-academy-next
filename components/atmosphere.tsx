"use client";

import { useEffect, useRef } from "react";

export function Ticker() {
  const text =
    "XANDER ACADEMY Y  TRADING EN VIVO  ◆  NASDAQ 100 FUTURES  ◆  MENTORÍA 1 A 1  ◆  DISCIPLINA CRITERIO PROPIO EVOLUCION CONSTANTE  ◆  ";
  return (
    <div className="ticker" aria-hidden="true">
      <div className="ticker-track">
        <span>{text}</span>
        <span>{text}</span>
      </div>
    </div>
  );
}

function CandleChart() {
  let seed = 11;
  const random = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const closes = Array.from(
    { length: 28 },
    (_, i) =>
      100 +
      7 * Math.sin((2 * Math.PI * i) / 28) +
      3 * Math.sin((4 * Math.PI * i) / 28 + 1.2) +
      (random() - 0.5) * 3.2,
  );
  const candles = closes.map((close, i) => {
    const open = closes[(i + 27) % 28];
    return {
      open,
      close,
      high: Math.max(open, close) + random() * 1.6,
      low: Math.min(open, close) - random() * 1.6,
    };
  });
  return (
    <div className="chart-band" aria-hidden="true">
      <div className="chart-track">
        {[0, 1].map((copy) => (
          <div className="chart-set" key={copy}>
            {candles.map((c, i) => (
              <div
                className="candle"
                key={i}
                style={{
                  left: i * 16,
                  top: `${140 - (c.high - 100) * 8}px`,
                  height: `${Math.max((c.high - c.low) * 8, 2)}px`,
                }}
              >
                <span className="wick" />
                <span
                  className={`candle-body ${c.close >= c.open ? "bull" : "bear"}`}
                  style={{
                    top: `${(c.high - Math.max(c.open, c.close)) * 8}px`,
                    height: `${Math.max(Math.abs(c.open - c.close) * 8, 3)}px`,
                    animationDelay: `${i * 45}ms`,
                  }}
                />
              </div>
            ))}
            <svg className="chart-line" viewBox="0 0 448 300" aria-hidden="true">
              <polyline
                points={closes.map((c, i) => `${i * 16 + 4},${140 - (c - 100) * 8}`).join(" ")}
              />
            </svg>
          </div>
        ))}
      </div>
    </div>
  );
}

function GoldParticles({ count = 65 }: { count?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = innerWidth,
      height = innerHeight,
      frame = 0,
      last = 0;
    let pointer: { x: number; y: number } | null = null;
    type Particle = {
      x: number;
      y: number;
      r: number;
      speed: number;
      phase: number;
      alpha: number;
      vx: number;
      vy: number;
      life?: number;
      max?: number;
    };
    const make = (): Particle => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.7 + Math.random() * 2.3,
      speed: 0.15 + Math.random() * 0.55,
      phase: Math.random() * 6.28,
      alpha: 0.35 + Math.random() * 0.6,
      vx: 0,
      vy: 0,
    });
    const particles = Array.from({ length: count }, make);
    let sparks: Particle[] = [];
    const sprite = document.createElement("canvas");
    sprite.width = 64;
    sprite.height = 64;
    const s = sprite.getContext("2d")!;
    const gradient = s.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, "rgba(255,250,228,1)");
    gradient.addColorStop(0.16, "rgba(246,222,150,.95)");
    gradient.addColorStop(0.42, "rgba(212,175,55,.32)");
    gradient.addColorStop(1, "rgba(212,175,55,0)");
    s.fillStyle = gradient;
    s.fillRect(0, 0, 64, 64);
    const resize = () => {
      width = innerWidth;
      height = innerHeight;
      const dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const draw = (now: number) => {
      const dt = Math.min(3, (now - (last || now)) / 16.67);
      last = now;
      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = "lighter";
      for (const p of [...particles, ...sparks]) {
        if (!reduced) {
          p.phase += 0.025 * dt;
          if (pointer) {
            const dx = p.x - pointer.x,
              dy = p.y - pointer.y,
              d = Math.hypot(dx, dy);
            if (d < 120 && d > 0) {
              const force = (1 - d / 120) * 0.9;
              p.vx += (dx / d) * force * dt;
              p.vy += (dy / d) * force * dt;
            }
          }
          p.vx *= Math.pow(0.93, dt);
          p.vy *= Math.pow(0.93, dt);
          p.x += (p.vx + Math.sin(p.phase) * 0.14) * dt;
          p.y += (p.vy - p.speed) * dt;
          if (p.life !== undefined) p.life -= dt;
          else if (p.y < -20) {
            p.y = height + 20;
            p.x = Math.random() * width;
          }
          if (p.x < -30) p.x = width + 30;
          if (p.x > width + 30) p.x = -30;
        }
        const fade = Math.max(0, Math.min(1, p.y / 80, (height - p.y) / 80));
        const life = p.life === undefined ? 1 : Math.max(0, p.life / (p.max || 1));
        const size = p.r * 8 * life;
        ctx.globalAlpha = p.alpha * (0.6 + 0.4 * Math.sin(p.phase)) * fade * life;
        ctx.drawImage(sprite, p.x - size / 2, p.y - size / 2, size, size);
      }
      sparks = sparks.filter((p) => p.life === undefined || p.life > 0);
      ctx.globalAlpha = 1;
      if (!reduced && !document.hidden) frame = requestAnimationFrame(draw);
    };
    const move = (e: PointerEvent) => {
      pointer = { x: e.clientX, y: e.clientY };
    };
    const down = (e: PointerEvent) => {
      move(e);
      if (reduced) return;
      for (let i = 0; i < 26; i++) {
        const a = Math.random() * Math.PI * 2,
          v = 1.2 + Math.random() * 3.2,
          life = 35 + Math.random() * 40;
        sparks.push({
          x: e.clientX,
          y: e.clientY,
          r: 1 + Math.random() * 2,
          speed: 0.3,
          phase: Math.random() * 6.28,
          alpha: 0.9,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v,
          life,
          max: life,
        });
      }
    };
    const clear = () => {
      pointer = null;
    };
    const up = (e: PointerEvent) => {
      if (e.pointerType === "touch") clear();
    };
    const visibility = () => {
      cancelAnimationFrame(frame);
      last = 0;
      if (!document.hidden) frame = requestAnimationFrame(draw);
    };
    resize();
    frame = requestAnimationFrame(draw);
    addEventListener("resize", resize);
    addEventListener("pointermove", move);
    addEventListener("pointerdown", down);
    addEventListener("pointerup", up);
    document.addEventListener("pointerleave", clear);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("resize", resize);
      removeEventListener("pointermove", move);
      removeEventListener("pointerdown", down);
      removeEventListener("pointerup", up);
      document.removeEventListener("pointerleave", clear);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [count]);
  return <canvas ref={canvasRef} className="particles" aria-hidden="true" />;
}

export function Background() {
  return (
    <div className="background" aria-hidden="true">
      <div className="grid-layer" />
      <CandleChart />
      <div className="vignette" />
      <GoldParticles />
    </div>
  );
}
