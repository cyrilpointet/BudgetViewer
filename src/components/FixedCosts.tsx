import { useState } from 'react'
import { formatAmount, summarize, type BankAccount, type FixedCost } from '../lib/budget'
import { downloadJson, readJsonFile } from '../lib/files'
import { parseFixedCosts, serializeFixedCosts } from '../lib/serialization'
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
  const sortDay = (cost: FixedCost) => (cost.id === editing?.id ? editing.day : cost.day)
  const costs = account.fixedCosts.toSorted((a, b) => sortDay(a) - sortDay(b))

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

      <ul className="divide-y divide-slate-100">
        {costs.map((cost) => (
          <FixedCostRow
            key={cost.id}
            cost={cost}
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
          <Button onClick={() => downloadJson('frais-fixes.json', serializeFixedCosts(costs))}>
            Exporter la liste
          </Button>
        )}
      </div>
    </section>
  )
}
