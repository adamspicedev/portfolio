import { runTelemetry } from '../lib/client-telemetry'
import { track, reportFailure } from '../lib/analytics'
import { syncAdminIdentity } from '../lib/posthog-identity'
import { pageSeo } from '../lib/seo'
import { createFileRoute } from '@tanstack/react-router'
import {
  ClerkProvider,
  SignIn,
  UserButton,
  useUser,
} from '@clerk/tanstack-react-start'
import { usePostHog } from 'posthog-js/react'
import { useEffect, useState } from 'react'
import { Plus, Archive, RotateCcw, FilePenLine } from 'lucide-react'
import { getAdminDashboard, archiveCmsStory } from '../lib/cms.functions'
import { ProjectDashboard } from '../components/project-dashboard'
import type { CmsProject } from '../lib/project-schema'
import { CmsEditor } from '../components/cms-editor'
import { StudioAuthLayout } from '../components/studio-auth-layout'
import type { CmsStory } from '../lib/cms-schema'
import { publicationDate } from '../lib/story-schema'

export const Route = createFileRoute('/admin')({
  loader: () => getAdminDashboard(),
  head: () =>
    pageSeo({
      title: 'Publishing studio · Adam Spice',
      description:
        'Sign in to manage stories and projects on Adam Spice’s website.',
      path: '/admin',
      index: false,
    }),
  component: AdminPage,
})
function AdminPage() {
  const data = Route.useLoaderData()
  if (data.status === 'setup')
    return (
      <main id="main-content" className="page-width cms-page">
        <p className="eyebrow">Publishing studio</p>
        <h1 className="section-title">Your publishing desk.</h1>
        <div className="cms-notice mt-8">
          <h2 className="text-xl font-semibold">
            Connect Clerk to get started
          </h2>
          <p className="mt-3">
            Administration is disabled because the Clerk configuration is
            missing or malformed. Add the Clerk keys and your administrator user
            ID to the server environment, then restart the app.
          </p>
          <p className="mt-3">
            Use matching pk_test_ and sk_test_ keys for development, or matching
            production keys. Copy the exact values from Clerk. The setup steps
            are in the project README. The public stories are still available.
          </p>
        </div>
      </main>
    )
  return (
    <ClerkProvider publishableKey={data.publishableKey}>
      <PostHogIdentity />
      <main id="main-content" className="page-width cms-page">
        <div className="cms-toolbar">
          <p className="eyebrow">Publishing studio</p>
          {data.status !== 'signed-out' && <UserButton />}
        </div>
        {data.status === 'signed-out' ? (
          <StudioAuthLayout>
            <SignIn
              routing="hash"
              forceRedirectUrl="/admin"
              appearance={{
                variables: {
                  colorPrimary: '#153d34',
                  colorPrimaryForeground: '#f7f7f2',
                  colorBackground: '#fcfcf8',
                  colorForeground: '#172a25',
                  colorMuted: '#eeefe8',
                  colorMutedForeground: '#485d54',
                  colorInput: '#fcfcf8',
                  colorInputForeground: '#172a25',
                  colorBorder: '#63766b',
                  colorRing: '#157650',
                  fontFamily: "'Space Grotesk', system-ui, sans-serif",
                  borderRadius: '0.25rem',
                },
                elements: {
                  rootBox: { width: '100%', minWidth: 0 },
                  cardBox: {
                    width: '100%',
                    maxWidth: '100%',
                    boxShadow: 'none',
                  },
                  card: { width: '100%', maxWidth: '100%', boxShadow: 'none' },
                  footer: { background: '#eeefe8' },
                  socialButtonsBlockButton: {
                    minHeight: '44px',
                    borderColor: '#63766b',
                  },
                  formButtonPrimary: { minHeight: '44px' },
                },
              }}
            />
          </StudioAuthLayout>
        ) : data.status === 'forbidden' ? (
          <div className="cms-notice">
            <h1 className="cms-heading">This desk is invite only.</h1>
            <p>
              You are signed in, but your account is not an administrator. Ask
              the site owner to add your Clerk user ID to the administrator
              allowlist.
            </p>
            <p className="mt-4 font-mono text-sm">
              Your user ID: {data.userId}
            </p>
          </div>
        ) : (
          <CmsDashboard
            initialStories={data.stories}
            initialProjects={data.projects}
          />
        )}
      </main>
    </ClerkProvider>
  )
}

function PostHogIdentity() {
  const posthog = usePostHog()
  const { isLoaded, isSignedIn, user } = useUser()
  useEffect(() => {
    if (!isLoaded) return
    runTelemetry(() =>
      syncAdminIdentity(posthog, isSignedIn && user ? user.id : null),
    )
  }, [isLoaded, isSignedIn, posthog, user])

  return null
}

function CmsDashboard({
  initialStories,
  initialProjects,
}: {
  initialStories: CmsStory[]
  initialProjects: CmsProject[]
}) {
  const [section, setSection] = useState<'stories' | 'projects'>('stories')
  const [projects, setProjects] = useState(initialProjects)
  function replaceProject(project: CmsProject) {
    setProjects((current) =>
      [project, ...current.filter((item) => item.id !== project.id)].sort(
        (a, b) =>
          a.position - b.position ||
          a.title.localeCompare(b.title) ||
          a.id.localeCompare(b.id),
      ),
    )
  }
  const posthog = usePostHog()
  const [stories, setStories] = useState(initialStories)
  const [editing, setEditing] = useState<CmsStory | 'new' | null>(null)
  const [showArchived, setShowArchived] = useState(false)
  const [message, setMessage] = useState('')
  const [pending, setPending] = useState<string | null>(null)
  function replace(story: CmsStory) {
    setStories((current) =>
      [story, ...current.filter((item) => item.id !== story.id)].sort(
        (a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug),
      ),
    )
  }
  async function archive(story: CmsStory) {
    if (
      !story.archived &&
      !window.confirm(
        `Archive "${story.title}"? It will be removed from the public site. You can restore it later.`,
      )
    )
      return
    setPending(story.id)
    setMessage('')
    try {
      const result = await archiveCmsStory({
        data: {
          id: story.id,
          revision: story.revision,
          archived: !story.archived,
        },
      })
      if (result.ok) {
        track(posthog, 'cms_story_archive_updated', {
          action: result.story.archived ? 'archived' : 'restored',
        })
        replace(result.story)
        setMessage(
          result.story.archived
            ? 'Story archived.'
            : 'Story restored. Its draft and publication date settings are unchanged.',
        )
      } else {
        track(posthog, 'cms_archive_failed', { reason: 'rejected' })
        setMessage(result.message)
      }
    } catch {
      track(posthog, 'cms_archive_failed', { reason: 'request_failed' })
      reportFailure(posthog, 'cms_archive')
      setMessage(
        'Unable to update the story. Check your connection and sign-in, then try again.',
      )
    } finally {
      setPending(null)
    }
  }
  if (section === 'projects')
    return (
      <ProjectDashboard
        projects={projects}
        onChange={replaceProject}
        onBack={() => setSection('stories')}
      />
    )
  if (editing)
    return (
      <CmsEditor
        key={editing === 'new' ? 'new' : `${editing.id}:${editing.revision}`}
        story={editing === 'new' ? undefined : editing}
        onClose={() => setEditing(null)}
        onSaved={(story) => {
          replace(story)
          setEditing(story)
        }}
      />
    )
  const visible = stories.filter((story) => story.archived === showArchived)
  return (
    <>
      <div className="cms-toolbar">
        <span className="font-mono text-sm">Stories</span>
        <button
          className="text-link"
          disabled={pending !== null}
          onClick={() => setSection('projects')}
        >
          Manage projects →
        </button>
      </div>
      <div className="cms-dashboard-heading">
        <div>
          <h1 className="section-title">Words, ready to go.</h1>
          <p className="mt-4 text-muted">
            Write something interesting. Save it for later. Share it when it is
            ready.
          </p>
        </div>
        <button
          type="button"
          className="button button-primary"
          onClick={() => {
            track(posthog, 'cms_story_editor_opened', { mode: 'create' })
            setEditing('new')
          }}
        >
          <Plus size={18} /> New story
        </button>
      </div>
      <div className="cms-toolbar mt-10">
        <p className="font-mono text-sm">
          {visible.length} {showArchived ? 'archived' : 'active'} stories
        </p>
        <button
          type="button"
          className="button button-outline"
          aria-pressed={showArchived}
          onClick={() => setShowArchived(!showArchived)}
        >
          {showArchived ? 'Active stories' : 'View archive'}
        </button>
      </div>
      {message && <output className="cms-notice my-4">{message}</output>}
      <div className="cms-story-list">
        {visible.map((story) => (
          <article key={story.id} className="cms-story-row">
            <div className="cms-story-thumb">
              {story.cover ? (
                <img src={story.cover} alt="" />
              ) : (
                <FilePenLine size={26} />
              )}
            </div>
            <div className="cms-story-info">
              <p className="cms-status">
                {story.archived
                  ? 'Archived'
                  : story.draft
                    ? 'Draft'
                    : story.date > publicationDate()
                      ? 'Scheduled'
                      : 'Published'}
              </p>
              <h2>{story.title}</h2>
              <p className="text-sm text-muted">
                {story.date} · /blog/{story.slug}
              </p>
            </div>
            <div className="cms-story-actions">
              {!story.archived && (
                <button
                  type="button"
                  className="button button-outline"
                  onClick={() => {
                    track(posthog, 'cms_story_editor_opened', { mode: 'edit' })
                    setEditing(story)
                  }}
                >
                  Edit<span className="sr-only"> {story.title}</span>
                </button>
              )}
              <button
                type="button"
                className="text-link"
                disabled={pending !== null}
                onClick={() => archive(story)}
              >
                {story.archived ? (
                  <RotateCcw size={16} />
                ) : (
                  <Archive size={16} />
                )}
                {pending === story.id
                  ? 'Updating…'
                  : story.archived
                    ? 'Restore'
                    : 'Archive'}
                <span className="sr-only"> {story.title}</span>
              </button>
            </div>
          </article>
        ))}
        {!visible.length && (
          <p className="cms-notice">
            {showArchived
              ? 'No archived stories.'
              : 'A blank page is a good place to start. Create your first story.'}
          </p>
        )}
      </div>
    </>
  )
}
