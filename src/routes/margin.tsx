import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowDown, ArrowUpRight } from 'lucide-react'
import { pageSeo } from '../lib/seo'
import caseCss from '../case-study.css?url'
import guideCss from '../margin-guide.css?url'

const screenshot = '/images/margin/queue.webp'
const screenshotAlt =
  'Margin groups seven sample pull requests into three waiting on you, two with new commits and two of your own.'
const seo = pageSeo({
  title: 'Margin for Mac · GitHub pull request reviews',
  description:
    'Find the GitHub pull requests waiting on you, compare new commits and finish a review draft. Mac App Store edition in development, planned at NZ$5 once.',
  path: '/margin',
  image: screenshot,
  imageAlt: screenshotAlt,
})

export const Route = createFileRoute('/margin')({
  head: () => ({
    ...seo,
    links: [
      ...seo.links,
      { rel: 'stylesheet', href: caseCss },
      { rel: 'stylesheet', href: guideCss },
    ],
  }),
  component: MarginGuide,
})

const sections = [
  ['availability', 'Availability and price'],
  ['queue', 'Find your next review'],
  ['drafts', 'Review a large change'],
  ['privacy', 'AI and your data'],
  ['support', 'Support'],
] as const

function MarginGuide() {
  return (
    <main id="main-content" className="case-page margin-guide">
      <section className="case-opening">
        <div className="article-width page-width case-stage">
          <div className="case-intro">
            <div className="margin-product">
              <img
                src="/images/margin/icon.png"
                width="72"
                height="72"
                alt=""
              />
              <h1>Margin</h1>
            </div>
            <p className="case-summary">
              A GitHub review queue for Mac. See who’s waiting on you, catch
              replies and pick up where you left off after a push.
            </p>
            <p className="margin-price">
              Coming to the Mac App Store
              <br />
              <strong>NZ$5</strong> planned one-time price
            </p>
            <a href="#availability" className="case-visit">
              Read the guide <ArrowDown size={18} aria-hidden="true" />
            </a>
          </div>
          <figure>
            <a
              href={screenshot}
              aria-label="View the full-size example review queue"
            >
              <img
                src={screenshot}
                width="2320"
                height="1508"
                alt={screenshotAlt}
                fetchPriority="high"
              />
            </a>
            <figcaption className="case-caption">
              Margin 0.5.0 · Sample pull requests
            </figcaption>
          </figure>
        </div>
      </section>
      <div className="page-width case-body">
        <nav aria-label="Margin guide" className="case-facts">
          <p>User guide</p>
          {sections.map(([id, label]) => (
            <a key={id} href={'#' + id}>
              {label}
            </a>
          ))}
        </nav>
        <article className="case-chapters">
          <section id="availability">
            <h2>Availability and price</h2>
            <p>
              The Mac App Store edition is in development. The planned price in
              New Zealand is a single payment of NZ$5. It isn’t available to buy
              yet. The final price and launch date are still to be confirmed.
            </p>
            <p>
              Development has moved to a private repository. Public downloads
              and automatic updates for the original edition have ended. If you
              already have Margin 0.5.0 on an Apple silicon Mac, the guide below
              covers that version.
            </p>
          </section>
          <section id="queue">
            <h2>Find your next review</h2>
            <p>
              Margin 0.5.0 uses the GitHub CLI. Run <code>gh auth login</code>{' '}
              in Terminal, select GitHub.com and follow the prompts. Open
              Margin, check the account in <strong>Settings</strong> and select{' '}
              <strong>Refresh</strong>.
            </p>
            <p>
              Start in <strong>Waiting on you</strong> for review requests and
              replies. If someone pushed commits without asking for another
              review, open <strong>Changed since you reviewed</strong>. Choose{' '}
              <strong>Compare</strong> to read just the changes since your last
              review. Switch to the full diff if a rebase broke the comparison.
            </p>
          </section>
          <section id="drafts">
            <h2>Review a large change</h2>
            <p>
              For an optional second opinion, choose a provider in{' '}
              <strong>Settings → AI review</strong>. Start a review from the
              pull request. If you see <strong>Partial diff</strong>, check
              which patches were missing or incomplete before relying on the
              findings.
            </p>
            <p>
              Expand <strong>Review remaining files</strong> to see what another
              pass would send. Choose <strong>Run next pass</strong> for one
              group. Each completed pass is saved on this Mac. Reopen the draft
              from <strong>AI reviews</strong> to continue.
            </p>
            <p>
              Use <strong>Check draft</strong> to see if the author has pushed
              again. Edit and stage the comments you want, then preview the
              review. Margin sends it to GitHub only when you submit it.
            </p>
          </section>
          <section id="privacy">
            <h2>AI and your data</h2>
            <p>
              You can use the review queue without AI. Margin keeps drafts,
              including code excerpts, on this Mac. Use{' '}
              <strong>Discard local review</strong> to remove a draft and its
              saved follow-up.
            </p>
            <p>
              With the OpenAI or Anthropic API, each requested pass sends pull
              request details, patches and your selected instructions to that
              provider. Codex and Claude Code can also read a matching local
              checkout. Only use a provider you have permission to share the
              code with. Provider charges are separate.
            </p>
          </section>
          <section id="support">
            <h2>Support</h2>
            <p>
              For help, include your Margin and macOS versions and what you were
              trying to do. Leave out access tokens, private code and customer
              data. You can also request the corresponding source for an earlier
              open-source release by version.
            </p>
            <Link to="/" hash="contact" className="case-contact">
              Contact Adam <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
          </section>
        </article>
      </div>
    </main>
  )
}
