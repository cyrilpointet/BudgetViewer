import type { SubmitEvent } from 'react'
import type { FixedCost } from '../lib/budget'
import { AmountField, Button, DayField, NameField } from './ui'

interface Props {
  onSubmit: (values: Omit<FixedCost, 'id'>) => void
  onCancel: () => void
}

export function FixedCostForm({ onSubmit, onCancel }: Props) {
  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    onSubmit({
      name: String(form.get('name')).trim(),
      amount: Number(form.get('amount')),
      day: Number(form.get('day')),
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 rounded-lg bg-slate-50 p-3">
      <NameField label="Nom du frais" name="name" autoFocus />
      <div className="grid grid-cols-2 gap-3">
        <AmountField label="Montant (€)" name="amount" />
        <DayField label="Prélevé le (jour)" name="day" />
      </div>
      <div className="flex justify-end gap-2">
        <Button onClick={onCancel}>Annuler</Button>
        <Button type="submit" variant="primary">
          Ajouter
        </Button>
      </div>
    </form>
  )
}
