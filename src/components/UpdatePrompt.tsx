import { useRegisterSW } from 'virtual:pwa-register/react'

/** Enregistre le service worker et propose les nouvelles versions de l'app. */
export function UpdatePrompt() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW()

  if (!needRefresh) return null

  return (
    <div
      role="status"
      className="fixed inset-x-4 bottom-4 mx-auto flex max-w-md items-center gap-3 rounded-lg bg-slate-900 p-4 text-sm text-white shadow-lg"
    >
      <span className="flex-1">Une nouvelle version est disponible.</span>
      <button type="button" className="text-slate-300" onClick={() => setNeedRefresh(false)}>
        Plus tard
      </button>
      <button
        type="button"
        className="rounded bg-emerald-700 px-3 py-1.5 font-medium"
        onClick={() => void updateServiceWorker()}
      >
        Mettre à jour
      </button>
    </div>
  )
}
