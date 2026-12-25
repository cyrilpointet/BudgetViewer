import { useNavigate } from '@tanstack/react-router'
import { AccountForm } from '../components/AccountForm'
import { BackLink } from '../components/BackLink'
import { updateData } from '../lib/store'

export function NewAccountPage() {
  const navigate = useNavigate()

  return (
    <>
      <BackLink />
      <AccountForm
        onCancel={() => void navigate({ to: '/' })}
        onSubmit={(values) => {
          const id = crypto.randomUUID()
          updateData((data) => ({
            ...data,
            accounts: [...data.accounts, { id, ...values, fixedCosts: [] }],
          }))
          // `replace` : le bouton retour ne doit pas rouvrir le formulaire
          void navigate({ to: '/comptes/$accountId', params: { accountId: id }, replace: true })
        }}
      />
    </>
  )
}
