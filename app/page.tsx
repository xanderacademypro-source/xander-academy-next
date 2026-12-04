import { ArrowUpRight, BookOpen, Crown, MessageCircle, Play, ShieldCheck, TrendingUp } from 'lucide-react'
import Link from 'next/link'
import { Background, Ticker } from '@/components/atmosphere'
import { Countdown } from '@/components/countdown'

const links = [
  { title: 'Comunidad gratis', subtitle: 'Aprende y crece junto a nosotros', icon: MessageCircle, href: '#' },
  { title: 'Trading en vivo', subtitle: 'Análisis y educación en YouTube', icon: Play, href: '#' },
  { title: 'APEX', subtitle: 'Fondeo con descuento', icon: ShieldCheck, href: '#' },
  { title: 'Alpha Futures', subtitle: 'Fondeo con descuento', icon: TrendingUp, href: '#' },
]

export default function Home() {
  return <main className="site-shell font-sans">
    <Background /><Ticker />
    <div className="content-column">
      <header className="brand-header entrance">
        <div className="avatar-ring"><div className="avatar-inner"><span>XA</span></div></div>
        <p className="eyebrow top-label">EL SIGUIENTE NIVEL COMIENZA AQUÍ</p>
        <h1 className="brand-title font-serif">XANDER <span>ACADEMY PRO</span></h1>
        <div className="handle"><i />@XANDER.SG<i /></div>
        <p className="intro">Disciplina, estrategia y comunidad.<br />Tu camino en el trading empieza aquí.</p>
      </header>
      <section className="links-section" aria-label="Enlaces de Xander Academy Pro">
        <div className="section-label"><span>EXPLORA LA ACADEMIA</span><span>✦</span></div>
        <Link href="/postulacion" className="featured-link entrance delay-1">
          <div className="featured-inner"><div className="icon-box featured-icon"><Crown size={21} strokeWidth={1.5}/></div><div className="link-copy"><span className="featured-kicker">ACCESO EXCLUSIVO</span><strong>Mentoría 1 a 1</strong><small>Da el siguiente paso en tu trading</small></div><ArrowUpRight className="link-arrow" size={20}/></div>
        </Link>
        <div className="link-list">{links.map(({title,subtitle,icon: Icon,href}, i) => <a key={title} href={href} className={`link-card entrance delay-${i+2}`}><span className="icon-box"><Icon size={19} strokeWidth={1.5}/></span><span className="link-copy"><strong>{title}</strong><small>{subtitle}</small></span><ArrowUpRight className="link-arrow" size={18}/></a>)}</div>
      </section>
      <div className="countdown-wrap"><Countdown compact /></div>
      <footer><span className="footer-mark font-serif">XANDER ACADEMY PRO</span><span>TRADING · MENTALIDAD · DISCIPLINA</span><p>La educación no garantiza resultados financieros.</p></footer>
    </div>
  </main>
}
