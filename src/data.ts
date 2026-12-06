import { useEffect, useState } from 'react'

export type Form = 'Comprimido' | 'Cápsula'

export type Medicine = {
  id: string
  name: string
  strength: string
  form: Form
  description: string
  photo?: string
  box?: string
  stock: number
  perDay: number
}

export type SlotItem = { medId: string; qty: number }

export type Slot = {
  id: string
  time: string
  /** 0 = segunda … 6 = domingo */
  days: number[]
  items: SlotItem[]
}

export type TaskType = 'compra' | 'consulta' | 'outro'

export type Task = {
  id: string
  type: TaskType
  title: string
  subtitle: string
  description: string
  medIds: string[]
  checked: string[]
  status: 'pending' | 'progress' | 'done'
  assignee?: string
  createdAt: string
}

export type Caregiver = { id: string; name: string; relation: string; admin?: boolean; you?: boolean }

export type Profile = {
  id: string
  name: string
  of: string
  fullName: string
  age: string
  address: string
  phone: string
  photo?: string
  demo?: { summary: string; ok: boolean }
}

export type AppState = {
  role: 'elderly' | 'caregiver' | null
  profiles: Profile[]
  activeProfile: string
  medicines: Medicine[]
  slots: Slot[]
  /** `${slotId}:${medId}` → horário em que a dose de hoje foi tomada */
  today: Record<string, string>
  tasks: Task[]
  caregivers: Caregiver[]
}

export const DAY_LETTERS = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D']
export const DAY_NAMES = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo']
export const WEEK_DATES = [12, 13, 14, 15, 16, 17, 18]

/** O cenário do protótipo: sábado, 17 de outubro, 20:00. */
export const TODAY = 5
export const NOW = '20:00'

export const initialState: AppState = {
  role: null,
  activeProfile: 'pai',
  profiles: [
    { id: 'mae', name: 'Mãe', of: 'da Mãe', fullName: 'Maria da Silva', age: '75', address: 'Rua das Flores, 123 · Centro', phone: '(11) 91234-5678', demo: { summary: '2 de 4 doses tomadas hoje', ok: true } },
    { id: 'pai', name: 'Pai', of: 'do Pai', fullName: 'José da Silva', age: '78', address: 'Rua das Flores, 123 · Centro', phone: '(11) 98765-4321' },
  ],
  medicines: [
    { id: 'amoxicilina', name: 'Amoxicilina', strength: '500 mg', form: 'Comprimido', description: 'Antibiótico para a sinusite. Tomar 3 vezes ao dia, depois das refeições, por 7 dias.', photo: 'assets/pill-amoxicilina.jpg', box: 'assets/box-amoxicilina.jpg', stock: 3, perDay: 3 },
    { id: 'pantoprazol', name: 'Pantoprazol', strength: '40 mg', form: 'Cápsula', description: 'Protetor do estômago. Tomar em jejum, antes do café da manhã.', box: 'assets/box-pantoprazol.png', stock: 5, perDay: 2 },
    { id: 'bromoprida', name: 'Bromoprida', strength: '10 mg', form: 'Comprimido', description: 'Remédio para o enjoo. Prescrição do gastro.', photo: 'assets/pill-bromoprida.jpg', box: 'assets/box-bromoprida.png', stock: 12, perDay: 2 },
    { id: 'losartana', name: 'Losartana', strength: '50 mg', form: 'Comprimido', description: 'Controle da pressão arterial. Tomar todos os dias no mesmo horário.', stock: 20, perDay: 2 },
    { id: 'metformina', name: 'Metformina', strength: '850 mg', form: 'Comprimido', description: 'Controle do açúcar no sangue. Tomar junto com as refeições.', stock: 0, perDay: 2 },
    { id: 'sinvastatina', name: 'Sinvastatina', strength: '20 mg', form: 'Comprimido', description: 'Controle do colesterol. Tomar à noite.', stock: 0, perDay: 1 },
    { id: 'loratadina', name: 'Loratadina', strength: '10 mg', form: 'Comprimido', description: 'Antialérgico. Tomar 1 vez ao dia.', box: 'assets/box-loratadina.png', stock: 15, perDay: 1 },
    { id: 'cetoprofeno', name: 'Cetoprofeno', strength: '50 mg', form: 'Cápsula', description: 'Anti-inflamatório para dor no joelho. Tomar depois do jantar.', stock: 20, perDay: 1 },
  ],
  slots: [
    { id: 's08', time: '08:00', days: [0, 2, 4, 6], items: [{ medId: 'amoxicilina', qty: 1 }, { medId: 'bromoprida', qty: 2 }] },
    { id: 's10', time: '10:00', days: [0, 1, 2, 3, 4, 5, 6], items: [{ medId: 'pantoprazol', qty: 1 }, { medId: 'loratadina', qty: 1 }] },
    { id: 's18', time: '18:00', days: [0, 1, 2, 3, 4, 5, 6], items: [{ medId: 'pantoprazol', qty: 1 }, { medId: 'amoxicilina', qty: 1 }] },
    { id: 's22', time: '22:00', days: [0, 1, 2, 3, 4, 5, 6], items: [{ medId: 'pantoprazol', qty: 1 }, { medId: 'cetoprofeno', qty: 1 }] },
  ],
  today: { 's10:pantoprazol': '10:00', 's10:loratadina': '10:00' },
  tasks: [
    { id: 't1', type: 'compra', title: 'Comprar remédios', subtitle: '', description: 'Pode comprar o genérico. A receita está na gaveta da cozinha.', medIds: ['amoxicilina', 'pantoprazol'], checked: [], status: 'pending', createdAt: 'hoje, 9:12' },
    { id: 't2', type: 'consulta', title: 'Consulta médica', subtitle: 'Cardiologista · 25 de out, 14:00', description: 'Levar os exames de sangue e a lista de remédios.', medIds: [], checked: [], status: 'pending', createdAt: 'hoje, 9:12' },
    { id: 't3', type: 'outro', title: 'Buscar receita', subtitle: '', description: 'Buscar a receita que o gastro deu na casa do pai.', medIds: [], checked: [], status: 'progress', assignee: 'Carlos', createdAt: 'hoje, 9:12' },
    { id: 't4', type: 'outro', title: 'Exame de sangue', subtitle: '', description: 'Levar o pai ao laboratório em jejum de 8 horas.', medIds: [], checked: [], status: 'progress', assignee: 'Beatriz', createdAt: 'hoje, 9:12' },
  ],
  caregivers: [
    { id: 'ana', name: 'Ana', relation: 'Filha', admin: true, you: true },
    { id: 'carlos', name: 'Carlos', relation: 'Filho' },
    { id: 'beatriz', name: 'Beatriz', relation: 'Filha' },
  ],
}

/** Doses de ontem (sexta, 16): tudo no horário, exceto o horário das 18:00. */
const YESTERDAY: Record<string, string | null> = { 's18:pantoprazol': '18:30', 's18:amoxicilina': null }

const STORAGE_KEY = 'medfamily-state-v2'

export function useAppState() {
  const [state, setState] = useState<AppState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      return saved ? { ...initialState, ...JSON.parse(saved) } : initialState
    } catch {
      return initialState
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Sem armazenamento disponível: o protótipo continua funcionando em memória.
    }
  }, [state])

  return [state, setState] as const
}

export type Update = (change: (state: AppState) => AppState) => void

export function navigate(path: string) {
  window.location.hash = path
}

export function useRoute() {
  const read = () => window.location.hash.slice(1) || '/'
  const [route, setRoute] = useState(read)
  useEffect(() => {
    const update = () => {
      setRoute(read())
      document.querySelector('.screen-scroll')?.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])
  const [path, query = ''] = route.split('?')
  return { path, params: new URLSearchParams(query) }
}

export function toast(message: string) {
  window.dispatchEvent(new CustomEvent('medfamily-toast', { detail: message }))
}

export function speak(text: string) {
  try {
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'pt-BR'
    window.speechSynthesis.cancel()
    window.speechSynthesis.speak(utterance)
  } catch {
    toast('A leitura em voz alta não está disponível neste navegador.')
  }
}

export function clock() {
  const now = new Date()
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
}

export function plural(count: number, one: string, many: string) {
  return `${count} ${count === 1 ? one : many}`
}

export function qtyLabel(med: Medicine, qty: number) {
  return plural(qty, med.form.toLowerCase(), `${med.form.toLowerCase()}s`)
}

export function daysLeft(med: Medicine) {
  return med.perDay ? Math.floor(med.stock / med.perDay) : 0
}

export function daysSummary(days: number[]) {
  if (days.length === 7) return 'Todos os dias'
  if (!days.length) return 'Nenhum dia selecionado'
  const names = [...days].sort().map((day, index) => (index ? DAY_NAMES[day].toLowerCase() : DAY_NAMES[day]))
  return names.length === 1 ? names[0] : `${names.slice(0, -1).join(', ')} e ${names[names.length - 1]}`
}

export function findMed(state: AppState, id: string) {
  return state.medicines.find((med) => med.id === id)
}

export type DoseStatus = 'taken' | 'missed' | 'upcoming'

export type DayEntry = { med: Medicine; qty: number; key: string; status: DoseStatus; takenAt?: string }

export type DaySlot = { slot: Slot; entries: DayEntry[]; past: boolean }

export function buildDay(state: AppState, day: number): DaySlot[] {
  return state.slots
    .filter((slot) => slot.days.includes(day))
    .sort((a, b) => a.time.localeCompare(b.time))
    .map((slot) => {
      const past = day < TODAY || slot.time <= NOW
      const entries = slot.items.flatMap((item) => {
        const med = findMed(state, item.medId)
        if (!med) return []
        const key = `${slot.id}:${med.id}`
        let takenAt: string | undefined
        if (day === TODAY) takenAt = state.today[key]
        else if (day < TODAY) takenAt = key in YESTERDAY ? YESTERDAY[key] ?? undefined : slot.time
        const status: DoseStatus = takenAt ? 'taken' : past ? 'missed' : 'upcoming'
        return [{ med, qty: item.qty, key, status, takenAt }]
      })
      return { slot, entries, past }
    })
    .filter((item) => item.entries.length)
}

export function missedToday(state: AppState) {
  return buildDay(state, TODAY).flatMap((day) => day.entries.filter((entry) => entry.status === 'missed').map((entry) => ({ ...entry, time: day.slot.time })))
}

export function currentProfile(state: AppState) {
  return state.profiles.find((profile) => profile.id === state.activeProfile) ?? state.profiles[0] ?? initialState.profiles[1]
}

export function uid(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}`
}

export function readImage(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}
