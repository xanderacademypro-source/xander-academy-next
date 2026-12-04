import Link from 'next/link'
import { ArrowLeft, Crown, LockKeyhole, Sparkles } from 'lucide-react'
import { Background, Ticker } from '@/components/visuals'
import { ApplicationForm } from '@/components/application-form'
import { Countdown } from '@/components/countdown'
export default function PostulacionPage() {
  return <><Background /><Ticker /><main className="application-column"><Link className="back-link" href="/"><ArrowLeft size={16} /> VOLVER AL INICIO</Link><header className="application-header reveal"><div className="small-emblem"><Crown size={22} /></div><p className="eyebrow">XANDER ACADEMY PRO · MENTORÍA PRIVADA</p><h1 className="application-title font-serif">El siguiente paso<br /><em>es tuyo.</em></h1><p>Un espacio personalizado para llevar tu mentalidad y tu operativa al siguiente nivel.</p></header><div className="application-divider"><span /><Sparkles size={16} /><span /></div><section className="form-panel reveal delay-one"><div className="form-top"><div><p className="eyebrow">MENTORÍA 1 A 1</p><h2 className="font-serif">Postula ahora</h2></div><span className="form-lock"><LockKeyhole size={14} /> PRIVADO</span></div><p className="form-description">Déjanos tus datos y nos pondremos en contacto contigo para conocer tus objetivos.</p><ApplicationForm /></section><Countdown /><footer className="site-footer"><span className="footer-mark font-serif">XANDER ACADEMY PRO</span><p>El trading implica riesgos. El contenido es educativo y no constituye asesoramiento financiero.</p></footer></main></>
}
