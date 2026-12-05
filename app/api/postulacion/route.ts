import { Resend } from 'resend'
import { applicationQuestions, callingCodes } from '@/lib/application-questions'

export async function POST(request: Request) {
  if (Number(request.headers.get('content-length') || 0) > 8192) return Response.json({ error: 'La solicitud es demasiado grande.' }, { status: 413 })
  let body: Record<string, unknown>
  try { body = await request.json() } catch { return Response.json({ error: 'Solicitud inválida.' }, { status: 400 }) }
  if (!body || typeof body !== 'object' || Array.isArray(body)) return Response.json({ error: 'Solicitud inválida.' }, { status: 400 })
  if (body.website) return Response.json({ ok: true })

  const name = typeof body.name === 'string' ? body.name.trim() : ''
  const email = typeof body.email === 'string' ? body.email.trim() : ''
  const phone = typeof body.whatsapp === 'string' ? body.whatsapp : ''
  const confirmation = typeof body.whatsappConfirmation === 'string' ? body.whatsappConfirmation : ''
  const code = typeof body.callingCode === 'string' ? body.callingCode : ''
  const country = typeof body.country === 'string' ? body.country.trim() : ''
  const validChoices = applicationQuestions.filter(question => question.type === 'choice').every(question => typeof body[question.key] === 'string' && question.options?.includes(body[question.key] as string))
  if (name.length < 2 || name.length > 100 || country.length < 2 || country.length > 100 || /[\r\n]/.test(name + country) || !/^\d{7,15}$/.test(phone) || phone !== confirmation || !callingCodes.some(([, callingCode]) => callingCode === code) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || body.consent !== true || !validChoices) return Response.json({ error: 'Revisa tus respuestas, confirma tu WhatsApp y acepta el consentimiento para continuar.' }, { status: 400 })

  const to = process.env.APPLICATION_TO_EMAIL
  const domain = process.env.RESEND_EMAIL_DOMAIN
  if (!process.env.RESEND_API_KEY || !domain || !to) return Response.json({ error: 'El envío aún no está configurado. Inténtalo más tarde.' }, { status: 503 })
  const responses = applicationQuestions.filter(question => question.type === 'choice').map(question => `${question.prompt || question.question || 'Garantía'}: ${body[question.key]}`).join('\n')
  try {
    const resend = new Resend(process.env.RESEND_API_KEY)
    const { error } = await resend.emails.send({ from: `Xander Academy Pro <postulaciones@${domain}>`, to: [to], replyTo: email, subject: 'Nueva postulación · Mentoría 1 a 1', text: `Nueva postulación a Xander Academy Pro\n\nNombre: ${name}\nPaís: ${country}\nWhatsApp: ${code} ${phone}\nCorreo: ${email}\n\n${responses}\n\nLa persona aceptó ser contactada, recibir comunicaciones de marketing y el tratamiento de sus datos para gestionar su postulación.` })
    if (error) throw error
    return Response.json({ ok: true })
  } catch { return Response.json({ error: 'No pudimos enviar tu postulación. Inténtalo de nuevo.' }, { status: 502 }) }
}
