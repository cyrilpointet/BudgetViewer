import { expect, test } from 'vitest'
import { summarize, type BankAccount } from './budget'
import { parseAppData, parseFixedCosts, serializeAppData, serializeFixedCosts } from './serialization'

const account: BankAccount = {
  id: 'a',
  name: 'Courant',
  income: { amount: 2000, day: 28 },
  overdraft: 500,
  fixedCosts: [
    { id: '1', name: 'Loyer', amount: 800.1, day: 5 },
    { id: '2', name: 'Internet', amount: 30.2, day: 12 },
  ],
}

test('le reste à vivre ignore le découvert', () => {
  expect(summarize([account])).toEqual({
    income: 2000,
    fixedCosts: 830.3,
    remaining: 1169.7,
    daily: 37.73,
  })
})

test('le reste à vivre peut être négatif', () => {
  expect(summarize([{ ...account, income: { amount: 0, day: 1 } }]).remaining).toBe(-830.3)
})

test('la synthèse additionne tous les comptes', () => {
  const joint = { ...account, id: 'b', income: { amount: 500, day: 1 }, fixedCosts: [] }
  expect(summarize([account, joint])).toEqual({
    income: 2500,
    fixedCosts: 830.3,
    remaining: 1669.7,
    daily: 53.86,
  })
  expect(summarize([]).remaining).toBe(0)
})

test("l'export complet se réimporte à l'identique", () => {
  const data = {
    accounts: [account],
    snapshot: { date: '2027-01-10', balances: { a: -12.5 } },
  }
  expect(parseAppData(serializeAppData(data))).toEqual(data)
})

test("l'export des frais fixes se réimporte", () => {
  expect(parseFixedCosts(serializeFixedCosts(account.fixedCosts))).toMatchObject([
    { name: 'Loyer', amount: 800.1, day: 5 },
    { name: 'Internet', amount: 30.2, day: 12 },
  ])
})

test('une sauvegarde sans point reste lisible', () => {
  expect(parseAppData('{"version":1,"accounts":[]}')).toEqual({ accounts: [], snapshot: null })
})

test('un point invalide est refusé', () => {
  const file = (snapshot: object) => JSON.stringify({ version: 1, accounts: [], snapshot })
  expect(() => parseAppData(file({ date: '2027-02-31', balances: {} }))).toThrow('date')
  expect(() => parseAppData(file({ date: 'oups', balances: {} }))).toThrow('date')
  expect(() => parseAppData(file({ date: '2027-01-10', balances: { a: '1' } }))).toThrow('solde')
})

test('les fichiers invalides sont refusés', () => {
  const cost = (values: object) =>
    JSON.stringify({ version: 1, fixedCosts: [{ name: 'Loyer', amount: 1, day: 1, ...values }] })
  expect(() => parseFixedCosts('oups')).toThrow('JSON valide')
  expect(() => parseFixedCosts(serializeAppData({ accounts: [], snapshot: null }))).toThrow('liste de frais fixes')
  expect(() => parseAppData(serializeFixedCosts([]))).toThrow('sauvegarde complète')
  expect(() => parseFixedCosts('{"version":2,"fixedCosts":[]}')).toThrow('pris en charge')
  expect(() => parseFixedCosts(cost({ day: 32 }))).toThrow('entre 1 et 31')
  expect(() => parseFixedCosts(cost({ amount: '12' }))).toThrow('nombre positif')
  expect(() => parseFixedCosts(cost({ name: ' ' }))).toThrow('nom est absent')
})

test('les identifiants en double sont remplacés', () => {
  const { accounts } = parseAppData(serializeAppData({ accounts: [account, account], snapshot: null }))
  expect(accounts[0].id).not.toBe(accounts[1].id)
})
