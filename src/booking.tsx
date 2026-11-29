import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { CONTACT, img, studios } from './data'
import { useStore } from './store'
import { Btn, EASE, Icon } from './ui'

/* ───────── Studio consultation booking (demo — nothing is sent anywhere) ───────── */

export const services = [
  { id: 'consult', name: 'Skin consultation', time: '30 min', price: '$35', text: 'A one-to-one skin reading and a ritual written for you.' },
  { id: 'shade', name: 'Shade matching', time: '20 min', price: '$25', text: 'Find your exact lip, blush and complexion shades.' },
  { id: 'facial', name: 'Signature facial', time: '45 min', price: '$85', text: 'Double cleanse, massage and our Cloud Peptide mask.' },
  { id: 'glow', name: 'Hydra-glow facial', time: '60 min', price: '$110', text: 'Deep hydration, gentle exfoliation and an LED finish.' },
  { id: 'brows', name: 'Brow shaping & tint', time: '30 min', price: '$40', text: 'Mapped, shaped and softly tinted to frame your face.' },
  { id: 'lash', name: 'Lash lift & tint', time: '45 min', price: '$65', text: 'A natural, lifted curl that lasts up to eight weeks.' },
  { id: 'event', name: 'Occasion makeup', time: '60 min', price: '$95', text: 'Full makeup for a party, shoot or special evening.' },
  { id: 'masterclass', name: 'Makeup masterclass', time: '60 min', price: '$120', text: 'Learn the five-minute glow from one of our artists.' },
  { id: 'bridal', name: 'Bridal makeup trial', time: '90 min', price: '$150', text: 'Plan your wedding look with a senior artist.' },
]
const TIMES = ['09:00', '10:30', '12:00', '14:00', '15:30', '17:00', '18:30', '20:00']
export const BOOK_HOURS = 'Mon – Fri (9.00 am to 9.00 pm)'
const STEPS = ['Studio', 'Service', 'Date & time', 'Your details']

// a few slots are "taken" so the calendar feels real
const taken = (day: Date, t: string) => (day.getDate() * 7 + t.charCodeAt(1) + t.charCodeAt(3)) % 5 === 0
// "14:00" → "2:00 pm"
const fmt12 = (t: string) => { const [h, m] = t.split(':').map(Number); return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}` }
const fmtDay = (d: Date) => d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })
const sameDay = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
const MAX_MONTHS_AHEAD = 3

/* Month-view date picker: bookable from tomorrow, Monday–Friday, up to three months ahead. */
function Calendar({ value, onChange }: { value: Date | null; onChange: (d: Date) => void }) {
  const today = useMemo(() => { const d = new Date(); d.setHours(0, 0, 0, 0); return d }, [])
  const last = useMemo(() => new Date(today.getFullYear(), today.getMonth() + MAX_MONTHS_AHEAD, today.getDate()), [today])
  const [view, setView] = useState(() => new Date((value ?? today).getFullYear(), (value ?? today).getMonth(), 1))
  const [dir, setDir] = useState(1)
  const firstMonth = new Date(today.getFullYear(), today.getMonth(), 1)
  const canPrev = view > firstMonth
  const canNext = new Date(view.getFullYear(), view.getMonth() + 1, 1) <= last
  const shift = (n: number) => { setDir(n); setView((v) => new Date(v.getFullYear(), v.getMonth() + n, 1)) }
  // grid starts on Monday
  const lead = (view.getDay() + 6) % 7
  const daysIn = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate()
  const cells = [...Array(lead).fill(null), ...Array.from({ length: daysIn }, (_, i) => new Date(view.getFullYear(), view.getMonth(), i + 1))]
  const open = (d: Date) => d > today && d <= last && d.getDay() !== 0 && d.getDay() !== 6
  return (
    <div className="cal">
      <div className="cal-head">
        <button type="button" onClick={() => shift(-1)} disabled={!canPrev} aria-label="Previous month">‹</button>
        <AnimatePresence mode="wait" initial={false}>
          <motion.b key={view.toISOString()} initial={{ opacity: 0, y: dir * 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: dir * -8 }} transition={{ duration: 0.25 }}>
            {view.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}
          </motion.b>
        </AnimatePresence>
        <button type="button" onClick={() => shift(1)} disabled={!canNext} aria-label="Next month">›</button>
      </div>
      <div className="cal-week">{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((w) => <span key={w}>{w}</span>)}</div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={view.toISOString()} className="cal-grid" initial={{ opacity: 0, x: dir * 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: dir * -24 }} transition={{ duration: 0.3, ease: EASE }}>
          {cells.map((d, i) => d === null ? <span key={i} /> : (
            <button
              type="button" key={i} disabled={!open(d)} onClick={() => onChange(d)}
              className={`${value && sameDay(value, d) ? 'on' : ''} ${sameDay(d, today) ? 'today' : ''}`}
              aria-label={fmtDay(d)} aria-pressed={!!value && sameDay(value, d)}
            >{d.getDate()}</button>
          ))}
        </motion.div>
      </AnimatePresence>
      <p className="cal-note">Studios take appointments Monday to Friday, 9.00 am to 9.00 pm.</p>
    </div>
  )
}

export function BookingPanel() {
  const { booking, setBooking } = useStore()
  const open = booking !== null
  const [step, setStep] = useState(0)
  const [dir, setDir] = useState(1)
  const [studio, setStudio] = useState<string>('')
  const [service, setService] = useState<string>('')
  const [day, setDay] = useState<Date | null>(null)
  const [time, setTime] = useState<string>('')
  const [ref, setRef] = useState<string | null>(null)
  const [name, setName] = useState('')
  const form = useRef<HTMLFormElement>(null)

  // reset each time the panel opens; jump past the studio step if one was pre-selected
  useEffect(() => {
    if (!open) return
    setStudio(booking || ''); setService(''); setDay(null); setTime(''); setRef(null); setName('')
    setDir(1); setStep(booking ? 1 : 0)
  }, [open, booking])
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setBooking(null)
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [setBooking])

  const can = [!!studio, !!service, !!day && !!time, true][step]
  const go = (n: number) => { setDir(n > step ? 1 : -1); setStep(n) }
  const next = (e?: FormEvent) => {
    e?.preventDefault()
    if (!can) return
    if (step < 3) return go(step + 1)
    if (form.current && !form.current.reportValidity()) return
    setRef(`LB-${Math.floor(10000 + Math.random() * 89999)}`)
  }
  const svc = services.find((s) => s.id === service)
  const st = studios.find((s) => s.city === studio)

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="modal-wrap book-wrap" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setBooking(null)} data-lenis-prevent>
          <motion.div className="book" role="dialog" aria-label="Book a consultation" onClick={(e) => e.stopPropagation()} initial={{ y: 80, opacity: 0, scale: 0.97 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 60, opacity: 0 }} transition={{ duration: 0.8, ease: EASE }}>
            <aside className="book-side">
              <AnimatePresence mode="wait">
                <motion.img key={st?.img ?? 'f-session'} src={img(st?.img ?? 'f-session')} alt="" initial={{ opacity: 0, scale: 1.08 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.8, ease: EASE }} />
              </AnimatePresence>
              <div className="book-side-info">
                <p>Book a consultation</p>
                <h3>{st ? `${st.city} studio` : 'Four studios, one feeling'}</h3>
                <ul>
                  {st && <li>{st.area} · {BOOK_HOURS}</li>}
                  {svc && <li>{svc.name} · {svc.time}</li>}
                  {day && <li>{fmtDay(day)}{time && ` · ${fmt12(time)}`}</li>}
                </ul>
              </div>
            </aside>

            <div className="book-main">
              <button className="x" onClick={() => setBooking(null)} aria-label="Close">{Icon.close}</button>
              {ref ? (
                <motion.div className="book-done" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE }}>
                  <motion.span className="success-badge" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 14, delay: 0.15 }}>{Icon.check}</motion.span>
                  <h2>You’re booked{name ? `, ${name.split(' ')[0]}` : ''} ✦</h2>
                  <p className="book-summary">{svc?.name} at our {st?.city} studio<br />{day && fmtDay(day)} at {fmt12(time)}</p>
                  <p className="muted">Reference <b>{ref}</b>. A confirmation is on its way to your inbox. Need to change it? Call <a href={CONTACT.phoneHref}>{CONTACT.phone}</a>.</p>
                  <Btn onClick={() => setBooking(null)}>Done</Btn>
                  <p className="footnote">Demo booking — no appointment was actually made.</p>
                </motion.div>
              ) : (
                <form ref={form} onSubmit={next} noValidate={step < 3}>
                  <div className="steps book-steps">
                    <span className="steps-line"><motion.i animate={{ scaleX: step / 3 }} transition={{ duration: 0.7, ease: EASE }} /></span>
                    {STEPS.map((s, i) => (
                      <button type="button" key={s} className={i <= step ? 'on' : ''} disabled={i > step} onClick={() => i < step && go(i)}>
                        <i>{i < step ? Icon.check : i + 1}</i><span>{s}</span>
                      </button>
                    ))}
                  </div>
                  <AnimatePresence mode="wait" custom={dir}>
                    <motion.div key={step} className="book-step" custom={dir} variants={{ in: (d: number) => ({ x: d * 60, opacity: 0 }), on: { x: 0, opacity: 1 }, out: (d: number) => ({ x: d * -60, opacity: 0 }) }} initial="in" animate="on" exit="out" transition={{ duration: 0.45, ease: EASE }}>
                      {step === 0 && (
                        <>
                          <h2>Choose a studio</h2>
                          <div className="book-grid">
                            {studios.map((s) => (
                              <button type="button" key={s.city} className={`book-card ${studio === s.city ? 'on' : ''}`} onClick={() => setStudio(s.city)}>
                                <img src={img(s.img)} alt="" />
                                <span><b>{s.city}</b><small>{s.area}</small><em className="book-hours">{BOOK_HOURS}</em></span>
                              </button>
                            ))}
                          </div>
                        </>
                      )}
                      {step === 1 && (
                        <>
                          <h2>Choose a service</h2>
                          <div className="book-list">
                            {services.map((s) => (
                              <button type="button" key={s.id} className={`book-option ${service === s.id ? 'on' : ''}`} onClick={() => setService(s.id)}>
                                <span><b>{s.name}</b><small>{s.text}</small></span>
                                <span className="book-meta"><b>{s.price}</b><small>{s.time}</small></span>
                              </button>
                            ))}
                          </div>
                        </>
                      )}
                      {step === 2 && (
                        <>
                          <h2>Pick a date & time</h2>
                          <div className="book-when">
                            <Calendar value={day} onChange={(d) => { setDay(d); setTime('') }} />
                            <div className="book-times">
                              {day ? (
                                <motion.div key={day.toDateString()} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: EASE }}>
                                  <p>{fmtDay(day)}</p>
                                  <div>
                                    {TIMES.map((t) => {
                                      const full = taken(day, t)
                                      return <button type="button" key={t} disabled={full} className={time === t ? 'on' : ''} onClick={() => setTime(t)} title={full ? 'Fully booked' : undefined} aria-label={full ? `${fmt12(t)}, fully booked` : fmt12(t)}>{fmt12(t)}</button>
                                    })}
                                  </div>
                                  {TIMES.some((t) => taken(day, t)) && <p className="book-times-legend">Crossed-out times are fully booked.</p>}
                                </motion.div>
                              ) : (
                                <p className="book-times-empty">Choose a date to see available times.</p>
                              )}
                            </div>
                          </div>
                        </>
                      )}
                      {step === 3 && (
                        <>
                          <h2>Your details</h2>
                          <div className="fields">
                            <label className="field wide"><input name="bn" required placeholder=" " value={name} onChange={(e) => setName(e.target.value)} /><span>Full name</span></label>
                            <label className="field"><input name="be" type="email" required placeholder=" " /><span>Email</span></label>
                            <label className="field"><input name="bp" type="tel" required placeholder=" " inputMode="tel" /><span>Phone</span></label>
                            <label className="field wide"><input name="bnote" placeholder=" " /><span>Anything we should know? (optional)</span></label>
                          </div>
                        </>
                      )}
                    </motion.div>
                  </AnimatePresence>
                  <div className="checkout-nav book-nav">
                    {step > 0 ? <button type="button" className="text-link" onClick={() => go(step - 1)}>← Back</button> : <span />}
                    <Btn type="submit" disabled={!can}>{step === 3 ? 'Confirm booking' : 'Continue'}</Btn>
                  </div>
                </form>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/* ───────── Bold invitation band (sits below the artists) ───────── */
export function BookBand() {
  const { setBooking } = useStore()
  return (
    <section className="book-band-wrap" id="book">
      <div className="wrap">
        <motion.div className="book-band" initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '0px 0px -15% 0px' }} transition={{ duration: 1, ease: EASE }}>
          <div className="book-band-img"><img src={img('f-session')} alt="A LUMÈ artist applying blush during a consultation" loading="lazy" /></div>
          <div className="book-band-body">
            <p className="book-band-kicker">In-studio · By appointment</p>
            <h2>Book a consultation</h2>
            <p>Sit with one of our artists for unhurried, one-to-one time. Skin readings, facials, brows, lashes and makeup — with a ritual written just for you.</p>
            <ul>
              <li>{Icon.check} Nine services, from $25</li>
              <li>{Icon.check} Paris · Lisbon · Copenhagen · New York</li>
              <li>{Icon.check} Reschedule anytime</li>
            </ul>
            <div className="book-band-cta">
              <Btn variant="light" onClick={() => setBooking('')}>Book a consultation</Btn>
              <a href={CONTACT.phoneHref}>or call {CONTACT.phone}</a>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
