import {
  DAYS_PER_MONTH,
  roundToCents,
  summarize,
  type BankAccount,
  type Snapshot,
} from './budget'
import { cycleStart, dateInCycle, nextDate } from './cycle'

const MS_PER_DAY = 24 * 60 * 60 * 1000

/** Date locale au format AAAA-MM-JJ (`toISOString` donnerait la date UTC). */
export function toIsoDate(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function fromIsoDate(iso: string): Date {
  const [year, month, day] = iso.split('-').map(Number)
  return new Date(year, month - 1, day)
}

const startOfDay = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate())

/** Nombre de jours entre deux minuits. L'arrondi absorbe les changements d'heure. */
const daysBetween = (from: Date, to: Date) =>
  Math.round((to.getTime() - from.getTime()) / MS_PER_DAY)

/** Total des frais déjà passés à cette date dans le mois budgétaire en cours. */
const pastCosts = (account: BankAccount, date: Date) =>
  account.fixedCosts
    .filter((cost) => dateInCycle(cost.day, account.income.day, date) <= date)
    .reduce((sum, cost) => sum + cost.amount, 0)

/**
 * Solde prévu en fin de journée, pour un compte parti de 0 : revenu, moins les frais passés, moins le budget
 * quotidien des jours écoulés depuis le versement (jour du versement compris).
 */
export function expectedBalance(account: BankAccount, date: Date): number {
  const elapsedDays = daysBetween(cycleStart(account.income.day, date), startOfDay(date)) + 1
  // Un reste à vivre négatif ne donne aucun budget quotidien
  const spendable = Math.max(0, summarize([account]).remaining)
  return roundToCents(
    account.income.amount -
      pastCosts(account, date) -
      (spendable * elapsedDays) / DAYS_PER_MONTH,
  )
}

/**
 * Budget quotidien réellement disponible, de demain à la veille du prochain versement :
 * solde réel, moins les frais encore à venir, réparti sur les jours restants.
 */
export function actualDailyBudget(account: BankAccount, balance: number, date: Date): number {
  const upcomingCosts = summarize([account]).fixedCosts - pastCosts(account, date)
  const daysLeft = daysBetween(startOfDay(date), nextDate(account.income.day, date)) - 1
  // La veille du versement, il ne reste que la journée en cours
  return roundToCents((balance - upcomingCosts) / Math.max(1, daysLeft))
}

/**
 * Compare le réel au prévu pour chaque compte dont le solde a été saisi.
 * Chaque compte est supposé partir du bas de son découvert autorisé avant le versement :
 * avec 500 € de découvert, un solde de -450 € laisse 50 € disponibles.
 */
export function compareToBudget(accounts: BankAccount[], snapshot: Snapshot) {
  const date = fromIsoDate(snapshot.date)
  const rows = accounts
    .filter(({ id }) => Object.hasOwn(snapshot.balances, id))
    .map((account) => {
      const actual = snapshot.balances[account.id] + account.overdraft
      return {
        account,
        gap: roundToCents(actual - expectedBalance(account, date)),
        actualDaily: actualDailyBudget(account, actual, date),
      }
    })
  const sum = (key: 'gap' | 'actualDaily') =>
    roundToCents(rows.reduce((total, row) => total + row[key], 0))
  return {
    rows,
    total: {
      gap: sum('gap'),
      // Un compte en déficit réduit le total, qui s'arrête à 0
      actualDaily: Math.max(0, sum('actualDaily')),
      // Même calcul que la synthèse, pour ne pas additionner des arrondis
      plannedDaily: summarize(rows.map(({ account }) => account)).daily,
    },
  }
}
