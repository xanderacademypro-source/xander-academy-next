"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Crown, LockKeyhole, Play, Users } from "lucide-react";
import Link from "next/link";
import { Countdown } from "@/components/countdown";

const links = [
  {
    title: "Comunidad gratis",
    subtitle: "Aprende y crece junto a otros traders",
    icon: Users,
    href: "https://chat.whatsapp.com/EEKoeQITqiC2PRGRpvDRHJ?mode=gi_t",
  },
  {
    title: "YouTube",
    subtitle: "Trading en vivo y aprendizaje",
    icon: Play,
    href: "https://www.youtube.com/@XanderAcademy",
  },
] as const;

export function HomeLinks() {
  const [active, setActive] = useState(0);
  const paused = useRef(false);
  const focused = useRef(false);
  const resumeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const timer = window.setInterval(() => {
      if (!paused.current && !motion.matches) setActive((index) => (index + 1) % 4);
    }, 2000);
    return () => {
      window.clearInterval(timer);
      if (resumeTimer.current) clearTimeout(resumeTimer.current);
    };
  }, []);

  function activate(index: number) {
    if (resumeTimer.current) clearTimeout(resumeTimer.current);
    paused.current = true;
    setActive(index);
  }

  function resume() {
    if (focused.current) return;
    if (resumeTimer.current) clearTimeout(resumeTimer.current);
    resumeTimer.current = setTimeout(() => {
      paused.current = false;
    }, 3000);
  }

  function interactions(index: number) {
    return {
      onPointerEnter: () => activate(index),
      onPointerLeave: resume,
      onFocus: () => {
        focused.current = true;
        activate(index);
      },
      onBlur: () => {
        focused.current = false;
        resume();
      },
    };
  }

  return (
    <section className="links-section reveal delay-one" aria-label="Enlaces de Xander Academy Pro">
      <div className="section-heading">
        <span>EXPLORA LA ACADEMIA</span>
        <span>✦</span>
      </div>
      <Link
        href="/postulacion"
        className={`featured-wrap ${active === 0 ? "link-highlighted" : ""}`}
        {...interactions(0)}
      >
        <div className="featured-card">
          <div className="icon-box featured-icon">
            <Crown size={21} />
          </div>
          <div className="link-copy">
            <div className="feature-label">ACCESO EXCLUSIVO</div>
            <strong>Mentoría 1 a 1</strong>
            <span>Trabajemos juntos en tu evolución</span>
          </div>
          <ArrowUpRight className="link-arrow" size={19} />
        </div>
      </Link>
      <div className="application-note">
        <LockKeyhole size={12} /> POSTULACIÓN REQUERIDA <span /> CUPOS LIMITADOS
      </div>
      {links.map(({ title, subtitle, icon: Icon, href }, index) => (
        <a
          key={title}
          href={href}
          className={`link-card ${active === index + 1 ? "link-highlighted" : ""}`}
          {...interactions(index + 1)}
        >
          <div className="icon-box">
            <Icon size={19} />
          </div>
          <div className="link-copy">
            <strong>{title}</strong>
            <span>{subtitle}</span>
          </div>
          <ArrowUpRight className="link-arrow" size={18} />
        </a>
      ))}
      <Countdown highlighted={active === 3} {...interactions(3)} />
    </section>
  );
}
