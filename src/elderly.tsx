import { useState } from 'react'
import { AlarmClock, ArrowRight, Check, Clock, Info, MessageSquare, Phone as PhoneIcon, User, Users } from 'lucide-react'
import { NOW, TODAY, buildDay, findMed, navigate, plural, qtyLabel, toast } from './data'
import type { AppState, DayEntry, Update } from './data'
import { Button, Checkbox, Chevron, Chip, IconTile, ListenButton, MedThumb, Phone, Screen, SectionHeading, Sheet, TimeSlot, WeekCalendar } from './ui'

export function AlarmScreen({ state }: { state: AppState }) {
  const slot = state.slots.find((item) => item.days.includes(6) && item.time < '12:00') ?? state.slots[0]
  const meds = (slot?.items ?? []).flatMap((item) => {
    const med = findMed(state, item.medId)
    return med ? [{ med, qty: item.qty }] : []
  })
  const [hour, minute] = (slot?.time ?? '08:00').split(':')
  const start = () => navigate(`/idoso/tomar/${meds[0].med.id}?fila=${meds.map((item) => item.med.id).join(',')}&horario=${slot.id}&modo=alarme`)

  return (
    <Phone>
      <Screen footer={<button className="big-button" type="button" onClick={start} disabled={!meds.length}>Começar <ArrowRight size={52} strokeWidth={2.2} /></button>}>
        <section className="alarm-card">
          <div className="alarm-time"><strong>{Number(hour)}:{minute}<small> AM</small></strong><p>Domingo, 18 de Outubro</p></div>
          <p className="alarm-message"><AlarmClock size={20} />Hora de se cuidar!</p>
        </section>
        <section className="stack-14">
          <SectionHeading title="Seus remédios" meta={plural(meds.length, 'programado', 'programados')} />
          {meds.map(({ med, qty }) => (
            <article className="alarm-med" key={med.id}>
              <MedThumb med={med} size={64} />
              <span className="dose-info"><strong>{med.name}</strong><small>{med.strength} · {med.form}</small></span>
              <Chip>{qtyLabel(med, qty)}</Chip>
            </article>
          ))}
        </section>
        <div className="grow" />
        <button className="text-link" type="button" onClick={() => navigate('/idoso/hoje')}>Ver os horários de hoje</button>
      </Screen>
    </Phone>
  )
}

export function TakeScreen({ state, update, id, params }: { state: AppState; update: Update; id: string; params: URLSearchParams }) {
  const med = findMed(state, id)
  const mode = params.get('modo') ?? 'ver'
  const queue = (params.get('fila') ?? id).split(',').filter(Boolean)
  const slotId = params.get('horario') ?? ''
  const from = params.get('de') === 'ontem' ? '/idoso/ontem' : '/idoso/hoje'
  const [sheet, setSheet] = useState<'info' | 'done' | null>(null)

  if (!med) return <Phone><Screen><p className="empty">Remédio não encontrado.</p><Button onClick={() => navigate('/idoso/hoje')}>Voltar</Button></Screen></Phone>

  const slot = state.slots.find((item) => item.id === slotId) ?? state.slots.find((item) => item.items.some((entry) => entry.medId === id))
  const qty = slot?.items.find((item) => item.medId === id)?.qty ?? 1
  const position = queue.indexOf(id) + 1
  const last = position >= queue.length

  const take = () => {
    update((current) => ({
      ...current,
      today: mode === 'atrasado' && slotId ? { ...current.today, [`${slotId}:${id}`]: NOW } : current.today,
      medicines: current.medicines.map((item) => (item.id === id ? { ...item, stock: Math.max(0, item.stock - qty) } : item)),
    }))
    setSheet('done')
  }
  const next = () => {
    setSheet(null)
    if (last) navigate('/idoso/hoje')
    else navigate(`/idoso/tomar/${queue[position]}?${new URLSearchParams({ fila: queue.join(','), horario: slotId, modo: mode })}`)
  }

  return (
    <Phone>
      <Screen fit footer={mode === 'ver'
        ? <button className="big-button" type="button" onClick={() => navigate(from)}>Voltar</button>
        : <button className="big-button" type="button" onClick={take}>Tomar</button>}>
        <section className="med-identity">
          <MedThumb med={med} size={80} />
          <h1>{med.name}</h1>
          <p>{med.strength} · {med.form}</p>
        </section>
        <section className="dose-card">
          <ListenButton text={`${med.name}. Tomar ${qtyLabel(med, qty)}.`} />
          <span><small>Dose</small><strong>{qtyLabel(med, qty)}</strong></span>
        </section>
        <button className="info-row" type="button" onClick={() => setSheet('info')}>
          <IconTile><Info size={22} /></IconTile><strong>Informação</strong><Chevron />
        </button>
        {med.box && <figure className="package-photo"><img src={med.box} alt={`Caixa de ${med.name}`} /></figure>}
      </Screen>
      {sheet === 'info' && (
        <Sheet onClose={() => setSheet(null)}>
          <IconTile size={56}><Info size={25} /></IconTile>
          <div className="sheet-text large"><h2>Informação</h2><p>{med.description}</p></div>
          <ListenButton text={med.description} />
        </Sheet>
      )}
      {sheet === 'done' && (
        <Sheet onClose={next}>
          <IconTile size={56}><Check size={25} /></IconTile>
          <h2 className="sheet-title">{last ? 'Tudo pronto!' : 'Remédio Tomado!'}</h2>
          <span className="progress-pill">{position}/{queue.length}</span>
          <button className="big-button compact" type="button" onClick={next}>{last ? 'Concluir' : <>Próximo <ArrowRight size={40} strokeWidth={2.2} /></>}</button>
        </Sheet>
      )}
    </Phone>
  )
}

export function DayScreen({ state, day }: { state: AppState; day: number }) {
  const [late, setLate] = useState<{ slotId: string; entries: DayEntry[] } | null>(null)
  const slots = buildDay(state, day)
  const past = slots.filter((item) => item.past)
  const upcoming = slots.filter((item) => !item.past)
  const isToday = day === TODAY
  const nextIn = upcoming[0] ? Number(upcoming[0].slot.time.slice(0, 2)) - Number(NOW.slice(0, 2)) : 0
  const select = (selected: number) => {
    if (selected === TODAY) navigate('/idoso/hoje')
    else if (selected === TODAY - 1) navigate('/idoso/ontem')
    else toast('Neste protótipo, só é possível ver hoje e ontem.')
  }
  const open = (medId: string) => navigate(`/idoso/remedio/${medId}${isToday ? '' : '?de=ontem'}`)

  return (
    <Phone time={isToday ? NOW : '20:00'}>
      <Screen>
        <header className="day-title"><h1>{isToday ? 'Hoje' : 'Ontem'}</h1><p>{isToday ? 'Sábado, 17 de Outubro' : 'Sexta-Feira, 16 de Outubro'}</p></header>
        <WeekCalendar selected={day} onSelect={select} />
        {past.length > 0 && (
          <section className="stack-14">
            <SectionHeading title="Horários passados" />
            {past.map((item) => {
              const missed = item.entries.filter((entry) => entry.status === 'missed')
              return (
                <TimeSlot key={item.slot.id} day={item} onMedicine={(med) => open(med.id)}
                  action={isToday && missed.length > 0 && <button className="late-button" type="button" onClick={() => setLate({ slotId: item.slot.id, entries: missed })}>Tomar (atrasado)</button>} />
              )
            })}
          </section>
        )}
        {upcoming.length > 0 && (
          <section className="stack-14">
            <SectionHeading title="Próximos horários" meta={nextIn > 0 ? `em ${plural(nextIn, 'hora', 'horas')}` : 'em breve'} />
            {upcoming.map((item) => <TimeSlot key={item.slot.id} day={item} onMedicine={(med) => open(med.id)} />)}
          </section>
        )}
      </Screen>
      {late && <LateDoseFlow state={state} slotId={late.slotId} entries={late.entries} onClose={() => setLate(null)} />}
    </Phone>
  )
}

function LateDoseFlow({ state, slotId, entries, onClose }: { state: AppState; slotId: string; entries: DayEntry[]; onClose: () => void }) {
  const [step, setStep] = useState<'verify' | 'contact' | 'choose'>('verify')
  const [contact, setContact] = useState('')
  const [selected, setSelected] = useState<string[]>(entries.map((entry) => entry.med.id))
  const toggle = (id: string) => setSelected((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]))
  const caregivers = state.caregivers.slice(0, 2)
  const start = () => {
    const queue = entries.map((entry) => entry.med.id).filter((id) => selected.includes(id))
    navigate(`/idoso/tomar/${queue[0]}?${new URLSearchParams({ fila: queue.join(','), horario: slotId, modo: 'atrasado' })}`)
  }

  if (step === 'contact') {
    return (
      <Sheet onClose={onClose}>
        <IconTile size={56}><PhoneIcon size={25} /></IconTile>
        <h2 className="sheet-title">Escolha o método de contato</h2>
        <button className="sheet-option" type="button" onClick={() => toast(`Mensagem enviada para ${contact}.`)}><strong>Mande uma mensagem</strong><IconTile size={56}><MessageSquare size={24} /></IconTile><Chevron /></button>
        <button className="sheet-option" type="button" onClick={() => toast(`Ligando para ${contact}…`)}><strong>Faça uma ligação</strong><IconTile size={56}><PhoneIcon size={24} /></IconTile><Chevron /></button>
        <button className="big-button" type="button" onClick={() => setStep('verify')}>Voltar</button>
      </Sheet>
    )
  }

  if (step === 'choose') {
    return (
      <Sheet onClose={onClose}>
        <IconTile size={56}><Clock size={25} /></IconTile>
        <h2 className="sheet-title">Tomando remédios atrasados</h2>
        <p className="sheet-lead">Marque os remédios que deseja tomar</p>
        {entries.map((entry) => (
          <button className="sheet-option med" type="button" key={entry.key} onClick={() => toggle(entry.med.id)} aria-pressed={selected.includes(entry.med.id)}>
            <MedThumb med={entry.med} />
            <span className="dose-info"><strong>{entry.med.name}</strong><small>{entry.med.strength} · {qtyLabel(entry.med, entry.qty)}</small><em>Era às {state.slots.find((slot) => slot.id === slotId)?.time}</em></span>
            <Checkbox checked={selected.includes(entry.med.id)} size={36} />
          </button>
        ))}
        <button className="big-button" type="button" onClick={start} disabled={!selected.length}>Começar <ArrowRight size={52} strokeWidth={2.2} /></button>
      </Sheet>
    )
  }

  return (
    <Sheet onClose={onClose}>
      <IconTile size={56}><Users size={25} /></IconTile>
      <h2 className="sheet-title">Você pode tomar esses remédios atrasados?</h2>
      <p className="sheet-lead">Contate o seu cuidador para verificar</p>
      {caregivers.map((caregiver) => (
        <button className="sheet-option" type="button" key={caregiver.id} onClick={() => { setContact(caregiver.name); setStep('contact') }}>
          <IconTile size={56}><User size={25} /></IconTile><strong>{caregiver.name} <small>({caregiver.relation.toLowerCase()})</small></strong><Chevron />
        </button>
      ))}
      <button className="big-button" type="button" onClick={() => setStep('choose')}>Posso tomar</button>
    </Sheet>
  )
}
