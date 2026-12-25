import { useState } from 'react'
import { formatAmount, formatDay, type BankAccount } from '../lib/budget'
import { AccountForm } from './AccountForm'
import { FixedCosts } from './FixedCosts'
import { RemainingCard } from './RemainingCard'
import { Button } from './ui'

interface Props {
  account: BankAccount
  onChange: (change: (account: BankAccount) => BankAccount) => void
  onDelete: () => void
}

export function AccountView({ account, onChange, onDelete }: Props) {
  const [editing, setEditing] = useState(false)

  return (
    <div className="space-y-4">
      <RemainingCard title="Reste à vivre" accounts={[account]} />

      {editing ? (
        <AccountForm
          account={account}
          onCancel={() => setEditing(false)}
          onSubmit={(values) => {
            onChange((current) => ({ ...current, ...values }))
            setEditing(false)
          }}
        />
      ) : (
        <section className="space-y-3 rounded-xl bg-white p-4 shadow-sm">
          <h2 className="font-semibold break-words">{account.name}</h2>
          <dl className="space-y-1">
            <div className="flex justify-between gap-3">
              <dt className="text-slate-600">Revenu, {formatDay(account.income.day)} du mois</dt>
              <dd className="tabular-nums">{formatAmount(account.income.amount)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-slate-600">Découvert autorisé</dt>
              <dd className="tabular-nums">{formatAmount(account.overdraft)}</dd>
            </div>
          </dl>
          <div className="flex gap-2">
            <Button onClick={() => setEditing(true)}>Modifier</Button>
            <Button
              variant="danger"
              onClick={() => {
                if (window.confirm(`Supprimer le compte « ${account.name} » et ses frais fixes ?`)) {
                  onDelete()
                }
              }}
            >
              Supprimer
            </Button>
          </div>
        </section>
      )}

      <FixedCosts
        account={account}
        onChange={(change) =>
          onChange((current) => ({ ...current, fixedCosts: change(current.fixedCosts) }))
        }
      />
    </div>
  )
}
