"use client";

import { useEffect, useState } from "react";
import useSWR from "swr";
import { format, isValid, parseISO } from "date-fns";
import { es } from "date-fns/locale";
import { ArrowRight, ArrowUpRight } from "lucide-react";

type CountdownData = { date: string | null; open: boolean };
type CountdownProps = {
  highlighted?: boolean;
  onPointerEnter?: () => void;
  onPointerLeave?: () => void;
  onFocus?: () => void;
  onBlur?: () => void;
};

const fetcher = async (url: string): Promise<CountdownData> => {
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) throw new Error("No se pudo consultar la fecha de la clase.");
  return response.json() as Promise<CountdownData>;
};

const classUrl = "https://clasegratis.xanderacademypro.com/";

export function Countdown({
  highlighted = false,
  onPointerEnter,
  onPointerLeave,
  onFocus,
  onBlur,
}: CountdownProps) {
  const { data } = useSWR<CountdownData>("/api/countdown", fetcher, {
    refreshInterval: 30000,
  });
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  if (!data?.open || !data.date || now === null) return null;

  const targetDate = parseISO(data.date);
  if (!isValid(targetDate)) return null;

  const difference = targetDate.getTime() - now;
  if (difference <= 0) return null;

  const days = Math.floor(difference / 86400000);
  const hours = Math.floor(difference / 3600000) % 24;
  const minutes = Math.floor(difference / 60000) % 60;
  const seconds = Math.floor(difference / 1000) % 60;
  const formattedDate = format(targetDate, "MMMM d", { locale: es });
  const dateLabel = `${formattedDate.charAt(0).toLocaleUpperCase("es")}${formattedDate.slice(1)}`;

  return (
    <a
      className={`class-countdown ${highlighted ? "link-highlighted" : ""}`}
      href={classUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Clase gratis el ${dateLabel}. Comienza en ${days} días, ${hours} horas, ${minutes} minutos y ${seconds} segundos.`}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      onFocus={onFocus}
      onBlur={onBlur}
    >
      <ArrowRight className="class-countdown-leading-icon" size={21} aria-hidden="true" />
      <span className="class-countdown-copy">
        <span className="class-countdown-heading">
          <strong>Clase gratis</strong>
          <span className="class-countdown-date">{dateLabel}</span>
        </span>
        <span className="class-countdown-timer" aria-hidden="true">
          <span className="class-countdown-label">Empieza en</span>
          <span>
            <strong>{String(days).padStart(2, "0")}</strong>
            <small>d</small>
          </span>
          <span>
            <strong>{String(hours).padStart(2, "0")}</strong>
            <small>h</small>
          </span>
          <span>
            <strong>{String(minutes).padStart(2, "0")}</strong>
            <small>m</small>
          </span>
          <span>
            <strong>{String(seconds).padStart(2, "0")}</strong>
            <small>s</small>
          </span>
        </span>
      </span>
      <ArrowUpRight className="class-countdown-trailing-icon" size={18} aria-hidden="true" />
    </a>
  );
}
