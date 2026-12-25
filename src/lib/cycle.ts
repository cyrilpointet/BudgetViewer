import type { FixedCost } from './budget'

/** Date du jour donné dans le mois. Un 31 tombe le dernier jour des mois plus courts. */
function dateInMonth(year: number, month: number, day: number): Date {
  const lastDay = new Date(year, month + 1, 0).getDate()
  return new Date(year, month, Math.min(day, lastDay))
}

/** Dernier versement du revenu : début du mois budgétaire en cours. */
export function cycleStart(incomeDay: number, today: Date): Date {
  const thisMonth = dateInMonth(today.getFullYear(), today.getMonth(), incomeDay)
  return thisMonth <= today
    ? thisMonth
    : dateInMonth(today.getFullYear(), today.getMonth() - 1, incomeDay)
}

/** Date de prélèvement d'un frais dans le mois budgétaire en cours. */
export function dateInCycle(day: number, incomeDay: number, today: Date): Date {
  const start = cycleStart(incomeDay, today)
  const monthOffset = day >= incomeDay ? 0 : 1
  return dateInMonth(start.getFullYear(), start.getMonth() + monthOffset, day)
}

/** Prochaine occurrence d'un jour du mois, à partir de demain : celle du jour est déjà passée. */
export function nextDate(day: number, today: Date): Date {
  const thisMonth = dateInMonth(today.getFullYear(), today.getMonth(), day)
  return thisMonth > today
    ? thisMonth
    : dateInMonth(today.getFullYear(), today.getMonth() + 1, day)
}

/** Prochains frais prélevés. Plusieurs s'ils tombent le même jour. */
export function nextCosts(costs: FixedCost[], today: Date) {
  const upcoming = costs.map((cost) => ({ cost, date: nextDate(cost.day, today) }))
  const earliest = Math.min(...upcoming.map(({ date }) => date.getTime()))
  return upcoming.filter(({ date }) => date.getTime() === earliest)
}

const shortDate = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' })
export const formatDate = (date: Date) => shortDate.format(date)
