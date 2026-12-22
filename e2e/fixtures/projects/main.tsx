import { createRoot } from 'react-dom/client'
import { useState } from 'react'
import {
  createRootRoute,
  createRouter,
  createRoute,
  RouterProvider,
} from '@tanstack/react-router'
import { StudioAuthLayout } from '../../../src/components/studio-auth-layout'
import { CmsEditor } from '../../../src/components/cms-editor'
import { ProjectDashboard } from '../../../src/components/project-dashboard'
import type { CmsProject } from '../../../src/lib/project-schema'
import '../../../src/styles.css'
import '../../../src/portfolio.css'
function Fixture() {
  const [projects, setProjects] = useState<CmsProject[]>([])
  return (
    <main className="page-width cms-page">
      <ProjectDashboard
        projects={projects}
        onBack={() => {}}
        onChange={(project) =>
          setProjects((current) => [
            project,
            ...current.filter((item) => item.id !== project.id),
          ])
        }
      />
    </main>
  )
}
const rootRoute = createRootRoute()
const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: Fixture,
})
const storyEditorRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/story-editor',
  component: () => (
    <main className="page-width cms-page">
      <CmsEditor onSaved={() => {}} onClose={() => {}} />
    </main>
  ),
})
const studioLoginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/studio-login',
  component: () => (
    <main className="page-width cms-page">
      <StudioAuthLayout>
        <button type="button">Continue with GitHub</button>
      </StudioAuthLayout>
    </main>
  ),
})
const router = createRouter({
  routeTree: rootRoute.addChildren([
    indexRoute,
    storyEditorRoute,
    studioLoginRoute,
  ]),
})
createRoot(document.getElementById('root')!).render(
  <RouterProvider router={router} />,
)
