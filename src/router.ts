import { createHashHistory, createRootRoute, createRoute, createRouter } from '@tanstack/react-router'
import { Layout } from './components/Layout'
import { AccountPage } from './pages/AccountPage'
import { HomePage } from './pages/HomePage'
import { NewAccountPage } from './pages/NewAccountPage'
import { NotFoundPage } from './pages/NotFoundPage'

const rootRoute = createRootRoute({ component: Layout, notFoundComponent: NotFoundPage })

const routeTree = rootRoute.addChildren([
  createRoute({ getParentRoute: () => rootRoute, path: '/', component: HomePage }),
  createRoute({
    getParentRoute: () => rootRoute,
    path: '/comptes/nouveau',
    component: NewAccountPage,
  }),
  createRoute({
    getParentRoute: () => rootRoute,
    path: '/comptes/$accountId',
    component: AccountPage,
  }),
])

export const router = createRouter({
  routeTree,
  // GitHub Pages renvoie une 404 sur les URL profondes : la route passe dans le hash
  history: createHashHistory(),
  scrollRestoration: true,
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
