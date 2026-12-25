import type { ButtonHTMLAttributes, InputHTMLAttributes } from 'react'

const buttonStyles = {
  primary: 'bg-emerald-700 text-white hover:bg-emerald-800',
  secondary: 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100',
  danger: 'border border-red-200 bg-white text-red-700 hover:bg-red-50',
}
const buttonBase =
  'cursor-pointer rounded-lg px-3 py-2 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof buttonStyles
}

export function Button({ variant = 'secondary', className = '', ...props }: ButtonProps) {
  return (
    <button type="button" className={`${buttonBase} ${buttonStyles[variant]} ${className}`} {...props} />
  )
}

/** Bouton qui ouvre le sélecteur de fichiers. */
export function ImportButton({ label, onFile }: { label: string; onFile: (file: File) => void }) {
  return (
    <label
      className={`${buttonBase} ${buttonStyles.secondary} has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-emerald-700`}
    >
      {label}
      <input
        type="file"
        accept=".json,application/json"
        className="sr-only"
        onChange={(event) => {
          const file = event.target.files?.[0]
          // Permet de choisir deux fois de suite le même fichier
          event.target.value = ''
          if (file) onFile(file)
        }}
      />
    </label>
  )
}

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
}

export function Field({ label, className = '', ...props }: FieldProps) {
  return (
    <label className={`block text-sm font-medium text-slate-700 ${className}`}>
      {label}
      <input
        className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base font-normal text-slate-900 focus:outline-2 focus:outline-emerald-700"
        {...props}
      />
    </label>
  )
}

export const AmountField = (props: FieldProps) => (
  <Field type="number" inputMode="decimal" min="0" step="0.01" required {...props} />
)

export const DayField = (props: FieldProps) => (
  <Field type="number" inputMode="numeric" min="1" max="31" step="1" required {...props} />
)

/** `\S` refuse les noms composés uniquement d'espaces. */
export const NameField = (props: FieldProps) => (
  <Field required pattern=".*\S.*" title="Saisissez un nom" autoComplete="off" {...props} />
)
