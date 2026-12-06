import { randomUUID } from "node:crypto";
import { applicationQuestions, callingCodes } from "@/lib/application-questions";
import { FieldValue, getAdminFirestore } from "@/lib/firebase-admin";

/*
Resend remains disabled; keep its former implementation here for later reactivation.
import { Resend } from 'resend'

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
*/

export const runtime = "nodejs";

type Action = "draft" | "complete";
type Answers = Record<string, string>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isValidWhatsApp(value: string) {
  const match = /^(\+\d{1,3}) (\d{7,15})$/.exec(value);
  return Boolean(match && callingCodes.some(([, code]) => code === match[1]));
}

function validateAnswers(value: unknown, action: Action): { answers?: Answers; error?: string } {
  if (!isRecord(value)) return { error: "Las respuestas del formulario no son válidas." };

  const answers: Answers = {};
  for (const [key, answer] of Object.entries(value)) {
    const question = applicationQuestions.find((item) => item.key === key);
    if (!question || typeof answer !== "string")
      return { error: "Las respuestas del formulario no son válidas." };

    if (question.type === "text") {
      const trimmed = answer.trim();
      if (trimmed.length < 2 || trimmed.length > 100 || /[\r\n]/.test(trimmed)) {
        return { error: "Revisa tu nombre y país antes de continuar." };
      }
      answers[key] = trimmed;
      continue;
    }

    if (question.type === "phone" && !isValidWhatsApp(answer)) {
      return { error: "Revisa el código de país y el número de WhatsApp." };
    }

    if (question.type === "choice" && !question.options?.includes(answer)) {
      return { error: "Selecciona una de las opciones disponibles." };
    }

    if (question.type === "info" && answer !== "Sí") {
      return { error: "Las respuestas del formulario no son válidas." };
    }

    answers[key] = answer;
  }

  const requiredKeys =
    action === "complete"
      ? applicationQuestions.map((question) => question.key)
      : ["nombre", "pais", "edad", "whatsapp"];

  if (!requiredKeys.every((key) => typeof answers[key] === "string")) {
    return { error: "Completa las respuestas requeridas antes de guardar." };
  }

  return { answers };
}

export async function POST(request: Request) {
  if (Number(request.headers.get("content-length") || 0) > 8192) {
    return Response.json({ error: "La solicitud es demasiado grande." }, { status: 413 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Solicitud inválida." }, { status: 400 });
  }

  if (!isRecord(body) || (body.action !== "draft" && body.action !== "complete")) {
    return Response.json({ error: "Solicitud inválida." }, { status: 400 });
  }

  const action = body.action as Action;
  const validation = validateAnswers(body.answers, action);
  if (!validation.answers) {
    return Response.json({ error: validation.error }, { status: 400 });
  }

  const savedPhoneDigits = validation.answers.whatsapp?.split(" ")[1];
  const confirmationDigits =
    typeof body.whatsappConfirmation === "string"
      ? body.whatsappConfirmation.replace(/\D/g, "")
      : "";
  if (
    !savedPhoneDigits ||
    !/^\d{7,15}$/.test(confirmationDigits) ||
    savedPhoneDigits !== confirmationDigits
  ) {
    return Response.json(
      { error: "Confirma que ambos números de WhatsApp coincidan." },
      { status: 400 },
    );
  }

  if (body.draftId !== undefined && typeof body.draftId !== "string") {
    return Response.json({ error: "Identificador de postulación inválido." }, { status: 400 });
  }
  const draftId = typeof body.draftId === "string" ? body.draftId : undefined;
  if (
    draftId &&
    !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(draftId)
  ) {
    return Response.json({ error: "Identificador de postulación inválido." }, { status: 400 });
  }
  if (action === "complete" && !draftId) {
    return Response.json(
      { error: "No encontramos el borrador de tu postulación." },
      { status: 400 },
    );
  }

  try {
    const db = getAdminFirestore();
    const collection = db.collection("postulaciones");
    const timestamp = new Date().toISOString();
    const data = {
      ...validation.answers,
      estado: action === "complete" ? "completa" : "incompleta",
      fecha: timestamp,
      actualizado: FieldValue.serverTimestamp(),
    };

    if (!draftId) {
      const newDraftId = randomUUID();
      await collection.doc(newDraftId).create({
        ...data,
        creadoEn: FieldValue.serverTimestamp(),
      });
      return Response.json({ ok: true, draftId: newDraftId }, { status: 201 });
    }

    const draft = collection.doc(draftId);
    const snapshot = await draft.get();
    if (!snapshot.exists) {
      return Response.json(
        { error: "No encontramos el borrador de tu postulación." },
        { status: 404 },
      );
    }
    if (snapshot.data()?.estado !== "incompleta") {
      return Response.json({ error: "Esta postulación ya fue enviada." }, { status: 409 });
    }

    await draft.update(data);
    return Response.json({ ok: true, draftId });
  } catch (error) {
    console.error("No se pudo guardar la postulación en Firestore:", error);
    return Response.json(
      { error: "No se pudo guardar tu postulación. Inténtalo de nuevo." },
      { status: 503 },
    );
  }
}
