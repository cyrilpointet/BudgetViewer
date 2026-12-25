import { roundToCents, type AppData, type BankAccount, type FixedCost, type Snapshot } from './budget'
import { fromIsoDate, toIsoDate } from './snapshot'

const FORMAT_VERSION = 1

/** Erreur dont le message peut être montré tel quel à l'utilisateur. */
export class InvalidDataError extends Error {}

export const serializeAppData = (data: AppData) =>
  JSON.stringify({ version: FORMAT_VERSION, ...data }, null, 2)

export const serializeFixedCosts = (costs: FixedCost[]) =>
  JSON.stringify(
    {
      version: FORMAT_VERSION,
      fixedCosts: costs.map(({ name, amount, day }) => ({ name, amount, day })),
    },
    null,
    2,
  )

export function parseAppData(json: string): AppData {
  const file = parseFile(json)
  if (!Array.isArray(file.accounts)) {
    throw new InvalidDataError("Ce fichier n'est pas une sauvegarde complète de BudgetViewer.")
  }
  return {
    accounts: withUniqueIds(file.accounts.map(parseAccount)),
    snapshot: parseSnapshot(file.snapshot),
  }
}

export function parseFixedCosts(json: string): FixedCost[] {
  const file = parseFile(json)
  if (!Array.isArray(file.fixedCosts)) {
    throw new InvalidDataError("Ce fichier n'est pas une liste de frais fixes.")
  }
  return parseCostList(file.fixedCosts, '')
}

function parseFile(json: string): Record<string, unknown> {
  let value: unknown
  try {
    value = JSON.parse(json)
  } catch {
    throw new InvalidDataError("Ce fichier n'est pas un JSON valide.")
  }
  const file = parseObject(value, 'Le contenu du fichier')
  if (file.version !== FORMAT_VERSION) {
    throw new InvalidDataError("Le format de ce fichier n'est pas pris en charge.")
  }
  return file
}

function parseAccount(value: unknown, index: number): BankAccount {
  const label = `Compte n°${index + 1}`
  const account = parseObject(value, label)
  const income = parseObject(account.income, `${label} : le revenu`)
  if (!Array.isArray(account.fixedCosts)) {
    throw new InvalidDataError(`${label} : la liste des frais fixes est absente.`)
  }
  return {
    id: parseId(account.id),
    name: parseName(account.name, label),
    income: {
      amount: parseAmount(income.amount, `${label}, revenu`),
      day: parseDay(income.day, `${label}, revenu`),
    },
    overdraft: parseAmount(account.overdraft, `${label}, découvert`),
    fixedCosts: parseCostList(account.fixedCosts, `${label}, `),
  }
}

function parseSnapshot(value: unknown): Snapshot | null {
  // Absent des sauvegardes antérieures à cette fonction
  if (value === undefined || value === null) return null
  const { date, balances } = parseObject(value, 'Le dernier point')
  if (typeof date !== 'string' || toIsoDate(fromIsoDate(date)) !== date) {
    throw new InvalidDataError('Dernier point : la date est invalide.')
  }
  const entries = Object.entries(parseObject(balances, 'Dernier point : la liste des soldes'))
  return {
    date,
    balances: Object.fromEntries(
      entries.map(([id, amount]) => {
        if (typeof amount !== 'number' || !Number.isFinite(amount)) {
          throw new InvalidDataError('Dernier point : un solde est invalide.')
        }
        return [id, roundToCents(amount)]
      }),
    ),
  }
}

function parseCostList(values: unknown[], prefix: string): FixedCost[] {
  return withUniqueIds(
    values.map((value, index) => {
      const label = `${prefix}frais n°${index + 1}`
      const cost = parseObject(value, label)
      return {
        id: parseId(cost.id),
        name: parseName(cost.name, label),
        amount: parseAmount(cost.amount, label),
        day: parseDay(cost.day, label),
      }
    }),
  )
}

function parseObject(value: unknown, label: string): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new InvalidDataError(`${label} est invalide.`)
  }
  return value as Record<string, unknown>
}

const parseId = (value: unknown) =>
  typeof value === 'string' && value ? value : crypto.randomUUID()

function parseName(value: unknown, label: string): string {
  if (typeof value !== 'string' || !value.trim()) {
    throw new InvalidDataError(`${label} : le nom est absent.`)
  }
  return value.trim()
}

function parseAmount(value: unknown, label: string): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    throw new InvalidDataError(`${label} : le montant doit être un nombre positif.`)
  }
  return roundToCents(value)
}

function parseDay(value: unknown, label: string): number {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 1 || value > 31) {
    throw new InvalidDataError(`${label} : le jour doit être compris entre 1 et 31.`)
  }
  return value
}

function withUniqueIds<T extends { id: string }>(items: T[]): T[] {
  const seen = new Set<string>()
  return items.map((item) => {
    const id = seen.has(item.id) ? crypto.randomUUID() : item.id
    seen.add(id)
    return { ...item, id }
  })
}
