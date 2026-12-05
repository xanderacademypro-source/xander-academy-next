import { BadgeCheck } from "lucide-react";
import { HomeLinks } from "@/components/home-links";
import { Background, Ticker } from "@/components/visuals";
import { Countdown } from "@/components/countdown";
import { MentorPortrait } from "@/components/mentor-portrait";

export default function Page() {
  return (
    <>
      <Background />
      <Ticker />
      <main className="home-column">
        <header className="brand-header reveal">
          <MentorPortrait />
          <div className="brand-info">
            <p className="eyebrow brand-kicker">TRADING CON PROPÓSITO</p>
            <h1 className="brand-title font-serif">
              Xander <span>Academy Pro</span>
            </h1>
            <div className="handle">
              <span />
              @XANDER.SG
              <BadgeCheck aria-hidden="true" className="verified-badge" size={16} />
              <span />
            </div>
            <p className="intro">
              Tu siguiente nivel en el trading
              <br />
              empieza con una decisión.
            </p>
          </div>
        </header>
        <HomeLinks />
        <Countdown />
        <footer className="site-footer">
          <span>DISCIPLINA · CRITERIO PROPIO · EVOLUCIÓN CONSTANTE</span>
          <p>
            El trading implica riesgos. El contenido es educativo y no constituye asesoramiento
            financiero.
          </p>
        </footer>
      </main>
    </>
  );
}
