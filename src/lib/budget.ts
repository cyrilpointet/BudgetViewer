export interface FixedCost {
  id: string
  name: string
  amount: number
  /** Jour du mois, de 1 à 31 */
  day: number
}

export interface BankAccount {
  id: string
  name: string
  income: { amount: number; day: number }
  /** Découvert autorisé : hors du reste à vivre, mais point de départ des soldes réels */
  overdraft: number
  fixedCosts: FixedCost[]
}

/** Soldes réels saisis par l'utilisateur à une date donnée. */
export interface Snapshot {
  /** AAAA-MM-JJ */
  date: string
  /** Solde par identifiant de compte */
  balances: Record<string, number>
}

export interface AppData {
  accounts: BankAccount[]
  snapshot: Snapshot | null
}

export const DAYS_PER_MONTH = 31

/** Évite les erreurs d'arrondi des décimaux (0.1 + 0.2). */
export const roundToCents = (amount: number) => Math.round(amount * 100) / 100

/** Totaux mensuels d'un ou plusieurs comptes. */
export function summarize(accounts: BankAccount[]) {
  const income = roundToCents(accounts.reduce((sum, account) => sum + account.income.amount, 0))
  const fixedCosts = roundToCents(
    accounts.flatMap((account) => account.fixedCosts).reduce((sum, cost) => sum + cost.amount, 0),
  )
  const remaining = roundToCents(income - fixedCosts)
  return { income, fixedCosts, remaining, daily: roundToCents(remaining / DAYS_PER_MONTH) }
}

const euros = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' })
export const formatAmount = (amount: number) => euros.format(amount)

const signedEuros = new Intl.NumberFormat('fr-FR', {
  style: 'currency',
  currency: 'EUR',
  signDisplay: 'exceptZero',
})
export const formatGap = (amount: number) => signedEuros.format(amount)

export const formatDay = (day: number) => (day === 1 ? 'le 1er' : `le ${day}`)
