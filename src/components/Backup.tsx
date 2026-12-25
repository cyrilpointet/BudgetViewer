import { downloadJson, readJsonFile } from '../lib/files'
import { parseAppData, serializeAppData } from '../lib/serialization'
import { updateData, useStore } from '../lib/store'
import { Button, ImportButton } from './ui'

/** Import et export de toutes les données de l'app. */
export function Backup() {
  const { data } = useStore()
  const { accounts } = data

  async function handleImport(file: File) {
    const imported = await readJsonFile(file, parseAppData)
    if (!imported) return
    const question = `Remplacer toutes les données de l'app par celles du fichier (${imported.accounts.length} compte(s)) ?`
    if (accounts.length > 0 && !window.confirm(question)) return
    updateData(() => imported)
  }

  return (
    <section className="space-y-3 border-t border-slate-200 pt-4">
      <h2 className="font-semibold">Sauvegarde</h2>
      <p className="text-sm text-slate-600">
        Vos données restent dans ce navigateur. Exportez-les pour les conserver ou les transférer.
      </p>
      <div className="flex flex-wrap gap-2">
        <ImportButton label="Importer les données" onFile={(file) => void handleImport(file)} />
        {accounts.length > 0 && (
          <Button onClick={() => downloadJson('budgetviewer.json', serializeAppData(data))}>
            Exporter les données
          </Button>
        )}
      </div>
    </section>
  )
}
