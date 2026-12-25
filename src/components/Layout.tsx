import { Link, Outlet } from '@tanstack/react-router'
import { useStore } from '../lib/store'
import { UpdatePrompt } from './UpdatePrompt'

export function Layout() {
  const { warning } = useStore()

  return (
    <div className="min-h-dvh bg-slate-50 text-slate-900">
      <header className="bg-emerald-700 px-4 py-3 text-white">
        <h1 className="mx-auto max-w-2xl text-lg font-semibold">
          <Link to="/">BudgetViewer</Link>
        </h1>
      </header>
      <main className="mx-auto max-w-2xl space-y-4 p-4">
        {warning && (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">
            {warning}
          </p>
        )}
        <Outlet />
      </main>
      <UpdatePrompt />
    </div>
  )
}
