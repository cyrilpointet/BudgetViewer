import { InvalidDataError } from './serialization'

export function downloadJson(filename: string, json: string) {
  const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/** Lit un fichier choisi par l'utilisateur. Renvoie null, après l'avoir averti, s'il est invalide. */
export async function readJsonFile<T>(file: File, parse: (json: string) => T): Promise<T | null> {
  try {
    return parse(await file.text())
  } catch (error) {
    window.alert(
      `Import impossible. ${error instanceof InvalidDataError ? error.message : "Le fichier n'a pas pu être lu."}`,
    )
    return null
  }
}
