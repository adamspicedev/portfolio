import '../writing.css'
import { pageSeo, storySeo } from '../lib/seo'
import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { ArrowUpRight } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { getStory } from '../lib/stories.functions'
import {
  formatStoryDate,
  safeContentUrl,
  slugSchema,
} from '../lib/story-schema'

export const Route = createFileRoute('/blog/$slug')({
  loader: async ({ params }) => {
    if (!slugSchema.safeParse(params.slug).success) throw notFound()
    const story = await getStory({ data: params.slug })
    if (!story) throw notFound()
    return story
  },
  head: ({ loaderData }) =>
    loaderData
      ? storySeo(loaderData)
      : pageSeo({
          title: 'Story unavailable · Adam Spice',
          description:
            'This story is unavailable. Explore Adam Spice’s published stories.',
          path: '/blog',
          index: false,
        }),
  component: Story,
})
function Story() {
  const story = Route.useLoaderData()
  return (
    <main id="main-content" className="article-page">
      <div className="article-width reading-layout">
        <Link to="/blog" className="text-link reading-back">
          All stories
        </Link>
        <div className="reading-opener">
          <header className="article-header reading-header">
            <h1>{story.title}</h1>
            <p className="reading-intro">{story.description}</p>
            <div className="entry-meta">
              <time dateTime={story.date}>{formatStoryDate(story.date)}</time>
              <span>{story.readingMinutes} min read</span>
            </div>
            <div className="entry-tags">
              {story.tags.map((tag) => (
                <span className="tag" key={tag}>
                  {tag}
                </span>
              ))}
            </div>
          </header>
          {story.cover && (
            <img
              src={story.cover}
              alt={story.coverAlt ?? ''}
              className="article-cover"
              fetchPriority="high"
              decoding="async"
            />
          )}
        </div>
        <div className="reading-column">
          <article className="article-prose">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              urlTransform={(url) => safeContentUrl(url) ?? ''}
              components={{
                a: ({ children, href }) => (
                  <a
                    href={href}
                    {...(href?.startsWith('http')
                      ? { target: '_blank', rel: 'noreferrer' }
                      : {})}
                  >
                    {children}
                  </a>
                ),
                img: ({ src, alt }) => (
                  <img src={src} alt={alt ?? ''} loading="lazy" />
                ),
                table: ({ children }) => (
                  <div className="table-scroll">
                    <table>{children}</table>
                  </div>
                ),
              }}
            >
              {story.body}
            </ReactMarkdown>
          </article>
          <div className="article-signoff">
            <img
              src="/images/avatar-96.webp"
              alt=""
              width={50}
              height={50}
              loading="lazy"
            />
            <div>
              <p className="font-semibold">Adam Spice</p>
              <p className="text-sm text-muted">Developer. Curious human.</p>
            </div>
            <Link
              to="/"
              hash="contact"
              className="ml-auto text-link"
              aria-label="Say hello to Adam"
            >
              <ArrowUpRight size={24} />
            </Link>
          </div>
          <Link to="/blog" className="button button-outline mt-10">
            More stories
          </Link>
        </div>
      </div>
    </main>
  )
}
