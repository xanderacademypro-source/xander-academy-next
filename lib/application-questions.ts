export type ApplicationQuestion = {
  key: string
  prompt?: string
  type: 'text' | 'email' | 'phone' | 'choice' | 'info' | 'consent'
  placeholder?: string
  body?: string
  options?: readonly string[]
  benefits?: readonly string[]
  steps?: readonly string[]
  tagline?: string
  guarantee?: string
  price?: boolean
  question?: string
}

export const applicationQuestions: readonly ApplicationQuestion[] = [
  { key: 'name', type: 'text', prompt: '¿Cuál es tu nombre?', placeholder: 'Tu nombre completo' },
  { key: 'country', type: 'text', prompt: '¿En qué país vives actualmente?', placeholder: 'Tu país' },
  { key: 'age', type: 'choice', prompt: '¿Cuál es tu edad?', options: ['18 - 24 años', '25 - 34 años', '35 - 44 años', '45 años o más'] },
  { key: 'whatsapp', type: 'phone', prompt: '¿Cuál es tu WhatsApp?', body: 'Lo usaremos solo para contactarte sobre tu postulación.' },
  { key: 'email', type: 'email', prompt: '¿Cuál es tu correo electrónico?', placeholder: 'tu@correo.com' },
  { key: 'situation', type: 'choice', prompt: '¿Cuál es tu situación actual?', options: ['Soy empleado y busco una fuente de ingresos adicional', 'Soy independiente o emprendedor', 'Estoy desempleado y busco una nueva fuente de ingresos', 'Ya me dedico al trading pero no obtengo resultados consistentes'] },
  { key: 'income', type: 'choice', prompt: '¿Cuánto ganas al mes con tu trabajo?', options: ['Menos de $500 USD', 'Entre $500 y $1.500 USD', 'Entre $1.500 y $3.000 USD', 'Más de $3.000 USD'] },
  { key: 'knowledge', type: 'choice', prompt: '¿Cuánto sabes sobre trading actualmente?', options: ['No sé nada, soy completamente nuevo', 'Conozco lo básico pero nunca he operado en real', 'He operado pero sin resultados consistentes', 'Ya tengo experiencia pero no logro fondearme'] },
  { key: 'education', type: 'choice', prompt: '¿Has invertido antes en algún curso, mentoría o formación de trading?', options: ['No, nunca he pagado por formación en trading', 'Sí, he invertido pero no obtuve los resultados esperados', 'Sí, y me ayudó pero necesito llevar mi nivel al siguiente paso', 'He intentado aprender solo sin pagar nada'] },
  { key: 'capital', type: 'choice', prompt: '¿Con qué operas actualmente?', options: ['Capital propio', 'Cuentas de fondeo', 'Ambas', 'Ninguna por el momento'] },
  { key: 'obstacle', type: 'choice', prompt: '¿Por qué no logras retirar de forma consistente?', options: ['No tengo una estrategia rentable', 'Me falta disciplina y gestión emocional', 'Me hace falta un mentor que me brinde un paso a paso', 'Ya opero pero no logro retiros consistentes'] },
  { key: 'benefits', type: 'info', prompt: 'Algunas de las cosas que obtendrás en mi mentoría 1 a 1:', benefits: ['Operamos en vivo de lunes a viernes', 'Llamadas 1 a 1 conmigo en donde te enseño mi estrategia', 'Llamadas 1 a 1 para realizar backtesting de la estrategia', 'Grabación de todas las llamadas', 'Acceso por 6 meses a mi academia', 'Muchas cosas más'] },
  { key: 'method', type: 'choice', prompt: '¿Cómo funciona la mentoría?', steps: ['Te enseño mi estrategia paso a paso, aunque estés desde cero.', 'Te ayudo a fondear tu primera cuenta, o a escalar tus retiros mensuales si ya estás fondeado.', 'Si solo operas capital propio, escalamos tus resultados con una estrategia respaldada por más de 6 años en los mercados.'], tagline: 'Trading sencillo, sin complicaciones', guarantee: 'Si no lo logramos en los próximos 6 meses, trabajo gratis contigo hasta lograrlo.', options: ['Estoy de acuerdo', 'Me encanta la metodología'] },
  { key: 'decision', type: 'choice', body: 'Recuerda que mi mentoría tiene una garantía clara: si no lo logramos en los 6 meses que dura la mentoría, trabajo gratis contigo hasta lograrlo.', options: ['Estoy de acuerdo con la garantía', 'Estoy listo y me gustaría agendar una llamada contigo'] },
  { key: 'commitment', type: 'choice', body: 'Esta mentoría es algo realmente serio y trabajo únicamente con personas listas para comprometerse de verdad con un acompañamiento 1 a 1.', price: true, question: '¿Qué tan comprometido estás de verdad?', options: ['Estoy 100% comprometido y podría realizar la inversión ahora mismo', 'Podría hacerlo pero necesito facilidades de pago', 'Honestamente no tengo los recursos en este momento'] },
  { key: 'consent', type: 'consent', prompt: 'Un último paso', body: 'Antes de enviar tu postulación, confirma que podemos contactarte.' },
]

export const callingCodes = [
  ['Colombia', '+57'], ['México', '+52'], ['Argentina', '+54'], ['Perú', '+51'], ['Chile', '+56'], ['Ecuador', '+593'], ['Venezuela', '+58'], ['Bolivia', '+591'], ['Paraguay', '+595'], ['Uruguay', '+598'], ['Guatemala', '+502'], ['Honduras', '+504'], ['El Salvador', '+503'], ['Nicaragua', '+505'], ['Costa Rica', '+506'], ['Panamá', '+507'], ['República Dominicana', '+1'], ['Cuba', '+53'], ['Puerto Rico', '+1'], ['España', '+34'], ['Estados Unidos', '+1'], ['Canadá', '+1'], ['Brasil', '+55'], ['Portugal', '+351'], ['Italia', '+39'], ['Francia', '+33'], ['Alemania', '+49'], ['Reino Unido', '+44'],
] as const
