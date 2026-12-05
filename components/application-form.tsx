'use client'

import { createContext, useContext, useRef, useState, type FormEvent, type ReactNode } from 'react'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, Check, CheckCircle2, LockKeyhole } from 'lucide-react'
import { applicationQuestions, callingCodes, type ApplicationQuestion } from '@/lib/application-questions'

type Answers = Record<string, string>
type FormContextValue = {
  index: number
  answers: Answers
  setAnswer: (key: string, value: string) => void
  next: () => void
  back: () => void
  status: 'idle' | 'sending' | 'success' | 'error'
  message: string
}

const FormContext = createContext<FormContextValue | null>(null)
function useApplicationForm() {
  const context = useContext(FormContext)
  if (!context) throw new Error('Application form components must be used inside ApplicationForm.Root')
  return context
}

function Root({ children }: { children: ReactNode }) {
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Answers>({ callingCode: '+57' })
  const [status, setStatus] = useState<FormContextValue['status']>('idle')
  const [message, setMessage] = useState('')
  const submitting = useRef(false)
  const setAnswer = (key: string, value: string) => setAnswers(current => ({ ...current, [key]: value }))
  const next = () => setIndex(current => Math.min(current + 1, applicationQuestions.length - 1))
  const back = () => { setMessage(''); setIndex(current => Math.max(current - 1, 0)) }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (index !== applicationQuestions.length - 1 || answers.consent !== 'yes' || submitting.current) return
    submitting.current = true
    setStatus('sending')
    setMessage('')
    try {
      const response = await fetch('/api/postulacion', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...answers, consent: answers.consent === 'yes' }) })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'No se pudo enviar tu postulación.')
      setStatus('success')
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Ocurrió un error. Inténtalo de nuevo.')
      setStatus('error')
    } finally { submitting.current = false }
  }
  return <FormContext.Provider value={{ index, answers, setAnswer, next, back, status, message }}><form className="wizard-form" onSubmit={submit}>{children}</form></FormContext.Provider>
}

function Progress() {
  const { index, back, status } = useApplicationForm()
  if (status === 'success') return null
  return <div className="wizard-progress"><button type="button" className="wizard-back" onClick={back} disabled={index === 0} aria-label="Volver a la pregunta anterior"><ArrowLeft size={20} /></button><div className="wizard-progress-content"><div className="wizard-progress-label"><span>Tu postulación</span><span>{index + 1} / {applicationQuestions.length}</span></div><div className="wizard-progress-track" role="progressbar" aria-label="Progreso de la postulación" aria-valuemin={1} aria-valuemax={applicationQuestions.length} aria-valuenow={index + 1}><span style={{ width: `${(index + 1) / applicationQuestions.length * 100}%` }} /></div></div></div>
}

function Stage({ children }: { children: ReactNode }) {
  const { index, status } = useApplicationForm()
  if (status === 'success') return <Success />
  return <div className="wizard-stage" key={index}><div className="wizard-question">{children}</div></div>
}

function Heading({ question }: { question: ApplicationQuestion }) {
  return <>{question.prompt && <h1 className="wizard-prompt font-serif">{question.prompt}</h1>}{question.body && <p className="wizard-body">{question.body}</p>}</>
}

function Details({ question }: { question: ApplicationQuestion }) {
  return <>{question.benefits && <ul className="wizard-benefits">{question.benefits.map(benefit => <li key={benefit}><Check size={16} aria-hidden="true" /><span>{benefit}</span></li>)}</ul>}{question.steps && <ol className="wizard-steps">{question.steps.map((step, index) => <li key={step}><span>{index + 1}</span>{step}</li>)}</ol>}{question.tagline && <p className="wizard-tagline">{question.tagline}</p>}{question.guarantee && <div className="wizard-guarantee"><strong>Mi garantía</strong><p>{question.guarantee}</p></div>}{question.price && <div className="wizard-price"><span>Inversión</span><strong>$999 <small>USD</small></strong><p>Mentoría 1 a 1 · 6 meses de acompañamiento</p></div>}{question.question && <h2 className="wizard-subquestion">{question.question}</h2>}</>
}

function TextField({ question }: { question: ApplicationQuestion }) {
  const { answers, setAnswer } = useApplicationForm()
  return <div className="wizard-field"><label className="sr-only" htmlFor={question.key}>{question.prompt}</label><input id={question.key} type={question.type === 'email' ? 'email' : 'text'} value={answers[question.key] || ''} onChange={event => setAnswer(question.key, event.target.value)} placeholder={question.placeholder} autoComplete={question.key === 'name' ? 'name' : question.key === 'email' ? 'email' : 'country-name'} maxLength={question.type === 'email' ? 254 : 100} /></div>
}

function PhoneField() {
  const { answers, setAnswer } = useApplicationForm()
  const mismatch = Boolean(answers.whatsappConfirmation) && answers.whatsapp !== answers.whatsappConfirmation
  const preventTransfer = (event: React.ClipboardEvent<HTMLInputElement> | React.DragEvent<HTMLInputElement>) => event.preventDefault()
  return <div className="wizard-phone-fields"><label htmlFor="callingCode">Código de país</label><select id="callingCode" value={answers.callingCode} onChange={event => setAnswer('callingCode', event.target.value)}>{callingCodes.map(([country, code]) => <option key={country} value={code}>{country} ({code})</option>)}</select><label htmlFor="whatsapp">Número de WhatsApp</label><input id="whatsapp" type="tel" inputMode="numeric" autoComplete="off" placeholder="Escribe tu número" value={answers.whatsapp || ''} onChange={event => setAnswer('whatsapp', event.target.value.replace(/\D/g, '').slice(0, 15))} onPaste={preventTransfer} onCopy={preventTransfer} onCut={preventTransfer} onDrop={preventTransfer} /><label htmlFor="whatsappConfirmation">Confirma tu número de WhatsApp</label><input id="whatsappConfirmation" type="tel" inputMode="numeric" autoComplete="off" placeholder="Escribe tu número nuevamente" value={answers.whatsappConfirmation || ''} onChange={event => setAnswer('whatsappConfirmation', event.target.value.replace(/\D/g, '').slice(0, 15))} onPaste={preventTransfer} onCopy={preventTransfer} onCut={preventTransfer} onDrop={preventTransfer} aria-invalid={mismatch} aria-describedby="phone-hint" /><p id="phone-hint" className={mismatch ? 'wizard-error' : 'wizard-hint'}>{mismatch ? 'Los números no coinciden. Revísalos antes de continuar.' : 'Escribe el número dos veces, sin copiar ni pegar.'}</p></div>
}

function Choices({ question }: { question: ApplicationQuestion }) {
  const { answers, setAnswer, next } = useApplicationForm()
  return <div className="wizard-options">{question.options?.map(option => <button className={answers[question.key] === option ? 'wizard-option selected' : 'wizard-option'} key={option} type="button" onClick={() => { setAnswer(question.key, option); next() }}>{option}</button>)}</div>
}

function Consent() {
  const { answers, setAnswer } = useApplicationForm()
  return <><label className="wizard-consent"><input type="checkbox" checked={answers.consent === 'yes'} onChange={event => setAnswer('consent', event.target.checked ? 'yes' : '')} /><span>Acepto que Xander Academy Pro me contacte por WhatsApp o correo, me envíe comunicaciones de marketing y trate mis datos para gestionar mi postulación.</span></label><div className="honeypot" aria-hidden="true"><label htmlFor="website">Sitio web</label><input id="website" tabIndex={-1} autoComplete="off" value={answers.website || ''} onChange={event => setAnswer('website', event.target.value)} /></div><p className="wizard-privacy"><LockKeyhole size={14} /> Tu información será tratada de forma confidencial.</p></>
}

function Action({ question }: { question: ApplicationQuestion }) {
  const { answers, next, status, message } = useApplicationForm()
  if (question.type === 'choice') return null
  const value = (answers[question.key] || '').trim()
  const valid = question.type === 'info' || (question.type === 'consent' ? value === 'yes' : question.type === 'phone' ? /^\d{7,15}$/.test(value) && value === answers.whatsappConfirmation : question.type === 'email' ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) : value.length >= 2)
  return <><button className="wizard-action" type={question.type === 'consent' ? 'submit' : 'button'} disabled={!valid || status === 'sending'} onClick={question.type === 'consent' ? undefined : next}>{status === 'sending' ? 'Enviando...' : question.type === 'consent' ? 'Enviar mi postulación' : 'Continuar'} <ArrowRight size={17} /></button>{status === 'error' && <p className="wizard-error" role="alert">{message}</p>}</>
}

function Success() {
  return <div className="wizard-success" role="status"><CheckCircle2 size={52} /><h1 className="font-serif">Postulación recibida</h1><p>Gracias por dar este paso. Nuestro equipo se pondrá en contacto contigo para conocer tus objetivos.</p><a className="wizard-action" href="https://wa.link/bl3pfq" target="_blank" rel="noopener noreferrer">Escríbenos por WhatsApp <ArrowRight size={17} /></a><Link className="wizard-home" href="/">Volver al inicio</Link></div>
}

function CurrentStep() {
  const { index } = useApplicationForm()
  const question = applicationQuestions[index]
  return <Stage><Heading question={question} /><Details question={question} />{(question.type === 'text' || question.type === 'email') && <TextField question={question} />}{question.type === 'phone' && <PhoneField />}{question.type === 'choice' && <Choices question={question} />}{question.type === 'consent' && <Consent />}<Action question={question} /></Stage>
}

export const ApplicationForm = Object.assign(Root, { Root, Progress, Stage, Heading, Details, TextField, PhoneField, Choices, Consent, Action, CurrentStep })

export function ApplicationExperience() {
  return <ApplicationForm.Root><ApplicationForm.Progress /><ApplicationForm.CurrentStep /></ApplicationForm.Root>
}
