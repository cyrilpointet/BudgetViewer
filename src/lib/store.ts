import { useSyncExternalStore } from 'react'
import type { AppData } from './budget'
import { parseAppData, serializeAppData } from './serialization'

const STORAGE_KEY = 'budgetviewer:data'
const UNREADABLE_KEY = 'budgetviewer:data:unreadable'

interface State {
  data: AppData
  warning: string | null
}

let state = load()
const listeners = new Set<() => void>()

function load(): State {
  let raw: string | null = null
  try {
    raw = localStorage.getItem(STORAGE_KEY)
    return { data: raw === null ? { accounts: [], snapshot: null } : parseAppData(raw), warning: null }
  } catch {
    // Garde une copie : la prochaine sauvegarde écraserait les données illisibles
    try {
      if (raw !== null) localStorage.setItem(UNREADABLE_KEY, raw)
    } catch {
      // Stockage indisponible : l'avertissement ci-dessous suffit
    }
    return {
      data: { accounts: [], snapshot: null },
      warning: "Les données enregistrées n'ont pas pu être lues. Importez une sauvegarde si vous en avez une.",
    }
  }
}

function setState(next: State) {
  state = next
  listeners.forEach((listener) => listener())
}

export function updateData(change: (data: AppData) => AppData) {
  const data = change(state.data)
  let warning: string | null = null
  try {
    localStorage.setItem(STORAGE_KEY, serializeAppData(data))
  } catch {
    warning =
      "L'enregistrement a échoué : vos dernières modifications seront perdues à la fermeture. Exportez vos données."
  }
  setState({ data, warning })
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

// Reprend les modifications faites dans un autre onglet
window.addEventListener('storage', (event) => {
  if (event.key === STORAGE_KEY || event.key === null) setState(load())
})

export const useStore = () => useSyncExternalStore(subscribe, () => state)
