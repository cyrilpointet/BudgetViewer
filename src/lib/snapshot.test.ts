import { expect, test } from 'vitest'
import type { BankAccount } from './budget'
import { actualDailyBudget, compareToBudget, expectedBalance, fromIsoDate, toIsoDate } from './snapshot'

const account: BankAccount = {
  id: 'a',
  name: 'Courant',
  income: { amount: 2000, day: 28 },
  overdraft: 0,
  fixedCosts: [
    { id: '1', name: 'Loyer', amount: 860, day: 5 },
    { id: '2', name: 'Internet', amount: 40, day: 12 },
  ],
}

test('le solde prévu déduit les frais passés et le budget des jours écoulés', () => {
  // 10 janvier : 14e jour depuis le 28 décembre, seul le loyer est passé
  expect(expectedBalance(account, new Date(2027, 0, 10, 23))).toBe(643.23)
  expect(expectedBalance(account, new Date(2026, 11, 28))).toBe(1964.52)
  // Dernier jour d'un mois de 31 jours : tout le budget est consommé
  expect(expectedBalance(account, new Date(2027, 0, 27))).toBe(0)
})

test("le changement d'heure ne décale pas les jours écoulés", () => {
  // Du 28 mars au 10 avril 2027 : 14 jours
  expect(expectedBalance(account, new Date(2027, 3, 10))).toBe(643.23)
})

test('un reste à vivre négatif ne crée pas de budget quotidien', () => {
  const poor = { ...account, income: { amount: 500, day: 28 } }
  expect(expectedBalance(poor, new Date(2027, 0, 27))).toBe(-400)
})

test('le reste à vivre réel répartit le solde disponible sur les jours restants', () => {
  // 10 janvier : 40 € à venir, 17 jours du 11 au 27 janvier
  const date = new Date(2027, 0, 10, 23)
  expect(actualDailyBudget(account, 700, date)).toBe(38.82)
  expect(actualDailyBudget(account, 0, date)).toBe(-2.35)
  // Avec un solde conforme au prévu, on retrouve la moyenne prévue
  expect(actualDailyBudget(account, 643.23, date)).toBe(35.48)
  // Veille du versement, puis jour du versement
  expect(actualDailyBudget(account, 50, new Date(2027, 0, 27))).toBe(50)
  expect(actualDailyBudget(account, 2000, new Date(2027, 0, 28))).toBe(36.67)
})

test("l'écart ne porte que sur les comptes dont le solde est saisi", () => {
  const snapshot = { date: '2027-01-10', balances: { a: 700, supprime: 50 } }
  const { rows, total } = compareToBudget([account, { ...account, id: 'b' }], snapshot)
  expect(rows).toHaveLength(1)
  expect(total).toEqual({ gap: 56.77, actualDaily: 38.82, plannedDaily: 35.48 })
})

test('les dates restent dans le fuseau local', () => {
  expect(toIsoDate(new Date(2027, 0, 5, 0, 30))).toBe('2027-01-05')
  expect(fromIsoDate('2027-01-05')).toEqual(new Date(2027, 0, 5))
})

test('le reste par jour total ne descend pas sous 0', () => {
  const other = { ...account, id: 'b' }
  const total = (a: number, b: number) =>
    compareToBudget([account, other], { date: '2027-01-10', balances: { a, b } }).total.actualDaily
  expect(total(0, 0)).toBe(0)
  // Le déficit d'un compte réduit le reste de l'autre : 38,82 - 2,35
  expect(total(700, 0)).toBe(36.47)
})

test('le compte part du bas de son découvert autorisé', () => {
  const simple = {
    ...account,
    income: { amount: 2800, day: 26 },
    overdraft: 2000,
    fixedCosts: [],
  }
  const snapshot = { date: '2026-12-27', balances: { a: 700 } }
  // -2000 + 2800 = 800 après versement, 700 le lendemain : 100 € dépensés pour 180,65 € prévus
  expect(compareToBudget([simple], snapshot).total.gap).toBe(80.65)
})
