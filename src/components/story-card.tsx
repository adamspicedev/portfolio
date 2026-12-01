import '../writing.css'
import { track } from '../lib/analytics'
import { Link } from '@tanstack/react-router'
import { Terminal } from 'lucide-react'
import { usePostHog } from 'posthog-js/react'
import { formatStoryDate, type StorySummary } from '../lib/story-schema'

export function StoryCard({
  story,
  placement,
  priority = false,
}: {
  story: StorySummary
  placement: 'home' | 'blog'
  priority?: boolean
}) {
  const posthog = usePostHog()
  const Heading = placement === 'blog' ? 'h2' : 'h3'
  return (
    <Link
      to="/blog/$slug"
      params={{ slug: story.slug }}
      className={`story-card story-entry story-entry-${placement} group`}
      onClick={() =>
        track(posthog, 'story_opened', { story_slug: story.slug, placement })
      }
    >
      <div className="story-art">
        {story.cover ? (
          <img
            src={story.cover}
            alt={story.coverAlt ?? ''}
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : 'auto'}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="story-terminal">
            <span className="text-sm">~/stories/{story.slug}</span>
            <Terminal size={44} strokeWidth={1.4} />
            <span className="text-sm">curiosity.exe</span>
          </div>
        )}
      </div>
      <div className="entry-copy">
        <div className="entry-meta">
          <time dateTime={story.date}>{formatStoryDate(story.date)}</time>
          <span>{story.readingMinutes} min read</span>
        </div>
        <Heading className="entry-title">{story.title}</Heading>
        <p className="mt-3 leading-relaxed text-muted">{story.description}</p>
        <div className="entry-tags">
          {story.tags.map((tag) => (
            <span key={tag} className="tag">
              {tag}
            </span>
          ))}
        </div>
      </div>
    </Link>
  )
}
