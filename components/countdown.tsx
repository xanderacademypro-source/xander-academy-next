"use client";
import { useEffect, useState } from "react";
import useSWR from "swr";
import { Clock3 } from "lucide-react";

const fetcher = (url: string) => fetch(url, { cache: "no-store" }).then((r) => r.json());

export function Countdown() {
  const { data } = useSWR<{ date: string | null; open: boolean }>("/api/countdown", fetcher, {
    refreshInterval: 30000,
  });
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  if (!data?.open || !data.date || now === null) return null;
  const difference = Math.max(0, new Date(data.date).getTime() - now);
  if (!Number.isFinite(difference) || difference <= 0) return null;
  const values = [
    Math.floor(difference / 86400000),
    Math.floor(difference / 3600000) % 24,
    Math.floor(difference / 60000) % 60,
    Math.floor(difference / 1000) % 60,
  ];
  return (
    <section className="countdown" aria-label="Tiempo restante para la próxima apertura">
      <div className="countdown-heading">
        <Clock3 size={15} />
        <span>PRÓXIMA APERTURA</span>
      </div>
      <div className="countdown-values">
        {values.map((value, index) => (
          <div key={index}>
            <strong>{String(value).padStart(2, "0")}</strong>
            <span>{["DÍAS", "HORAS", "MIN", "SEG"][index]}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
