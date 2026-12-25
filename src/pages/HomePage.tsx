import { Link } from '@tanstack/react-router'
import { Backup } from '../components/Backup'
import { NextCostFooter } from '../components/NextCostFooter'
import { RemainingCard } from '../components/RemainingCard'
import { SnapshotCard } from '../components/SnapshotCard'
import { formatAmount, summarize } from '../lib/budget'
import { useStore } from '../lib/store'

export function HomePage() {
  const { data } = useStore()
  const { accounts } = data
  const total = summarize(accounts)

  return (
    <>
      {accounts.length > 0 && (
        <>
          <RemainingCard title="Reste à vivre, tous comptes" accounts={accounts} />
          <dl className="grid grid-cols-2 gap-4">
            <div className="rounded-xl bg-white p-4 shadow-sm">
              <dt className="text-sm text-slate-600">Revenus</dt>
              <dd className="text-lg font-semibold">{formatAmount(total.income)}</dd>
            </div>
            <div className="rounded-xl bg-white p-4 shadow-sm">
              <dt className="text-sm text-slate-600">Frais fixes</dt>
              <dd className="text-lg font-semibold">{formatAmount(total.fixedCosts)}</dd>
            </div>
          </dl>
          <SnapshotCard data={data} />
        </>
      )}

      <section className="space-y-3">
        <h2 className="font-semibold">Comptes</h2>
        {accounts.length === 0 && (
          <p className="text-slate-600">Ajoutez un premier compte pour calculer votre reste à vivre.</p>
        )}
        <ul className="space-y-3">
          {accounts.map((account) => {
            const { remaining, daily } = summarize([account])
            return (
              <li key={account.id}>
                <Link
                  to="/comptes/$accountId"
                  params={{ accountId: account.id }}
                  className="block rounded-xl bg-white p-4 shadow-sm hover:bg-slate-100"
                >
                  <span className="flex items-start justify-between gap-3">
                    <span className="min-w-0 truncate text-lg font-semibold">{account.name}</span>
                    <span className="shrink-0 text-right tabular-nums">
                      <span
                        className={`block text-lg font-semibold ${remaining < 0 ? 'text-red-700' : 'text-emerald-700'}`}
                      >
                        {formatAmount(remaining)}
                      </span>
                      <span className="block text-sm text-slate-600">
                        {formatAmount(daily)} / jour
                      </span>
                    </span>
                  </span>
                  <NextCostFooter account={account} />
                </Link>
              </li>
            )
          })}
        </ul>
        <Link
          to="/comptes/nouveau"
          className="inline-block rounded-lg bg-emerald-700 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-800"
        >
          Ajouter un compte
        </Link>
      </section>

      <Backup />
    </>
  )
}
