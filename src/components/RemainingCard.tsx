import { formatAmount, summarize, type BankAccount } from '../lib/budget'

export function RemainingCard({ title, accounts }: { title: string; accounts: BankAccount[] }) {
  const { remaining, daily } = summarize(accounts)
  return (
    <section className="rounded-xl bg-white p-4 shadow-sm">
      <h2 className="text-sm text-slate-600">{title}</h2>
      <p className={`text-3xl font-semibold ${remaining < 0 ? 'text-red-700' : 'text-emerald-700'}`}>
        {formatAmount(remaining)}
      </p>
      <p className="mt-1 text-slate-600">soit {formatAmount(daily)} par jour sur 31 jours</p>
    </section>
  )
}
