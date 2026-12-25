import { UpdatePrompt } from './components/UpdatePrompt'

export default function App() {
  return (
    <div className="min-h-dvh bg-slate-50 text-slate-900">
      <header className="bg-emerald-700 px-4 py-3 text-white">
        <h1 className="text-lg font-semibold">BudgetViewer</h1>
      </header>
      <main className="mx-auto max-w-3xl p-4">
        <p className="text-slate-600">L'application est prête à être construite.</p>
      </main>
      <UpdatePrompt />
    </div>
  )
}
