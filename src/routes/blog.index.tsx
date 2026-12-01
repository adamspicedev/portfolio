import { pageSeo } from '../lib/seo'
import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { Search, X } from 'lucide-react'
import { getStories } from '../lib/stories.functions'
import { StoryCard } from '../components/story-card'

export const Route = createFileRoute('/blog/')({
  loader: () => getStories(),
  head: ({ loaderData }) =>
    !loaderData
      ? pageSeo({
          title: 'Page unavailable · Adam Spice',
          description:
            'This page is temporarily unavailable. Please try again.',
          path: '/',
          index: false,
        })
      : pageSeo({
          title: 'Development, Technology & Personal Stories · Adam Spice',
          description:
            'Explore Adam Spice’s stories about software development, technology, and a lifelong curiosity for computers, with lessons from building things for the web.',
          path: '/blog',
        }),
  component: Stories,
})
function Stories() {
  const stories = Route.useLoaderData()
  const [query, setQuery] = useState('')
  const [selectedTag, setSelectedTag] = useState<string | null>(null)
  const tags = [...new Set(stories.flatMap((story) => story.tags))]
  const filtered = stories.filter(
    (story) =>
      (selectedTag === null || story.tags.includes(selectedTag)) &&
      `${story.title} ${story.description} ${story.tags.join(' ')}`
        .toLowerCase()
        .includes(query.toLowerCase().trim()),
  )
  return (
    <main id="main-content" className="page-width blog-index">
      <header className="archive-mast">
        <div>
          <h1 className="section-title blog-title">Notes from the keyboard</h1>
          <p>
            Things I’ve learned, things I’m trying, and the occasional detour.
          </p>
        </div>
        <div className="story-search">
          <Search size={17} />
          <label className="sr-only" htmlFor="story-search">
            Search stories
          </label>
          <input
            id="story-search"
            type="search"
            placeholder="Find a story…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
      </header>
      <div className="archive-layout">
        <aside className="blog-filters" aria-label="Story topics">
          <fieldset aria-label="Filter stories by topic">
            <legend>Topics</legend>
            <div className="archive-topics">
              {[null, ...tags].map((tag) => (
                <button
                  type="button"
                  className={`filter-button ${selectedTag === tag ? 'is-selected' : ''}`}
                  key={tag === null ? 'all-stories' : `tag-${tag}`}
                  aria-pressed={selectedTag === tag}
                  onClick={() => setSelectedTag(tag)}
                >
                  {tag ?? 'All stories'}
                </button>
              ))}
            </div>
          </fieldset>
        </aside>
        <section className="archive-results" aria-label="Stories">
          <p className="archive-count" aria-live="polite">
            {filtered.length} {filtered.length === 1 ? 'story' : 'stories'}
          </p>
          <div className="archive-stories">
            {filtered.map((story, index) => (
              <StoryCard
                key={story.slug}
                story={story}
                placement="blog"
                priority={index === 0}
              />
            ))}
          </div>
          {filtered.length === 0 && (
            <div className="empty-stories">
              <p className="text-xl">No stories match that search.</p>
              <button
                type="button"
                className="button button-outline mt-5"
                onClick={() => {
                  setQuery('')
                  setSelectedTag(null)
                }}
              >
                Clear filters <X size={16} />
              </button>
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
