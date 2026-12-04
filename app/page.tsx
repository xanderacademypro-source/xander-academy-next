import { ArrowUpRight, Crown, LockKeyhole, Play, ShieldCheck, TrendingUp, Users } from 'lucide-react'
import Link from 'next/link'
import { Background, Ticker } from '@/components/visuals'
import { Countdown } from '@/components/countdown'

const links = [
  { title: 'Comunidad gratis', subtitle: 'Aprende y crece junto a otros traders', icon: Users, href: '#' },
  { title: 'YouTube', subtitle: 'Trading en vivo y aprendizaje', icon: Play, href: '#' },
  { title: 'APEX', subtitle: 'Fondeo con descuento', icon: ShieldCheck, href: '#' },
  { title: 'Alpha Futures', subtitle: 'Fondeo con descuento', icon: TrendingUp, href: '#' },
] as const
export default function Page() {
  return <><Background /><Ticker /><main className="home-column">
    <header className="brand-header reveal"><div className="avatar-ring"><div className="avatar-inner"><span>XA</span></div></div><p className="eyebrow brand-kicker">TRADING CON PROPÓSITO</p><h1 className="brand-title font-serif">Xander <span>Academy Pro</span></h1><div className="handle"><span />@XANDER.SG<span /></div><p className="intro">Tu siguiente nivel en el trading<br />empieza con una decisión.</p></header>
    <section className="links-section reveal delay-one" aria-label="Enlaces de Xander Academy Pro"><div className="section-heading"><span>EXPLORA LA ACADEMIA</span><span>✦</span></div><Link href="/postulacion" className="featured-wrap"><div className="featured-card"><div className="icon-box featured-icon"><Crown size={21} /></div><div className="link-copy"><div className="feature-label">ACCESO EXCLUSIVO</div><strong>Mentoría 1 a 1</strong><span>Trabajemos juntos en tu evolución</span></div><ArrowUpRight className="link-arrow" size={19} /></div></Link><div className="application-note"><LockKeyhole size={12} /> POSTULACIÓN REQUERIDA <span /> CUPOS LIMITADOS</div>{links.map(({ title, subtitle, icon: Icon, href }) => <a key={title} href={href} className="link-card"><div className="icon-box"><Icon size={19} /></div><div className="link-copy"><strong>{title}</strong><span>{subtitle}</span></div><ArrowUpRight className="link-arrow" size={18} /></a>)}</section>
    <Countdown /><footer className="site-footer"><span className="footer-mark font-serif">XANDER ACADEMY PRO</span><span>DISCIPLINA · VISIÓN · EVOLUCIÓN</span><p>El trading implica riesgos. El contenido es educativo y no constituye asesoramiento financiero.</p></footer>
  </main></>
}
