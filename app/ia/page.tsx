"use client";

import { FormEvent, useEffect, useRef, useState } from "react";

type ChatMessage = {
  role: "agent" | "user";
  text: string;
};

const BAYER = [
  [0, 32, 8, 40, 2, 34, 10, 42],
  [48, 16, 56, 24, 50, 18, 58, 26],
  [12, 44, 4, 36, 14, 46, 6, 38],
  [60, 28, 52, 20, 62, 30, 54, 22],
  [3, 35, 11, 43, 1, 33, 9, 41],
  [51, 19, 59, 27, 49, 17, 57, 25],
  [15, 47, 7, 39, 13, 45, 5, 37],
  [63, 31, 55, 23, 61, 29, 53, 21],
].map((row) => row.map((value) => (value + 0.5) / 64));

function ParticleField({ thinking }: { thinking: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const context = canvas.getContext("2d", { alpha: true });
    if (!context) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mouse = { x: 0.68, y: 0.55 };
    const position = { x: 0.68, y: 0.55 };
    let cols = 0;
    let rows = 0;
    let image: ImageData | null = null;
    let frame = 0;

    const resize = () => {
      const bounds = canvas.parentElement?.getBoundingClientRect();
      if (!bounds) return;

      cols = Math.max(1, Math.ceil(bounds.width / 6));
      rows = Math.max(1, Math.ceil(bounds.height / 6));
      canvas.width = cols;
      canvas.height = rows;
      canvas.style.width = `${bounds.width}px`;
      canvas.style.height = `${bounds.height}px`;
      context.imageSmoothingEnabled = false;
      image = context.createImageData(cols, rows);
      paint(performance.now());
    };

    const paint = (time: number) => {
      if (!image) return;

      const data = image.data;
      const aspect = cols / rows;
      const centerX = position.x * cols;
      const centerY = position.y * rows;
      const radius = Math.max(cols, rows) * (thinking ? 0.72 : 0.58);

      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const dx = (x - centerX) / radius;
          const dy = ((y - centerY) / radius) * aspect;
          const distance = Math.sqrt(dx * dx + dy * dy);
          const wave = 0.055 * Math.sin(x * 0.18 + time * 0.0011) * Math.cos(y * 0.22 - time * 0.0008);
          const jitterSeed = ((((x * 374761393 + y * 668265263) ^ 0x5bd1e995) >>> 0) % 1000) / 1000;
          let value =
            Math.min(0.92, Math.max(0, 1 - distance) ** 2.15 * (thinking ? 1.08 : 0.78)) +
            wave +
            0.015 +
            (jitterSeed - 0.5) * 0.06;

          value *= thinking
            ? 0.88 + 0.12 * (y / rows)
            : 0.48 + 0.52 * (x / cols) * 0.55 + 0.38 * (y / rows);

          const index = (y * cols + x) * 4;
          if (value <= BAYER[y & 7][x & 7]) {
            data[index + 3] = 0;
            continue;
          }

          const heat = thinking ? Math.max(0, 1 - distance * 1.12) ** 2 : 0;
          if (thinking) {
            data[index] = 212;
            data[index + 1] = 175 + 15 * heat;
            data[index + 2] = 55 + 17 * heat;
            data[index + 3] = 150 + 105 * heat;
          } else {
            data[index] = 174;
            data[index + 1] = 179;
            data[index + 2] = 185;
            data[index + 3] = 72;
          }
        }
      }

      context.clearRect(0, 0, cols, rows);
      context.putImageData(image, 0, 0);
    };

    const animate = (time: number) => {
      position.x += (mouse.x - position.x) * 0.06;
      position.y += (mouse.y - position.y) * 0.06;
      paint(time);
      if (!reducedMotion) frame = window.requestAnimationFrame(animate);
    };

    const trackPointer = (event: PointerEvent) => {
      const bounds = canvas.getBoundingClientRect();
      if (event.clientY < bounds.top || event.clientY > bounds.bottom) return;
      mouse.x = (event.clientX - bounds.left) / bounds.width;
      mouse.y = (event.clientY - bounds.top) / bounds.height;
    };

    const observer = new ResizeObserver(resize);
    if (canvas.parentElement) observer.observe(canvas.parentElement);
    window.addEventListener("pointermove", trackPointer, { passive: true });
    resize();
    if (reducedMotion) paint(performance.now());
    else frame = window.requestAnimationFrame(animate);

    return () => {
      observer.disconnect();
      window.removeEventListener("pointermove", trackPointer);
      window.cancelAnimationFrame(frame);
    };
  }, [thinking]);

  return (
    <div className={`background-thinking-field${thinking ? " is-thinking" : ""}`} aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  );
}

function CoachAvatar() {
  return (
    <div className="avatar" aria-hidden="true">
      <svg viewBox="0 0 96 96" role="img">
        <defs>
          <radialGradient id="coach-bg" cx="50%" cy="35%" r="70%">
            <stop offset="0%" stopColor="#323842" />
            <stop offset="100%" stopColor="#11151c" />
          </radialGradient>
        </defs>
        <circle cx="48" cy="48" r="48" fill="url(#coach-bg)" />
        <path d="M22 43c0-20 11-32 26-32 17 0 28 13 27 34-7-8-15-13-27-13S30 37 22 43Z" fill="#17171b" />
        <path d="M31 42c0-13 7-22 17-22s17 9 17 22v9c0 14-7 25-17 25S31 65 31 51v-9Z" fill="#d7a985" />
        <path d="M29 43c1-18 9-28 19-28 12 0 20 10 20 28-8-2-16-8-20-16-3 8-10 14-19 16Z" fill="#202126" />
        <path d="M36 46c3-2 7-2 10 0M50 46c3-2 7-2 10 0" fill="none" stroke="#4a3630" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="41" cy="50" r="1.7" fill="#24262b" />
        <circle cx="55" cy="50" r="1.7" fill="#24262b" />
        <path d="M43 61c3 2 7 2 10 0" fill="none" stroke="#9d4f54" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M24 94c2-15 11-24 24-24s22 9 24 24H24Z" fill="#252a34" />
        <path d="M39 72l9 10 9-10 5 22H34l5-22Z" fill="#d4af37" />
        <path d="M48 82v12" stroke="#f3d98b" strokeWidth="1.5" />
      </svg>
    </div>
  );
}

export default function IaPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const thinkingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (thinkingTimer.current) clearTimeout(thinkingTimer.current);
    };
  }, []);

  function submitMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = draft.trim();
    if (!text || isThinking) return;

    setMessages((current) => [...current, { role: "user", text }]);
    setDraft("");
    setIsThinking(true);

    thinkingTimer.current = setTimeout(() => {
      setMessages((current) => [
        ...current,
        {
          role: "agent",
          text: "Vamos a descomponerlo con criterio: define primero qué parte del proceso quieres mejorar y qué información tienes disponible.",
        },
      ]);
      setIsThinking(false);
    }, 1400);
  }

  return (
    <main className="ia-page">
      <ParticleField thinking={isThinking} />

      <section className="chat-panel" aria-label="Chat con tu entrenadora">
        <div className="chat-scroll">
          <header className="agent-header">
            <CoachAvatar />
            <p>Entrenadora</p>
          </header>

          <article className="agent-message">
            <p>
              Antes de entrar en el mercado, necesitamos claridad sobre tu <strong>plan</strong>,
              tu tolerancia al riesgo y el estado real de tu ejecución.
            </p>
            <p>
              No buscamos más señales. Buscamos <strong>mejor criterio</strong>: reglas simples,
              revisión constante y decisiones que puedas sostener sin emociones.
            </p>
          </article>

          {messages.map((message, index) => (
            <article
              className={message.role === "agent" ? "agent-message follow-up" : "user-message"}
              key={`${message.role}-${index}`}
            >
              {message.text}
            </article>
          ))}

          <div className="metadata">1 vueltas · 2 tools · endTurn</div>
        </div>

        <form className="composer" onSubmit={submitMessage}>
          <span className="prompt-symbol" aria-hidden="true">›</span>
          <input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Pregunta a tu entrenadora"
            aria-label="Pregunta a tu entrenadora"
            disabled={isThinking}
          />
        </form>
      </section>

      <style jsx global>{`
        .ia-page {
          --gold: #d4af37;
          min-height: 100vh;
          height: 100vh;
          display: grid;
          place-items: center;
          padding: 16px;
          overflow: hidden;
          background-color: #0a0d12;
          background-image:
            radial-gradient(circle, rgba(212, 175, 55, 0.11) 0.65px, transparent 0.75px),
            radial-gradient(circle at 75% 20%, rgba(212, 175, 55, 0.04), transparent 32%);
          background-size: 18px 18px, 100% 100%;
          font-family: "JetBrains Mono", "Fira Code", "IBM Plex Mono", monospace;
        }

        .background-thinking-field {
          position: fixed;
          z-index: 0;
          left: 0;
          right: 0;
          bottom: 0;
          width: 100vw;
          height: 33.333vh;
          overflow: hidden;
          pointer-events: none;
          opacity: 1;
          mask-image: linear-gradient(180deg, transparent 0%, #000 28%, #000 100%);
          transition: opacity 220ms ease;
        }

        .background-thinking-field.is-thinking {
          opacity: 1;
        }

        .background-thinking-field canvas {
          display: block;
          width: 100%;
          height: 100%;
          image-rendering: pixelated;
          image-rendering: crisp-edges;
        }

        .chat-panel {
          z-index: 1;
          width: min(58vw, 820px);
          height: calc(100vh - 32px);
          max-height: 920px;
          position: relative;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          border: 1px solid #2a2e35;
          border-radius: 12px;
          background: rgba(10, 13, 18, 0.97);
          box-shadow: 0 24px 70px rgba(0, 0, 0, 0.42);
        }

        .chat-scroll {
          flex: 1 1 auto;
          min-height: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          overflow-y: auto;
          padding: 28px 32px 18px;
          scrollbar-width: thin;
          scrollbar-color: #343941 transparent;
        }

        .agent-header {
          display: flex;
          flex-direction: column;
          align-items: center;
          flex: none;
        }

        .avatar {
          width: 68px;
          height: 68px;
          border: 1.5px solid var(--gold);
          border-radius: 50%;
          overflow: hidden;
          background: #11151c;
          box-shadow:
            0 0 12px rgba(212, 175, 55, 0.18),
            0 0 26px rgba(212, 175, 55, 0.08);
        }

        .avatar :global(svg) {
          display: block;
          width: 100%;
          height: 100%;
        }

        .agent-header p {
          margin: 9px 0 0;
          color: var(--gold);
          font-size: 13px;
          line-height: 1;
          letter-spacing: 0.02em;
        }

        .agent-message {
          width: min(100%, 570px);
          margin: 34px auto 0;
          color: #c8ccd4;
          font-size: 15px;
          line-height: 1.6;
          text-align: left;
        }

        .agent-message p {
          margin: 0 0 20px;
        }

        .agent-message p:last-child {
          margin-bottom: 0;
        }

        .agent-message strong {
          color: var(--gold);
          font-weight: 600;
        }

        .follow-up {
          padding-top: 20px;
          border-top: 1px solid rgba(90, 95, 106, 0.15);
        }

        .user-message {
          width: min(100%, 570px);
          margin: 20px auto 0;
          padding: 12px 14px;
          border-left: 1px solid rgba(212, 175, 55, 0.55);
          color: #e1e3e8;
          background: rgba(255, 255, 255, 0.018);
          font-size: 14px;
          line-height: 1.55;
        }

        .metadata {
          width: min(100%, 570px);
          margin: 26px auto 8px;
          color: #5a5f6a;
          font-size: 12px;
          line-height: 1.4;
          text-align: left;
        }

        .composer {
          z-index: 3;
          flex: 0 0 auto;
          display: flex;
          align-items: center;
          gap: 10px;
          margin: 12px 28px 28px;
          min-height: 54px;
          padding: 12px 16px;
          border: 1px solid rgba(212, 175, 55, 0.3);
          border-radius: 8px;
          background: #080a0e;
        }

        .prompt-symbol {
          color: var(--gold);
          font-size: 23px;
          line-height: 1;
          transform: translateY(-1px);
        }

        .composer input {
          width: 100%;
          border: 0;
          outline: 0;
          background: transparent;
          color: #c8ccd4;
          font-size: 13px;
        }

        .composer input::placeholder {
          color: #686d77;
          opacity: 1;
        }

        .composer input:disabled {
          cursor: wait;
          opacity: 0.72;
        }

        @media (prefers-reduced-motion: reduce) {
          .background-thinking-field canvas {
            opacity: 1;
          }
        }

        @media (max-width: 900px) {
          .ia-page {
            padding: 0;
          }

          .chat-panel {
            width: 100%;
            height: 100vh;
            max-height: none;
            border-right: 0;
            border-left: 0;
            border-radius: 0;
          }

          .chat-scroll {
            padding: 24px 20px 14px;
          }

          .composer {
            margin: 12px 20px 20px;
          }

        }
      `}</style>
    </main>
  );
}
