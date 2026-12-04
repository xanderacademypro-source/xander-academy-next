import Link from 'next/link'
import { ArrowLeft, Crown, Sparkles, Target, Users } from 'lucide-react'
import { Background, Ticker } from '@/components/atmosphere'
import { Countdown } from '@/components/countdown'
import { ApplicationForm } from '@/components/application-form'

export default function Postulacion() {
  return <main className="site-shell font-sans"><Background/><Ticker/><div className="application-column">
    <Link href="/" className="back-link"><ArrowLeft size={16}/> VOLVER A INICIO</Link>
    <header className="application-header"><div className="mini-mark font-serif">XA</div><p className="eyebrow">XANDER ACADEMY PRO · MENTORÍA EXCLUSIVA</p><h1 className="font-serif">Tu siguiente nivel<br/><em>comienza aquí.</em></h1><p>Un espacio de acompañamiento personalizado para construir una base sólida y avanzar con intención en tu camino en el trading.</p></header>
    <div className="benefit-row"><span><Target size={16}/> Enfoque personalizado</span><span><Users size={16}/> Mentoría 1 a 1</span><span><Sparkles size={16}/> Comunidad</span></div>
    <section className="application-card" aria-labelledby="form-title"><div className="application-card-top"><span className="icon-box"><Crown size={20}/></span><div><span className="featured-kicker">DA EL PRIMER PASO</span><h2 id="form-title" className="font-serif">Postula a la mentoría</h2></div></div><p className="form-intro">Déjanos tus datos y nuestro equipo se pondrá en contacto contigo para contarte más.</p><Countdown/><ApplicationForm/></section>
    <footer><span className="footer-mark font-serif">XANDER ACADEMY PRO</span><span>TRADING · MENTALIDAD · DISCIPLINA</span><p>La educación no garantiza resultados financieros.</p></footer>
  </div></main>
}
