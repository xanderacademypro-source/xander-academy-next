"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

export function Ticker() {
  const tickerRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLSpanElement>(null);
  const [layout, setLayout] = useState({ copies: 2, width: 0 });

  useEffect(() => {
    const ticker = tickerRef.current;
    const copy = copyRef.current;
    if (!ticker || !copy) return;

    const updateLayout = () => {
      const width = copy.getBoundingClientRect().width;
      if (!width) return;
      const copies = Math.max(2, Math.ceil(ticker.clientWidth / width) + 1);
      setLayout((current) =>
        current.copies === copies && current.width === width ? current : { copies, width },
      );
    };

    const observer = new ResizeObserver(updateLayout);
    observer.observe(ticker);
    observer.observe(copy);
    updateLayout();
    return () => observer.disconnect();
  }, []);

  const trackStyle = layout.width
    ? ({ "--ticker-distance": `-${layout.width}px` } as CSSProperties)
    : undefined;

  return (
    <div className="ticker" ref={tickerRef} aria-hidden="true">
      <div className="ticker-track" style={trackStyle}>
        {Array.from({ length: layout.copies }, (_, copy) => (
          <span className="ticker-copy" key={copy} ref={copy === 0 ? copyRef : undefined}>
            XANDER ACADEMY{"  ◆  "}TRADING EN <span className="ticker-live">VIVO</span>
            {"  ◆  "}MENTORIA 1 A 1{"  ◆  "}
            <span className="ticker-highlight">DISCIPLINA Y CRITERIO PROPIO</span>
            {"  ◆  "}
          </span>
        ))}
      </div>
    </div>
  );
}
function GridBackground() {
  return (
    <div className="grid-background">
      <span className="cross cross-one">+</span>
      <span className="cross cross-two">+</span>
      <span className="cross cross-three">+</span>
    </div>
  );
}
function CandleChart() {
  let seed = 11;
  const random = () => {
    seed |= 0;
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
    <div className="chart-band">
      <div className="chart-track">
        {[0, 1].map((copy) => (
          <div className="chart-copy" key={copy}>
            {candles.map((c, i) => {
              const top = (112 - Math.max(c.open, c.close)) * 12;
              const body = Math.max(4, Math.abs(c.open - c.close) * 12);
              return (
                <div
                  className="candle"
                  key={i}
                  style={{ left: i * 16, top: (112 - c.high) * 12, height: (c.high - c.low) * 12 }}
                >
                  <span className="wick" />
                  <span
                    className={`candle-body ${c.close >= c.open ? "bull" : "bear"}`}
                    style={{
                      top: top - (112 - c.high) * 12,
                      height: body,
                      animationDelay: `${i * 45}ms`,
                    }}
                  />
                </div>
              );
            })}
            <svg aria-hidden="true" className="chart-line" viewBox="0 0 448 320">
              <polyline
                points={closes.map((c, i) => `${i * 16 + 4},${(112 - c) * 12}`).join(" ")}
              />
            </svg>
          </div>
        ))}
      </div>
    </div>
  );
}

type Particle = {
  x: number;
  y: number;
  r: number;
  speed: number;
  phase: number;
  sway: number;
  alpha: number;
  bokeh: boolean;
  vx: number;
  vy: number;
  star: boolean;
};
type Spark = { x: number; y: number; vx: number; vy: number; life: number; max: number };
function GoldParticles({ count = 50 }: { count?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0,
      height = 0,
      frame = 0,
      last = 0;
    let pointer: { x: number; y: number } | null = null;
    let lastTrail = 0;
    let sparks: Spark[] = [];
    const particles: Particle[] = [];
    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = 128;
    const s = sprite.getContext("2d")!;
    const gradient = s.createRadialGradient(64, 64, 0, 64, 64, 64);
    gradient.addColorStop(0, "rgba(255,250,228,1)");
    gradient.addColorStop(0.16, "rgba(246,222,150,.95)");
    gradient.addColorStop(0.42, "rgba(212,175,55,.32)");
    gradient.addColorStop(1, "rgba(212,175,55,0)");
    s.fillStyle = gradient;
    s.fillRect(0, 0, 128, 128);
    const make = (): Particle => {
      const bokeh = Math.random() < 0.14;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: bokeh ? 9 + Math.random() * 14 : 0.9 + Math.random() * 2.3,
        speed: bokeh ? 0.08 + Math.random() * 0.16 : 0.22 + Math.random() * 0.6,
        phase: Math.random() * 7,
        sway: Math.random() * 2,
        alpha: bokeh ? 0.22 + Math.random() * 0.3 : 0.55 + Math.random() * 0.45,
        bokeh,
        vx: 0,
        vy: 0,
        star: Math.random() < 0.14,
      };
    };
    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!particles.length) for (let i = 0; i < count; i++) particles.push(make());
    };
    const addSparks = (x: number, y: number, amount: number, speedScale = 1) => {
      if (reduced.matches) return;
      for (let i = 0; i < amount && sparks.length < 120; i++) {
        const a = Math.random() * Math.PI * 2,
          speed = (1.2 + Math.random() * 3.2) * speedScale,
          life = 35 + Math.random() * 40;
        sparks.push({
          x,
          y,
          vx: Math.cos(a) * speed,
          vy: Math.sin(a) * speed - 1,
          life,
          max: life,
        });
      }
    };
    const move = (e: PointerEvent) => {
      pointer = { x: e.clientX, y: e.clientY };
      if (e.timeStamp - lastTrail > 45) {
        addSparks(e.clientX, e.clientY, 2, 0.35);
        lastTrail = e.timeStamp;
      }
    };
    const down = (e: PointerEvent) => {
      pointer = { x: e.clientX, y: e.clientY };
      addSparks(e.clientX, e.clientY, 26);
    };
    const up = (e: PointerEvent) => {
      if (e.pointerType === "touch") pointer = null;
    };
    const leave = () => {
      pointer = null;
    };
    const draw = (time: number) => {
      const dt = Math.min(3, (time - (last || time)) / 16.67) * 0.55;
      last = time;
      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = "lighter";
      if (pointer && !reduced.matches) {
        ctx.globalAlpha = 0.12;
        ctx.drawImage(sprite, pointer.x - 110, pointer.y - 110, 220, 220);
      }
      particles.forEach((p) => {
        if (!reduced.matches) {
          p.phase += 0.018 * dt;
          if (pointer) {
            const dx = p.x - pointer.x,
              dy = p.y - pointer.y,
              d = Math.hypot(dx, dy);
            if (d > 0 && d < 120) {
              const f = (1 - d / 120) * 0.9 * dt;
              p.vx += (dx / d) * f;
              p.vy += (dy / d) * f;
            }
          }
          p.vx *= Math.pow(0.93, dt);
          p.vy *= Math.pow(0.93, dt);
          p.x += (Math.sin(p.phase) * p.sway * 0.15 + p.vx) * dt;
          p.y += (-p.speed + p.vy) * dt;
          if (p.y < -30) {
            p.y = height + 30;
            p.x = Math.random() * width;
          }
          if (p.x < -30) p.x = width + 30;
          if (p.x > width + 30) p.x = -30;
        }
        const twinkle = 0.6 + 0.4 * Math.sin(p.phase);
        const fade = Math.max(0, Math.min(1, p.y / 100, (height - p.y) / 100));
        ctx.globalAlpha = p.alpha * twinkle * fade;
        const size = p.r * (p.bokeh ? 3 : 8);
        ctx.drawImage(sprite, p.x - size / 2, p.y - size / 2, size, size);
        if (p.star && !p.bokeh && twinkle > 0.82) {
          ctx.strokeStyle = "#FFF3C4";
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(p.x - p.r * 2, p.y);
          ctx.lineTo(p.x + p.r * 2, p.y);
          ctx.moveTo(p.x, p.y - p.r * 2);
          ctx.lineTo(p.x, p.y + p.r * 2);
          ctx.stroke();
        }
      });
      sparks = sparks.filter((p) => p.life > 0);
      sparks.forEach((p) => {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 0.015 * dt;
        p.life -= dt;
        ctx.globalAlpha = p.life / p.max;
        const size = (8 * p.life) / p.max;
        ctx.drawImage(sprite, p.x - size / 2, p.y - size / 2, size, size);
      });
      ctx.globalAlpha = 1;
      if (!document.hidden && !reduced.matches) frame = requestAnimationFrame(draw);
    };
    const visibility = () => {
      cancelAnimationFrame(frame);
      last = 0;
      if (!document.hidden) frame = requestAnimationFrame(draw);
    };
    resize();
    frame = requestAnimationFrame(draw);
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointerleave", leave);
    document.addEventListener("visibilitychange", visibility);
    reduced.addEventListener("change", visibility);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointerleave", leave);
      document.removeEventListener("visibilitychange", visibility);
      reduced.removeEventListener("change", visibility);
    };
  }, [count]);
  return <canvas ref={canvasRef} className="particle-canvas" />;
}
export function Background() {
  return (
    <div className="background-layers" aria-hidden="true">
      <GridBackground />
      <CandleChart />
      <div className="vignette" />
      <GoldParticles />
    </div>
  );
}
