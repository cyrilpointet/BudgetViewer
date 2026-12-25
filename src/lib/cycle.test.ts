import { expect, test } from 'vitest'
import { cycleStart, dateInCycle, nextCosts } from './cycle'

const date = (year: number, month: number, day: number) => new Date(year, month - 1, day)
const noon = (year: number, month: number, day: number) => new Date(year, month - 1, day, 12)

test('le mois budgétaire commence au dernier versement', () => {
  expect(cycleStart(28, noon(2027, 1, 10))).toEqual(date(2026, 12, 28))
  expect(cycleStart(28, noon(2027, 1, 28))).toEqual(date(2027, 1, 28))
  expect(cycleStart(1, noon(2027, 1, 10))).toEqual(date(2027, 1, 1))
})

test('les frais se placent entre deux versements', () => {
  const today = noon(2027, 1, 10)
  expect(dateInCycle(28, 28, today)).toEqual(date(2026, 12, 28))
  expect(dateInCycle(30, 28, today)).toEqual(date(2026, 12, 30))
  expect(dateInCycle(5, 28, today)).toEqual(date(2027, 1, 5))
  expect(dateInCycle(27, 28, today)).toEqual(date(2027, 1, 27))
})

test('les mois courts utilisent leur dernier jour', () => {
  expect(cycleStart(31, noon(2027, 2, 28))).toEqual(date(2027, 2, 28))
  expect(dateInCycle(30, 31, noon(2027, 3, 5))).toEqual(date(2027, 3, 30))
  expect(dateInCycle(31, 5, noon(2027, 2, 10))).toEqual(date(2027, 2, 28))
})

test('les prochains frais commencent demain et regroupent ceux du même jour', () => {
  const costs = [5, 10, 12, 12].map((day, id) => ({ id: `${id}`, name: `${id}`, amount: 1, day }))
  const next = (today: Date) => nextCosts(costs, today).map(({ cost, date }) => [cost.id, date])

  expect(next(noon(2027, 1, 10))).toEqual([
    ['2', date(2027, 1, 12)],
    ['3', date(2027, 1, 12)],
  ])
  expect(next(noon(2026, 12, 20))).toEqual([['0', date(2027, 1, 5)]])
  expect(nextCosts([], noon(2027, 1, 10))).toEqual([])
})
