import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUp, Mail, Phone, RotateCcw, X } from 'lucide-react'
import { business } from './catalogue'
import { answer, topics, type Answer } from './answers'
import './kiva.css'

function Face() {
  return (
    <svg aria-hidden="true" width="32" height="32" viewBox="0 0 36 36" fill="none">
      <path
        fill="white"
        d="M3 16C3 7 10 3 18 3s15 4 15 13c0 8-6 14-15 14-2 0-4 0-6-.8L5 33l1.4-7.7C4.3 23 3 20 3 16Z"
      />
      <path d="M13 14v4m10-4v4" stroke="var(--blue)" strokeWidth="3.6" strokeLinecap="round" />
    </svg>
  )
}

type Turn = { question: string; reply: Answer }
export function Kiva() {
  const [turns, setTurns] = useState<Turn[]>([])
  const [opened, setOpened] = useState(false)
  const last = turns.at(-1)?.reply
  const dialog = useRef<HTMLDialogElement>(null)
  const stream = useRef<HTMLDivElement>(null)
  const field = useRef<HTMLInputElement>(null)
  const close = () => dialog.current?.close()
  function ask(q: string) {
    const question = q.trim()
    if (!question) return
    setTurns([...turns.slice(-19), { question, reply: answer(question, last?.service) }])
    if (field.current) field.current.value = ''
  }
  useEffect(() => {
    if (!opened) return
    const log = stream.current!
    const panel = dialog.current!
    const viewport = window.visualViewport
    const resize = () => {
      if (viewport) {
        panel.style.setProperty('--visible', viewport.height + 'px')
        panel.style.setProperty(
          '--bottom',
          Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop) + 'px',
        )
      }
      log.scrollTop = log.scrollHeight
    }
    resize()
    viewport?.addEventListener('resize', resize)
    return () => viewport?.removeEventListener('resize', resize)
  }, [turns, opened])
  return (
    <>
      <button
        aria-label="Ask Kiva"
        className="ask-kiva"
        aria-haspopup="dialog"
        aria-expanded={opened}
        onClick={() => {
          dialog.current?.showModal()
          setOpened(true)
        }}
      >
        <Face />
        <span>Ask Kiva</span>
      </button>
      <dialog
        className="kiva"
        aria-label="Kiva quick answers"
        ref={dialog}
        onClose={() => setOpened(false)}
        onClick={(e) => {
          if (e.target === dialog.current) close()
        }}
      >
        {opened && (
          <div className="kiva-panel">
            <div className="kiva-top">
              <Face />
              <div>
                <strong>Kiva</strong>
                <span>Kevalyn’s automated guide</span>
              </div>
              <button
                aria-label="Reset conversation"
                onClick={() => {
                  setTurns([])
                  if (field.current) field.current.value = ''
                }}
              >
                <RotateCcw size={18} />
              </button>
              <button aria-label="Close Kiva" onClick={close}>
                <X size={21} />
              </button>
            </div>
            <div className="kiva-scroll" ref={stream}>
              <div role="log" aria-label="Conversation" aria-live="polite" aria-relevant="additions">
                <div className="kiva-answer">
                  Hi, I’m Kiva. What would you like to know about Kevalyn Tech?
                </div>
                {turns.map(({ question, reply }, i) => {
                  const [label, href] = reply.link || []
                  return (
                    <div key={i} className="kiva-turn">
                      <div className="kiva-question">{question}</div>
                      <div className="kiva-answer">
                        {reply.text}
                        {reply.human && (
                          <>
                            <a href={'tel:' + business.phone.replaceAll(' ', '')}>
                              <Phone size={16} />
                              {business.phone}
                            </a>
                            <a href={'mailto:' + business.email}>
                              <Mail size={16} />
                              {business.email}
                            </a>
                          </>
                        )}
                        {href &&
                          (href.startsWith('/') ? (
                            <Link to={href} onClick={close}>
                              {label}
                              <ArrowRight size={16} />
                            </Link>
                          ) : (
                            <a href={href} target="_blank" rel="noopener noreferrer">
                              {label}
                              <ArrowRight size={16} />
                            </a>
                          ))}
                      </div>
                    </div>
                  )
                })}
              </div>
              <div className="kiva-topics" role="group" aria-label="Suggested questions">
                {(last?.choices || topics).map((choice) => (
                  <button key={choice} onClick={() => ask(choice)}>
                    {choice}
                  </button>
                ))}
              </div>
            </div>
            <div className="kiva-bottom">
              <form
                onSubmit={(event) => {
                  event.preventDefault()
                  ask(field.current?.value || '')
                }}
              >
                <input
                  ref={field}
                  aria-label="Your question"
                  autoComplete="off"
                  maxLength={240}
                  placeholder="Type a question…"
                />
                <button aria-label="Send question">
                  <ArrowUp size={20} />
                </button>
              </form>
              <span>Quick answers only. This chat stays on your device.</span>
            </div>
          </div>
        )}
      </dialog>
    </>
  )
}
