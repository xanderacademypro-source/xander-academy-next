"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, CheckCircle2 } from "lucide-react";
import confetti from "canvas-confetti";
import {
  applicationQuestions,
  callingCodes,
  type ApplicationQuestion,
} from "@/lib/application-questions";

type Answers = Record<string, string>;
type FormStatus = "idle" | "saving" | "success" | "error";
type FormContextValue = {
  index: number;
  answers: Answers;
  setAnswer: (key: string, value: string) => void;
  phoneNumber: string;
  phoneConfirmation: string;
  callingCode: string;
  setPhoneNumber: (value: string) => void;
  setPhoneConfirmation: (value: string) => void;
  setCallingCode: (value: string) => void;
  next: (patch?: Partial<Answers>) => Promise<void>;
  back: () => void;
  status: FormStatus;
  message: string;
};

const FormContext = createContext<FormContextValue | null>(null);

function useApplicationForm() {
  const context = useContext(FormContext);
  if (!context)
    throw new Error("Application form components must be used inside ApplicationForm.Root");
  return context;
}

function Root({ children }: { children: ReactNode }) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [phoneNumber, setPhoneNumber] = useState("");
  const [phoneConfirmation, setPhoneConfirmation] = useState("");
  const [callingCode, setCallingCode] = useState("+57");
  const [draftId, setDraftId] = useState<string>();
  const [status, setStatus] = useState<FormStatus>("idle");
  const [message, setMessage] = useState("");
  const saving = useRef(false);
  const setAnswer = (key: string, value: string) =>
    setAnswers((current) => ({ ...current, [key]: value }));

  const next = async (patch: Partial<Answers> = {}) => {
    if (saving.current || status === "success") return;

    const updatedAnswers: Answers = { ...answers };
    for (const [key, value] of Object.entries(patch)) {
      if (typeof value === "string") updatedAnswers[key] = value;
    }
    if (Object.keys(patch).length > 0) setAnswers(updatedAnswers);

    const isLastStep = index === applicationQuestions.length - 1;
    if (!updatedAnswers.whatsapp) {
      setIndex((current) => Math.min(current + 1, applicationQuestions.length - 1));
      return;
    }

    saving.current = true;
    setStatus("saving");
    setMessage("");

    try {
      const response = await fetch("/api/postulacion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: isLastStep ? "complete" : "draft",
          answers: updatedAnswers,
          whatsappConfirmation: phoneConfirmation,
          ...(draftId ? { draftId } : {}),
        }),
      });
      const result = (await response.json()) as { error?: string; draftId?: string };
      if (!response.ok) throw new Error(result.error || "No se pudo guardar tu postulación.");
      if (result.draftId) setDraftId(result.draftId);

      if (isLastStep) {
        setStatus("success");
      } else {
        setStatus("idle");
        setIndex((current) => Math.min(current + 1, applicationQuestions.length - 1));
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Ocurrió un error. Inténtalo de nuevo.");
      setStatus("error");
    } finally {
      saving.current = false;
    }
  };

  const back = () => {
    if (saving.current) return;
    setMessage("");
    setStatus("idle");
    setIndex((current) => Math.max(current - 1, 0));
  };

  return (
    <FormContext.Provider
      value={{
        index,
        answers,
        setAnswer,
        phoneNumber,
        phoneConfirmation,
        callingCode,
        setPhoneNumber,
        setPhoneConfirmation,
        setCallingCode,
        next,
        back,
        status,
        message,
      }}
    >
      <form
        className="wizard-form"
        onSubmit={(event: FormEvent<HTMLFormElement>) => event.preventDefault()}
      >
        {children}
      </form>
    </FormContext.Provider>
  );
}

function Progress() {
  const { index, back, status } = useApplicationForm();
  if (status === "success") return null;

  return (
    <div className="wizard-progress">
      <button
        type="button"
        className="wizard-back"
        onClick={back}
        disabled={index === 0 || status === "saving"}
        aria-label="Volver a la pregunta anterior"
      >
        <ArrowLeft size={20} />
      </button>
      <div className="wizard-progress-content">
        <div className="wizard-progress-label">
          <span>Tu postulación</span>
          <span>
            {index + 1} / {applicationQuestions.length}
          </span>
        </div>
        <div
          className="wizard-progress-track"
          role="progressbar"
          aria-label="Progreso de la postulación"
          aria-valuemin={1}
          aria-valuemax={applicationQuestions.length}
          aria-valuenow={index + 1}
        >
          <span style={{ width: `${((index + 1) / applicationQuestions.length) * 100}%` }} />
        </div>
      </div>
    </div>
  );
}

function Stage({ children }: { children: ReactNode }) {
  const { index, status } = useApplicationForm();
  if (status === "success") return <Success />;
  return (
    <div className="wizard-stage" key={index}>
      <div className="wizard-question">{children}</div>
    </div>
  );
}

function Heading({ question }: { question: ApplicationQuestion }) {
  return (
    <>
      {question.prompt && <h1 className="wizard-prompt font-serif">{question.prompt}</h1>}
      {question.body && <p className="wizard-body">{question.body}</p>}
    </>
  );
}

function Details({ question }: { question: ApplicationQuestion }) {
  return (
    <>
      {question.benefits && (
        <ul className="wizard-benefits">
          {question.benefits.map((benefit) => (
            <li key={benefit}>
              <Check size={16} aria-hidden="true" />
              <span>{benefit}</span>
            </li>
          ))}
        </ul>
      )}
      {question.steps && (
        <ol className="wizard-steps">
          {question.steps.map((step, index) => (
            <li key={step}>
              <span>{index + 1}</span>
              <div>
                {step.split("\n").map((line, lineIndex) => (
                  <span
                    className={lineIndex === 0 ? "wizard-step-title" : "wizard-step-detail"}
                    key={line}
                  >
                    {line}
                  </span>
                ))}
              </div>
            </li>
          ))}
        </ol>
      )}
      {question.tagline && <p className="wizard-tagline">{question.tagline}</p>}
      {question.guarantee && (
        <div className="wizard-guarantee">
          <strong>Mi Compromiso</strong>
          <p>
            {question.guarantee.split("\n").map((line, index) => (
              <span
                className={index === 0 ? "wizard-guarantee-title" : "wizard-guarantee-detail"}
                key={line}
              >
                {line}
              </span>
            ))}
          </p>
        </div>
      )}
      {question.price && (
        <div className="wizard-price">
          <span>Inversión</span>
          <strong>
            $799 <small>USD</small>
          </strong>
          <p>Mentoría 1 a 1 · 3 meses de acompañamiento</p>
        </div>
      )}
      {question.question && <h2 className="wizard-subquestion">{question.question}</h2>}
    </>
  );
}

function TextField({ question }: { question: ApplicationQuestion }) {
  const { answers, setAnswer } = useApplicationForm();
  return (
    <div className="wizard-field">
      <label className="sr-only" htmlFor={question.key}>
        {question.prompt}
      </label>
      <input
        id={question.key}
        type="text"
        value={answers[question.key] || ""}
        onChange={(event) => setAnswer(question.key, event.target.value)}
        placeholder={question.placeholder}
        autoComplete={question.key === "nombre" ? "name" : "country-name"}
        maxLength={100}
      />
    </div>
  );
}

function PhoneField() {
  const {
    phoneNumber,
    phoneConfirmation,
    callingCode,
    setPhoneNumber,
    setPhoneConfirmation,
    setCallingCode,
  } = useApplicationForm();
  const mismatch = Boolean(phoneConfirmation) && phoneNumber !== phoneConfirmation;

  return (
    <div className="wizard-phone-fields">
      <label htmlFor="callingCode">País</label>
      <select
        id="callingCode"
        value={callingCode}
        onChange={(event) => setCallingCode(event.target.value)}
      >
        {callingCodes.map(([country, code]) => (
          <option key={`${country}-${code}`} value={code}>
            {country} ({code})
          </option>
        ))}
      </select>
      <label htmlFor="whatsapp">Número de WhatsApp</label>
      <input
        id="whatsapp"
        type="tel"
        inputMode="numeric"
        autoComplete="tel-national"
        placeholder="Número de WhatsApp"
        value={phoneNumber}
        onChange={(event) => setPhoneNumber(event.target.value.replace(/\D/g, "").slice(0, 15))}
      />
      <label htmlFor="whatsappConfirmation">Confirma tu número de WhatsApp</label>
      <input
        id="whatsappConfirmation"
        type="tel"
        inputMode="numeric"
        autoComplete="off"
        placeholder="Escribe tu número nuevamente"
        value={phoneConfirmation}
        onChange={(event) =>
          setPhoneConfirmation(event.target.value.replace(/\D/g, "").slice(0, 15))
        }
        aria-invalid={mismatch}
        aria-describedby="phone-hint"
      />
      <p id="phone-hint" className={mismatch ? "wizard-error" : "wizard-hint"}>
        {mismatch
          ? "Los números no coinciden. Revísalos antes de continuar."
          : "Escribe el número dos veces para confirmar que sea correcto."}
      </p>
    </div>
  );
}

function Choices({ question }: { question: ApplicationQuestion }) {
  const { answers, next, status } = useApplicationForm();
  return (
    <div className="wizard-options">
      {question.options?.map((option) => (
        <button
          className={answers[question.key] === option ? "wizard-option selected" : "wizard-option"}
          key={option}
          type="button"
          disabled={status === "saving"}
          onClick={() => {
            void next({ [question.key]: option });
          }}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

function Action({ question }: { question: ApplicationQuestion }) {
  const { index, answers, phoneNumber, phoneConfirmation, callingCode, next, status, message } =
    useApplicationForm();
  const value = (answers[question.key] || "").trim();
  const phoneDigits = phoneNumber.replace(/\D/g, "");
  const confirmationDigits = phoneConfirmation.replace(/\D/g, "");
  const validPhone =
    /^\d{7,15}$/.test(phoneDigits) &&
    phoneDigits === confirmationDigits &&
    callingCodes.some(([, code]) => code === callingCode);

  if (question.type === "choice") {
    return status === "error" ? (
      <>
        <p className="wizard-error" role="alert">
          {message}
        </p>
        {index === applicationQuestions.length - 1 && (
          <button
            className="wizard-action"
            type="button"
            onClick={() => {
              void next();
            }}
          >
            Reintentar guardado <ArrowRight size={17} />
          </button>
        )}
      </>
    ) : null;
  }

  const valid =
    question.type === "info" || (question.type === "phone" ? validPhone : value.length >= 2);
  const patch =
    question.type === "info"
      ? { [question.key]: "Sí" }
      : question.type === "phone"
        ? { whatsapp: `${callingCode} ${phoneDigits}` }
        : { [question.key]: value };

  return (
    <>
      <button
        className="wizard-action"
        type="button"
        disabled={!valid || status === "saving"}
        onClick={() => {
          void next(patch);
        }}
      >
        {status === "saving" ? "Guardando..." : "Continuar"}
        <ArrowRight size={17} />
      </button>
      {status === "error" && (
        <p className="wizard-error" role="alert">
          {message}
        </p>
      )}
    </>
  );
}

function Success() {
  const animationStarted = useRef(false);

  useEffect(() => {
    if (animationStarted.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    animationStarted.current = true;
    const colors = ["#c79e2d", "#f3d98b", "#cba632", "#ffffff"];
    const timers = [
      window.setTimeout(() => {
        void confetti({
          particleCount: 55,
          angle: 60,
          spread: 65,
          origin: { x: 0, y: 0.65 },
          colors,
        });
      }, 180),
      window.setTimeout(() => {
        void confetti({
          particleCount: 55,
          angle: 120,
          spread: 65,
          origin: { x: 1, y: 0.65 },
          colors,
        });
      }, 320),
    ];

    return () => timers.forEach(window.clearTimeout);
  }, []);

  return (
    <div className="wizard-success" role="status">
      <CheckCircle2 size={52} />
      <h1 className="font-serif">Postulación recibida</h1>
      <p>
        Tu postulación quedó registrada. Revisaré tu perfil personalmente y, si cumples con los
        requisitos, te contactaré.
      </p>
      <a
        className="wizard-action"
        href="https://wa.link/bl3pfq"
        target="_blank"
        rel="noopener noreferrer"
      >
        Escríbeme por WhatsApp <ArrowRight size={17} />
      </a>
      <Link className="wizard-home" href="/">
        Volver al inicio
      </Link>
    </div>
  );
}

function CurrentStep() {
  const { index } = useApplicationForm();
  const question = applicationQuestions[index];
  return (
    <Stage>
      <Heading question={question} />
      <Details question={question} />
      {question.type === "text" && <TextField question={question} />}
      {question.type === "phone" && <PhoneField />}
      {question.type === "choice" && <Choices question={question} />}
      <Action question={question} />
    </Stage>
  );
}

export const ApplicationForm = Object.assign(Root, {
  Root,
  Progress,
  Stage,
  Heading,
  Details,
  TextField,
  PhoneField,
  Choices,
  Action,
  CurrentStep,
});

export function ApplicationExperience() {
  return (
    <ApplicationForm.Root>
      <ApplicationForm.Progress />
      <ApplicationForm.CurrentStep />
    </ApplicationForm.Root>
  );
}
