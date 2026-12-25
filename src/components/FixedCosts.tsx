import { useState } from 'react'
import { formatAmount, summarize, type BankAccount, type FixedCost } from '../lib/budget'
import { downloadJson, readJsonFile } from '../lib/files'
import { cycleStart, dateInCycle, formatDate } from '../lib/cycle'
import { parseFixedCosts, serializeFixedCosts } from '../lib/serialization'
import { useToday } from '../lib/useToday'
import { FixedCostForm } from './FixedCostForm'
import { FixedCostRow } from './FixedCostRow'
import { Button, ImportButton } from './ui'

interface Props {
  account: BankAccount
  onChange: (change: (costs: FixedCost[]) => FixedCost[]) => void
}

export function FixedCosts({ account, onChange }: Props) {
  const [adding, setAdding] = useState(false)
  /** Ligne ouverte. Elle garde sa place dans la liste jusqu'à sa fermeture, même si son jour change. */
  const [editing, setEditing] = useState<Pick<FixedCost, 'id' | 'day'> | null>(null)
  const today = useToday()
  const incomeDay = account.income.day
  const costs = account.fixedCosts
    .map((cost) => ({
      cost,
      date: dateInCycle(cost.id === editing?.id ? editing.day : cost.day, incomeDay, today),
    }))
    .toSorted((a, b) => a.date.getTime() - b.date.getTime())
  const groups = [
    { title: 'Passés', past: true, items: costs.filter(({ date }) => date <= today) },
    { title: 'À venir', past: false, items: costs.filter(({ date }) => date > today) },
  ].filter(({ items }) => items.length > 0)

  async function handleImport(file: File) {
    const imported = await readJsonFile(file, parseFixedCosts)
    if (!imported) return
    const question = `Remplacer les frais fixes de « ${account.name} » par les ${imported.length} frais du fichier ?`
    if (account.fixedCosts.length > 0 && !window.confirm(question)) return
    setAdding(false)
    onChange(() => imported)
  }

  return (
    <section className="space-y-3 rounded-xl bg-white p-4 shadow-sm">
      <div className="flex items-baseline justify-between">
        <h2 className="font-semibold">Frais fixes</h2>
        <span className="text-sm text-slate-600">Total : {formatAmount(summarize([account]).fixedCosts)}</span>
      </div>

      {costs.length === 0 && !adding && (
        <p className="text-sm text-slate-600">Aucun frais fixe pour ce compte.</p>
      )}

      {costs.length > 0 && (
        <p className="text-sm text-slate-600">
          Depuis le versement du {formatDate(cycleStart(incomeDay, today))}
        </p>
      )}
      {groups.map(({ title, past, items }) => (
        <div key={title}>
          <h3 className="px-2 text-sm font-semibold text-slate-700">{title}</h3>
          <ul className="divide-y divide-slate-100">
            {items.map(({ cost, date }) => (
              <FixedCostRow
                key={cost.id}
                cost={cost}
                date={date}
                past={past}
                editing={cost.id === editing?.id}
                onEdit={() => setEditing({ id: cost.id, day: cost.day })}
                onClose={() => setEditing(null)}
                onChange={(values) =>
                  onChange((all) => all.map((c) => (c.id === cost.id ? { ...c, ...values } : c)))
                }
                onDelete={() => {
                  if (window.confirm(`Supprimer « ${cost.name} » ?`)) {
                    onChange((all) => all.filter((c) => c.id !== cost.id))
                  }
                }}
              />
            ))}
          </ul>
        </div>
      ))}

      {adding && (
        <FixedCostForm
          onCancel={() => setAdding(false)}
          onSubmit={(values) => {
            onChange((all) => [...all, { id: crypto.randomUUID(), ...values }])
            setAdding(false)
          }}
        />
      )}

      <div className="flex flex-wrap gap-2">
        {!adding && (
          <Button variant="primary" onClick={() => setAdding(true)}>
            Ajouter un frais
          </Button>
        )}
        <ImportButton label="Importer la liste" onFile={(file) => void handleImport(file)} />
        {costs.length > 0 && (
          <Button onClick={() => downloadJson('frais-fixes.json', serializeFixedCosts(costs.map(({ cost }) => cost)))}>
            Exporter la liste
          </Button>
        )}
      </div>
    </section>
  )
}
