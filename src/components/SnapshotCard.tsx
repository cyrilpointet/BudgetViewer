import { useState, type SubmitEvent } from 'react'
import { formatAmount, formatGap, type AppData } from '../lib/budget'
import { formatDate } from '../lib/cycle'
import { compareToBudget, fromIsoDate, toIsoDate } from '../lib/snapshot'
import { updateData } from '../lib/store'
import { useToday } from '../lib/useToday'
import { Button, Field } from './ui'

const gapColor = (gap: number) => (gap < 0 ? 'text-red-700' : 'text-emerald-700')

const linkStyle =
  'cursor-pointer rounded-lg p-2 hover:underline focus-visible:outline-2 focus-visible:outline-emerald-700'

/** Saisie des soldes du jour et écart avec les soldes prévus. */
export function SnapshotCard({ data }: { data: AppData }) {
  const [editing, setEditing] = useState(false)
  if (editing) return <SnapshotForm data={data} onClose={() => setEditing(false)} />

  const { accounts, snapshot } = data
  const comparison = snapshot && compareToBudget(accounts, snapshot)

  if (!comparison || comparison.rows.length === 0) {
    return (
      <section className="flex items-center justify-between gap-3 rounded-xl bg-white p-4 shadow-sm">
        <p className="text-sm text-slate-600">Comparez vos soldes réels à votre budget.</p>
        <Button className="shrink-0" onClick={() => setEditing(true)}>
          Faire le point
        </Button>
      </section>
    )
  }

  const { rows, total } = comparison
  return (
    <section className="rounded-xl bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-semibold">Point du {formatDate(fromIsoDate(snapshot.date))}</h2>
        <div className="-mr-2 flex shrink-0 text-sm font-medium">
          <button
            type="button"
            aria-label="Refaire le point"
            className={`${linkStyle} text-emerald-700`}
            onClick={() => setEditing(true)}
          >
            Refaire
          </button>
          <button
            type="button"
            aria-label="Effacer le point"
            className={`${linkStyle} text-slate-600`}
            onClick={() => {
              if (window.confirm('Effacer le dernier point ? Les soldes saisis seront perdus.')) {
                updateData((current) => ({ ...current, snapshot: null }))
              }
            }}
          >
            Effacer
          </button>
        </div>
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-3">
        <div className={`rounded-lg p-3 ${total.gap < 0 ? 'bg-red-50' : 'bg-emerald-50'}`}>
          <dt className="text-xs text-slate-600">Écart</dt>
          <dd>
            <span className={`block text-xl font-semibold ${gapColor(total.gap)}`}>
              {formatGap(total.gap)}
            </span>
            <span className="block text-xs text-slate-600">par rapport au prévu</span>
          </dd>
        </div>
        <div className="rounded-lg bg-slate-100 p-3">
          <dt className="text-xs text-slate-600">Reste par jour</dt>
          <dd>
            <span className="block text-xl font-semibold">
              {formatAmount(total.actualDaily)}
            </span>
            <span className="block text-xs text-slate-600">
              au lieu de {formatAmount(total.plannedDaily)}
            </span>
          </dd>
        </div>
      </dl>

      {/* Avec un seul compte, la liste répéterait le total */}
      {accounts.length > 1 && (
        <ul className="mt-4 space-y-2 px-1 text-sm">
          {rows.map(({ account, gap }) => (
            <li key={account.id} className="flex justify-between gap-3">
              <span className="min-w-0 truncate text-slate-700">{account.name}</span>
              <span className={`shrink-0 tabular-nums ${gapColor(gap)}`}>{formatGap(gap)}</span>
            </li>
          ))}
        </ul>
      )}
      {rows.length < accounts.length && (
        <p className="mt-3 text-sm text-slate-600">
          Certains comptes n'ont pas encore de solde saisi.
        </p>
      )}
    </section>
  )
}

function SnapshotForm({ data, onClose }: { data: AppData; onClose: () => void }) {
  const { accounts, snapshot } = data
  const today = toIsoDate(useToday())
  // Le même jour, on corrige la saisie ; un autre jour, on repart de champs vides
  const previous = snapshot?.date === today ? snapshot.balances : {}

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const balances = Object.fromEntries(accounts.map(({ id }) => [id, Number(form.get(id))]))
    updateData((current) => ({ ...current, snapshot: { date: today, balances } }))
    onClose()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-xl bg-white p-4 shadow-sm">
      <h2 className="font-semibold">Soldes au {formatDate(fromIsoDate(today))}</h2>
      {accounts.map((account, index) => (
        // Pas d'inputMode : le clavier décimal d'iOS n'a pas de signe moins
        <Field
          key={account.id}
          label={`${account.name} (€)`}
          name={account.id}
          type="number"
          step="0.01"
          required
          autoFocus={index === 0}
          defaultValue={previous[account.id]}
        />
      ))}
      <div className="flex justify-end gap-2">
        <Button onClick={onClose}>Annuler</Button>
        <Button type="submit" variant="primary">
          Enregistrer
        </Button>
      </div>
    </form>
  )
}
