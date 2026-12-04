import { Resend } from 'resend'

export async function POST(request:Request){
  if(Number(request.headers.get('content-length')||0)>4096) return Response.json({error:'La solicitud es demasiado grande.'},{status:413})
  let body: Record<string,unknown>
  try { body=await request.json() } catch { return Response.json({error:'Solicitud inválida.'},{status:400}) }
  if (!body || typeof body !== 'object') return Response.json({error:'Solicitud inválida.'},{status:400})
  if(body.website) return Response.json({ok:true})
  const name=typeof body.name==='string'?body.name.trim():'';const whatsapp=typeof body.whatsapp==='string'?body.whatsapp.trim():'';const email=typeof body.email==='string'?body.email.trim():''
  if(name.length<2||name.length>100||!/^\+?[0-9\s().-]{7,25}$/.test(whatsapp)||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254||body.consent!==true) return Response.json({error:'Revisa tus datos y acepta el consentimiento para continuar.'},{status:400})
  const to=process.env.APPLICATION_TO_EMAIL;const domain=process.env.RESEND_EMAIL_DOMAIN
  if(!process.env.RESEND_API_KEY||!domain||!to) return Response.json({error:'El envío aún no está configurado. Inténtalo más tarde.'},{status:503})
  try { const resend=new Resend(process.env.RESEND_API_KEY);const {error}=await resend.emails.send({from:`Xander Academy Pro <postulaciones@${domain}>`,to:[to],replyTo:email,subject:'Nueva postulación · Mentoría 1 a 1',text:`Nueva postulación a Xander Academy Pro\n\nNombre: ${name}\nWhatsApp: ${whatsapp}\nCorreo: ${email}\n\nLa persona aceptó ser contactada, recibir comunicaciones de marketing y el tratamiento de sus datos para gestionar su postulación.`});if(error)throw error;return Response.json({ok:true}) } catch { return Response.json({error:'No pudimos enviar tu postulación. Inténtalo de nuevo.'},{status:502}) }
}
