import { useNavigate, useParams } from '@tanstack/react-router'
import { AccountView } from '../components/AccountView'
import { BackLink } from '../components/BackLink'
import { updateData, useStore } from '../lib/store'

export function AccountPage() {
  const { accountId } = useParams({ from: '/comptes/$accountId' })
  const navigate = useNavigate()
  const account = useStore().data.accounts.find(({ id }) => id === accountId)

  async function handleDelete() {
    // Quitte la page d'abord, pour ne pas afficher « compte introuvable »
    await navigate({ to: '/', replace: true })
    updateData((data) => ({
      ...data,
      accounts: data.accounts.filter(({ id }) => id !== accountId),
    }))
  }

  return (
    <>
      <BackLink />
      {account ? (
        <AccountView
          key={account.id}
          account={account}
          onChange={(change) =>
            updateData((data) => ({
              ...data,
              accounts: data.accounts.map((a) => (a.id === accountId ? change(a) : a)),
            }))
          }
          onDelete={() => void handleDelete()}
        />
      ) : (
        <p>Ce compte n'existe pas ou a été supprimé.</p>
      )}
    </>
  )
}
