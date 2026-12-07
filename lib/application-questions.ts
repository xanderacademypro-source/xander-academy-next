export type ApplicationQuestion = {
  key: string;
  prompt?: string;
  type: "text" | "phone" | "choice" | "info";
  placeholder?: string;
  body?: string;
  options?: readonly string[];
  benefits?: readonly string[];
  steps?: readonly string[];
  tagline?: string;
  guarantee?: string;
  price?: boolean;
  question?: string;
};

export const applicationQuestions: readonly ApplicationQuestion[] = [
  { key: "nombre", type: "text", prompt: "¿Cuál es tu nombre?", placeholder: "Tu nombre" },
  { key: "pais", type: "text", prompt: "¿En qué país vives actualmente?", placeholder: "Tu país" },
  {
    key: "edad",
    type: "choice",
    prompt: "¿Cuál es tu edad?",
    options: ["18 - 24 años", "25 - 34 años", "35 - 44 años", "45 años o más"],
  },
  {
    key: "whatsapp",
    type: "phone",
    prompt: "¿Cuál es tu WhatsApp?",
    body: "Lo usaré solo para contactarte sobre tu postulación.",
  },
  {
    key: "situacion",
    type: "choice",
    prompt: "¿Cuál es tu situación actual?",
    options: [
      "Soy empleado y busco una fuente de ingresos adicional",
      "Soy independiente o emprendedor",
      "Estoy desempleado y busco una nueva fuente de ingresos",
      "Ya me dedico al trading pero no obtengo resultados consistentes",
    ],
  },
  {
    key: "ingresos",
    type: "choice",
    prompt: "¿Cuánto ganas al mes con tu trabajo?",
    options: [
      "Menos de $500 USD",
      "Entre $500 y $1.500 USD",
      "Entre $1.500 y $3.000 USD",
      "Más de $3.000 USD",
    ],
  },
  {
    key: "conocimiento",
    type: "choice",
    prompt: "¿Cuánto sabes sobre trading actualmente?",
    options: [
      "No sé nada, soy completamente nuevo",
      "Conozco lo básico pero nunca he operado en real",
      "He operado pero sin resultados consistentes",
      "Ya tengo experiencia pero no logro fondearme",
    ],
  },
  {
    key: "formacion",
    type: "choice",
    prompt: "¿Has invertido antes en algún curso, mentoría o formación de trading?",
    options: [
      "No, nunca he pagado por formación en trading",
      "Sí, he invertido pero no obtuve los resultados esperados",
      "Sí, y me ayudó pero necesito llevar mi nivel al siguiente paso",
      "He intentado aprender solo sin pagar nada",
    ],
  },
  {
    key: "capital",
    type: "choice",
    prompt: "¿Con qué operas actualmente?",
    options: ["Capital propio", "Cuentas de fondeo", "Ambas", "Ninguna por el momento"],
  },
  {
    key: "impedimento",
    type: "choice",
    prompt: "¿Por qué no logras retirar de forma consistente?",
    options: [
      "No tengo una estrategia rentable",
      "Me falta disciplina y gestión emocional",
      "Me hace falta un mentor que me brinde un paso a paso",
      "Ya opero pero no logro retiros consistentes",
    ],
  },
  {
    key: "beneficios",
    type: "info",
    prompt: "Te voy a contar algunas de las cosas que obtendrás al ingresar a mi mentoría 1 a 1:",
    benefits: [
      "Operativa en vivo",
      "Llamadas 1 a 1 conmigo en donde te enseño mi estrategia",
      "Llamadas 1 a 1 conmigo para realizar backtesting de la estrategia",
      "Acceso por 3 meses a mi academia",
      "Muchas cosas más…",
    ],
  },
  {
    key: "comoFunciona",
    type: "choice",
    prompt: "¿Qué vas a conseguir dentro de la mentoría?",
    steps: [
      "Dominarás una metodología paso a paso. \n Aprenderás a interpretar el mercado, identificar zonas, reconocer el control y esperar confirmaciones antes de ejecutar.",
      "Aprenderás a adaptarte a diferentes mercados. \n Aplicarás una misma metodología en divisas, oro e índices, sin depender de un único activo.",
      "Tendrás acompañamiento personalizado. \n Sesiones 1 a 1 conmigo. ✅ Todo en vivo, nada de grabaciones, revisiones de operaciones y seguimiento de tu evolución durante el proceso."
    ],
    tagline: "Trading sencillo, sin complicaciones",
    guarantee: "No quiero que dependas de mis entradas. \n Quiero que desarrolles el criterio necesario para entender por qué operar, cuándo hacerlo y cuándo permanecer fuera del mercado.",
    options: ["Estoy de acuerdo", "Me encanta la metodología"],
  },
  {
    key: "decision",
    type: "choice",
    body: "Recuerda que mi mentoría tiene una garantía clara: Si al finalizar los 3 meses has cumplido con el programa, asistido a las sesiones y realizado las actividades establecidas, pero todavía necesitas reforzar los objetivos de aprendizaje, extenderé tu acompañamiento durante 30 días adicionales sin costo",
    options: [
      "Estoy de acuerdo con la garantía",
      "Estoy listo y me gustaría agendar una llamada contigo",
    ],
  },
  {
    key: "compromiso",
    type: "choice",
    body: "Esta mentoría es algo realmente serio y trabajo únicamente con personas listas para comprometerse de verdad con un acompañamiento 1 a 1.",
    price: true,
    question: "¿Qué tan comprometido estás de verdad?",
    options: [
      "Estoy 100% comprometido y podría realizar la inversión ahora mismo",
      "Podría hacerlo pero necesito facilidades de pago",
      "Honestamente no tengo los recursos en este momento",
    ],
  },
];

export const callingCodes = [
  ["Colombia", "+57"],
  ["México", "+52"],
  ["Argentina", "+54"],
  ["Perú", "+51"],
  ["Chile", "+56"],
  ["Ecuador", "+593"],
  ["Venezuela", "+58"],
  ["Bolivia", "+591"],
  ["Paraguay", "+595"],
  ["Uruguay", "+598"],
  ["Guatemala", "+502"],
  ["Honduras", "+504"],
  ["El Salvador", "+503"],
  ["Nicaragua", "+505"],
  ["Costa Rica", "+506"],
  ["Panamá", "+507"],
  ["República Dominicana", "+1"],
  ["Cuba", "+53"],
  ["Puerto Rico", "+1"],
  ["España", "+34"],
  ["Estados Unidos", "+1"],
  ["Canadá", "+1"],
  ["Brasil", "+55"],
  ["Portugal", "+351"],
  ["Italia", "+39"],
  ["Francia", "+33"],
  ["Alemania", "+49"],
  ["Reino Unido", "+44"],
] as const;
