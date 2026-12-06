import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { BatteryFull, Check, ChevronLeft, ChevronRight, CircleCheck, CircleX, Pill, Signal, Trash2, Volume2, Wifi, X } from 'lucide-react'
import { DAY_LETTERS, WEEK_DATES, navigate, qtyLabel, speak } from './data'
import type { DaySlot, Medicine } from './data'

export function Phone({ children, time = '8:00' }: { children: ReactNode; time?: string }) {
  const [message, setMessage] = useState('')

  useEffect(() => {
    let timer = 0
    const show = (event: Event) => {
      setMessage((event as CustomEvent<string>).detail)
      window.clearTimeout(timer)
      timer = window.setTimeout(() => setMessage(''), 2600)
    }
    window.addEventListener('medfamily-toast', show)
    return () => {
      window.removeEventListener('medfamily-toast', show)
      window.clearTimeout(timer)
    }
  }, [])

  return (
    <main className="app-shell">
      <section className="phone">
        <StatusBar time={time} />
        {children}
        {message && <p className="toast" role="status">{message}</p>}
      </section>
    </main>
  )
}

function StatusBar({ time }: { time: string }) {
  return (
    <header className="status-bar">
      <strong>{time}</strong>
      <span aria-hidden="true"><Signal size={17} strokeWidth={2.4} /><Wifi size={17} strokeWidth={2.4} /><BatteryFull size={24} strokeWidth={1.8} /></span>
    </header>
  )
}

/** `fit` encolhe o conteúdo flexível (como fotos) para caber na tela antes de rolar. */
export function Screen({ children, footer, fit }: { children: ReactNode; footer?: ReactNode; fit?: boolean }) {
  return (
    <>
      <div className="screen-scroll"><div className={`screen-content ${fit ? 'fit' : ''}`}>{children}</div></div>
      {footer && <footer className="screen-actions">{footer}</footer>}
      <div className="home-indicator"><span /></div>
    </>
  )
}

export function BackButton({ to }: { to: string }) {
  return <button className="back-button" type="button" onClick={() => navigate(to)} aria-label="Voltar"><ChevronLeft size={22} /></button>
}

export function Header({ back, title, subtitle, side }: { back?: string; title: string; subtitle?: string; side?: ReactNode }) {
  return (
    <header className="page-header">
      {(back || side) && <div className="top-bar">{back ? <BackButton to={back} /> : <span />}{side}</div>}
      <div className="page-title"><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>
    </header>
  )
}

type ButtonProps = { children: ReactNode; onClick?: () => void; variant?: 'primary' | 'secondary' | 'danger'; type?: 'button' | 'submit'; disabled?: boolean; className?: string }

export function Button({ children, onClick, variant = 'primary', type = 'button', disabled, className = '' }: ButtonProps) {
  return <button className={`button ${variant} ${className}`} type={type} onClick={onClick} disabled={disabled}>{children}</button>
}

export function Chip({ children, tone = 'green' }: { children: ReactNode; tone?: 'green' | 'red' | 'yellow' | 'white' }) {
  return <span className={`chip ${tone}`}>{children}</span>
}

export function SectionHeading({ title, meta }: { title: string; meta?: string }) {
  return <div className="section-heading"><h2>{title}</h2>{meta && <span>{meta}</span>}</div>
}

export function IconTile({ children, size = 44, tone = 'green', round = false }: { children: ReactNode; size?: number; tone?: 'green' | 'red'; round?: boolean }) {
  return <span className={`icon-tile ${tone} ${round ? 'round' : ''}`} style={{ width: size, height: size }}>{children}</span>
}

export function MedThumb({ med, size = 48 }: { med: Medicine; size?: number }) {
  if (med.photo) return <img className="med-thumb" src={med.photo} alt="" style={{ width: size, height: size }} />
  return <IconTile size={size}><Pill size={Math.round(size / 2)} /></IconTile>
}

export function Checkbox({ checked, size = 26 }: { checked: boolean; size?: number }) {
  return <span className={`checkbox ${checked ? 'checked' : ''}`} style={{ width: size, height: size }} aria-hidden="true">{checked && <Check size={Math.round(size * 0.62)} strokeWidth={2.6} />}</span>
}

export function Chevron() {
  return <ChevronRight className="chevron" size={20} />
}

export function ListenButton({ text }: { text: string }) {
  return <button className="listen-button" type="button" onClick={() => speak(text)} aria-label="Ouvir em voz alta"><Volume2 size={24} /></button>
}

export function Sheet({ children, onClose }: { children: ReactNode; onClose: () => void }) {
  useEffect(() => {
    const close = (event: KeyboardEvent) => event.key === 'Escape' && onClose()
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [onClose])

  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}>
        <button className="sheet-close" type="button" onClick={onClose} aria-label="Fechar"><X size={20} /></button>
        {children}
      </div>
    </div>
  )
}

export function ConfirmSheet({ title, text, onCancel, onConfirm }: { title: string; text: string; onCancel: () => void; onConfirm: () => void }) {
  return (
    <Sheet onClose={onCancel}>
      <IconTile size={52} tone="red"><Trash2 size={22} /></IconTile>
      <div className="sheet-text"><h2>{title}</h2><p>{text}</p></div>
      <div className="sheet-buttons"><Button variant="secondary" onClick={onCancel}>Não</Button><Button variant="danger" onClick={onConfirm}>Sim</Button></div>
    </Sheet>
  )
}

export function WeekCalendar({ selected, onSelect }: { selected: number; onSelect: (day: number) => void }) {
  return (
    <div className="week-calendar">
      {DAY_LETTERS.map((letter, day) => (
        <button key={day} type="button" className={day === selected ? 'selected' : ''} onClick={() => onSelect(day)}>
          <small>{letter}</small><strong>{WEEK_DATES[day]}</strong>
        </button>
      ))}
    </div>
  )
}

export function TimeSlot({ day, onOpen, onMedicine, action }: { day: DaySlot; onOpen?: () => void; onMedicine?: (med: Medicine) => void; action?: ReactNode }) {
  const missed = day.entries.filter((entry) => entry.status === 'missed').length
  const tone = !day.past ? 'upcoming' : missed === 0 ? 'done' : missed === day.entries.length ? 'missed' : 'partial'
  const chip = tone === 'upcoming' ? <Chip tone="white">Em breve</Chip> : missed ? <Chip tone="red">{missed} não {missed === 1 ? 'tomado' : 'tomados'}</Chip> : <Chip>Tudo tomado</Chip>
  const heading = <><strong>{day.slot.time}</strong>{chip}</>

  return (
    <article className={`time-slot ${tone}`}>
      {onOpen ? <button className="slot-header" type="button" onClick={onOpen}>{heading}</button> : <div className="slot-header">{heading}</div>}
      {day.entries.map((entry) => {
        const detail = entry.status === 'taken' ? `Tomado às ${entry.takenAt}` : entry.status === 'missed' ? 'Não tomado' : '> Ver mais'
        const content = (
          <>
            <MedThumb med={entry.med} />
            <span className="dose-info"><strong>{entry.med.name}</strong><small>{entry.med.strength} · {qtyLabel(entry.med, entry.qty)}</small><em>{detail}</em></span>
            {entry.status === 'taken' && <CircleCheck className="dose-ok" size={22} />}
            {entry.status === 'missed' && <CircleX className="dose-missed" size={22} />}
          </>
        )
        return onMedicine
          ? <button key={entry.key} type="button" className="dose-row" onClick={() => onMedicine(entry.med)}>{content}</button>
          : <div key={entry.key} className="dose-row">{content}</div>
      })}
      {action}
    </article>
  )
}

const QR_CELLS = 25

/** Células de um QR decorativo e determinístico a partir de um texto. */
function qrCells(value: string) {
  let seed = [...value].reduce((total, char) => (total * 31 + char.charCodeAt(0)) >>> 0, 7)
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0
    return seed / 2 ** 32
  }
  const last = QR_CELLS - 7
  const cells: [number, number][] = []
  for (let y = 0; y < QR_CELLS; y++) {
    for (let x = 0; x < QR_CELLS; x++) {
      const inFinder = (x < 7 || x >= last) && (y < 7 || y >= last) && !(x >= last && y >= last)
      const [dx, dy] = [x < 7 ? x : x - last, y < 7 ? y : y - last]
      const filled = inFinder ? dx === 0 || dy === 0 || dx === 6 || dy === 6 || (dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4) : random() > 0.52
      if (filled) cells.push([x, y])
    }
  }
  return cells
}

export function QrCode({ value, size = 200 }: { value: string; size?: number }) {
  return (
    <svg className="qr-code" width={size} height={size} viewBox={`0 0 ${QR_CELLS} ${QR_CELLS}`} shapeRendering="crispEdges" role="img" aria-label="Código QR">
      {qrCells(value).map(([x, y]) => <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />)}
    </svg>
  )
}
