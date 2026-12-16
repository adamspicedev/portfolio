import { pageSeo } from '../lib/seo'
import { HeadContent, Scripts, createRootRoute } from '@tanstack/react-router'
import { PostHogErrorBoundary, PostHogProvider } from 'posthog-js/react'
import { useEffect, type ReactNode } from 'react'
import { usePostHog } from 'posthog-js/react'
import { reportHandledError } from '../lib/client-telemetry'
import { Footer, Header, NotFound } from '../components/site-shell'
import appCss from '../styles.css?url'
import portfolioCss from '../portfolio.css?url'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      ...pageSeo({
        title: 'Page unavailable · Adam Spice',
        description:
          'This page is unavailable. Explore Adam Spice’s portfolio and stories.',
        path: '/',
        index: false,
      }).meta,
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { name: 'theme-color', content: '#153d34' },
      { property: 'og:site_name', content: 'Adam Spice' },
    ],
    links: [
      { rel: 'stylesheet', href: appCss },
      { rel: 'stylesheet', href: portfolioCss },
      {
        rel: 'icon',
        href: '/favicon.ico?v=workbench',
        sizes: '16x16 32x32 48x48 96x96',
      },
      {
        rel: 'icon',
        href: '/icons/workbench/favicon-16x16.png',
        type: 'image/png',
        sizes: '16x16',
      },
      {
        rel: 'icon',
        href: '/icons/workbench/favicon-32x32.png',
        type: 'image/png',
        sizes: '32x32',
      },
      {
        rel: 'icon',
        href: '/icons/workbench/favicon.svg',
        type: 'image/svg+xml',
        sizes: 'any',
      },
      { rel: 'manifest', href: '/manifest.json?v=workbench' },
      {
        rel: 'apple-touch-icon',
        href: '/icons/workbench/apple-icon-180x180.png',
      },
    ],
  }),
  notFoundComponent: NotFound,
  errorComponent: RouteError,
  shellComponent: RootDocument,
})

function RouteError({ error, reset }: { error: unknown; reset: () => void }) {
  const posthog = usePostHog()
  useEffect(() => {
    reportHandledError(posthog, error, 'route')
  }, [posthog, error])
  return (
    <main id="main-content" className="page-width error-page">
      <p className="eyebrow">Something went wrong</p>
      <h1 className="section-title">A crossed wire.</h1>
      <p className="my-6">We couldn't load this page. Give it another try.</p>
      <button type="button" className="button button-primary" onClick={reset}>
        Try again
      </button>
    </main>
  )
}

function RootDocument({ children }: { children: ReactNode }) {
  const apiKey = import.meta.env.VITE_PUBLIC_POSTHOG_PROJECT_TOKEN
  const apiHost = import.meta.env.VITE_PUBLIC_POSTHOG_HOST

  if (!apiKey || !apiHost || apiKey.startsWith('<') || apiHost.startsWith('<'))
    return <DocumentContent>{children}</DocumentContent>

  return (
    <PostHogProvider
      apiKey={apiKey}
      options={{
        api_host: apiHost,
        capture_exceptions: true,
        capture_pageview: 'history_change',
        capture_performance: { web_vitals: true },
        session_recording: {
          maskAllInputs: true,
          maskTextSelector: '.cms-page, .contact-form',
        },
        before_send: (event) => {
          if (!event || typeof window === 'undefined') return null
          if (
            !['spicey.dev', 'www.spicey.dev'].includes(window.location.hostname)
          )
            return null
          event.properties.environment = 'production'
          return event
        },
        defaults: '2025-05-24',
        debug: import.meta.env.DEV,
        logs: {
          serviceName: 'spicey-portfolio-web',
          environment: import.meta.env.MODE,
        },
      }}
    >
      <PostHogErrorBoundary>
        <DocumentContent>{children}</DocumentContent>
      </PostHogErrorBoundary>
    </PostHogProvider>
  )
}

function DocumentContent({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body id="top">
        <a className="skip-link" href="#main-content">
          Skip to content
        </a>
        <svg width="0" height="0" aria-hidden="true" className="absolute">
          <defs>
            <filter id="story-pine" colorInterpolationFilters="sRGB">
              {/* Map luminance to pine and paper, retaining warm accents as citron. */}
              <feColorMatrix
                type="matrix"
                values=".45 .65 -.21 0 .065
                        .37 .58 -.21 0 .20
                        -.16 .70 .22 0 .16
                        0 0 0 1 0"
              />
            </filter>
          </defs>
        </svg>
        <Header />
        {children}
        <Footer />
        <Scripts />
      </body>
    </html>
  )
}
