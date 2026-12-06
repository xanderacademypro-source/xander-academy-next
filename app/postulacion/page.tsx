import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Background } from "@/components/visuals";
import { ApplicationExperience } from "@/components/application-form";
import { MentorPortrait } from "@/components/mentor-portrait";

export const metadata: Metadata = {
  title: "Postulación a mentoría 1 a 1 | Xander Academy Pro",
  description: "Postula a la mentoría personalizada de Xander Academy Pro.",
};

export default function PostulacionPage() {
  return (
    <>
      <Background />
      <main className="application-wizard">
        <header className="wizard-hero">
          <Link href="/" className="wizard-home-link">
            <ArrowLeft size={16} /> Inicio
          </Link>
          <MentorPortrait />
          <div className="wizard-brand">
            <p>MENTORÍA PRIVADA · 1 A 1</p>
            <div className="wizard-brand-name font-serif">Xander <em>Academy</em></div>
            <span>Tu siguiente nivel comienza aquí.</span>
          </div>
        </header>
        <section className="wizard-panel" aria-label="Formulario de postulación">
          <ApplicationExperience />
        </section>
        <footer className="wizard-footer">
          El trading implica riesgos. El contenido es educativo y no constituye asesoramiento
          financiero.
        </footer>
      </main>
    </>
  );
}
