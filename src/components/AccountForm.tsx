import type { SubmitEvent } from 'react'
import type { BankAccount } from '../lib/budget'
import { AmountField, Button, DayField, NameField } from './ui'

export type AccountValues = Pick<BankAccount, 'name' | 'income' | 'overdraft'>

interface Props {
  account?: BankAccount
  onSubmit: (values: AccountValues) => void
  onCancel?: () => void
}

export function AccountForm({ account, onSubmit, onCancel }: Props) {
  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    onSubmit({
      name: String(form.get('name')).trim(),
      income: { amount: Number(form.get('income')), day: Number(form.get('day')) },
      overdraft: Number(form.get('overdraft')),
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-xl bg-white p-4 shadow-sm">
      <h2 className="font-semibold">{account ? 'Modifier le compte' : 'Nouveau compte'}</h2>
      <NameField label="Nom du compte" name="name" defaultValue={account?.name} />
      <div className="grid grid-cols-2 gap-3">
        <AmountField label="Revenu (€)" name="income" defaultValue={account?.income.amount} />
        <DayField label="Versé le (jour)" name="day" defaultValue={account?.income.day} />
      </div>
      <AmountField
        label="Découvert autorisé (€)"
        name="overdraft"
        defaultValue={account?.overdraft ?? 0}
      />
      <div className="flex justify-end gap-2">
        {onCancel && <Button onClick={onCancel}>Annuler</Button>}
        <Button type="submit" variant="primary">
          Enregistrer
        </Button>
      </div>
    </form>
  )
}
