import { formatAmount, roundToCents, type BankAccount } from '../lib/budget'
import { formatDate, nextCosts } from '../lib/cycle'
import { useToday } from '../lib/useToday'

/** Prochain prélèvement d'un compte, en pied de carte. Des `span`, car la carte entière est un lien. */
export function NextCostFooter({ account }: { account: BankAccount }) {
  const next = nextCosts(account.fixedCosts, useToday())
  if (next.length === 0) return null
  const amount = roundToCents(next.reduce((sum, { cost }) => sum + cost.amount, 0))

  return (
    <span className="mt-3 block border-t border-slate-100 pt-3 text-sm">
      <span className="block text-xs text-slate-500">Prochain prélèvement</span>
      <span className="mt-0.5 flex justify-between gap-3 text-slate-700">
        <span className="flex min-w-0 gap-2">
          <span className="truncate">{next.map(({ cost }) => cost.name).join(', ')}</span>
          <span className="shrink-0 text-slate-500">{formatDate(next[0].date)}</span>
        </span>
        <span className="shrink-0 tabular-nums">{formatAmount(amount)}</span>
      </span>
    </span>
  )
}
