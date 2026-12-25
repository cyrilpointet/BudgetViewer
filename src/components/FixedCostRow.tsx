import type { FocusEvent, InputHTMLAttributes, KeyboardEvent } from 'react'
import { formatAmount, type FixedCost } from '../lib/budget'
import { formatDate } from '../lib/cycle'
import { Button } from './ui'

interface Props {
  cost: FixedCost
  /** Date de prélèvement dans le mois budgétaire en cours */
  date: Date
  past: boolean
  editing: boolean
  onEdit: () => void
  onClose: () => void
  onChange: (values: Partial<Omit<FixedCost, 'id'>>) => void
  onDelete: () => void
}

/** Ligne éditable au clic : chaque champ est enregistré quand on le quitte ou avec Entrée. */
export function FixedCostRow({ cost, date, past, editing, onEdit, onClose, onChange, onDelete }: Props) {
  /** Rétablit la valeur enregistrée si la saisie est invalide. */
  function save(event: FocusEvent<HTMLInputElement>, field: 'name' | 'amount' | 'day') {
    const input = event.currentTarget
    const value = field === 'name' ? input.value.trim() : Number(input.value)
    if (!input.checkValidity()) {
      input.value = String(cost[field])
    } else if (value !== cost[field]) {
      onChange({ [field]: value })
    }
  }

  function closeOnEnter(event: KeyboardEvent<HTMLInputElement>) {
    // Une saisie invalide affiche son erreur et laisse la ligne ouverte
    if (event.key !== 'Enter' || !event.currentTarget.reportValidity()) return
    event.currentTarget.blur()
    onClose()
  }

  if (!editing) {
    return (
      <li>
        <button
          type="button"
          className={`flex w-full cursor-pointer items-center gap-3 rounded-lg px-2 py-3 text-left hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-emerald-700 ${past ? 'text-slate-500' : 'text-slate-900'}`}
          onClick={onEdit}
        >
          <span className="min-w-0 flex-1">
            <span className="block truncate">{cost.name}</span>
            <span className="text-sm">
              {past && <span aria-hidden="true">✓ </span>}
              {formatDate(date)}
            </span>
          </span>
          <span className="tabular-nums">{formatAmount(cost.amount)}</span>
          <span aria-hidden="true" className="text-slate-400">
            ✎
          </span>
        </button>
      </li>
    )
  }

  return (
    <li className="space-y-3 rounded-lg bg-slate-50 px-2 py-3">
      <div className="flex flex-wrap items-center gap-2">
        <RowInput
          aria-label={`Nom de ${cost.name}`}
          className="w-full sm:w-auto sm:flex-1"
          pattern=".*\S.*"
          defaultValue={cost.name}
          onKeyDown={closeOnEnter}
          onBlur={(event) => save(event, 'name')}
        />
        <RowInput
          aria-label={`Montant de ${cost.name} en euros`}
          className="w-28 text-right"
          type="number"
          inputMode="decimal"
          autoFocus
          min="0"
          step="0.01"
          defaultValue={cost.amount}
          onKeyDown={closeOnEnter}
          onBlur={(event) => save(event, 'amount')}
        />
        <span className="text-sm text-slate-600">€, le</span>
        <RowInput
          aria-label={`Jour de prélèvement de ${cost.name}`}
          className="w-16 text-right"
          type="number"
          inputMode="numeric"
          min="1"
          max="31"
          step="1"
          defaultValue={cost.day}
          onKeyDown={closeOnEnter}
          onBlur={(event) => save(event, 'day')}
        />
      </div>
      <div className="flex justify-between">
        <Button variant="danger" onClick={onDelete}>
          Supprimer
        </Button>
        <Button variant="primary" onClick={onClose}>
          Terminer
        </Button>
      </div>
    </li>
  )
}

function RowInput({ className = '', ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      required
      autoComplete="off"
      className={`rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-base invalid:border-red-600 focus:outline-2 focus:outline-emerald-700 ${className}`}
      {...props}
    />
  )
}
