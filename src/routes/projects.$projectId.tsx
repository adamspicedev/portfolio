import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { z } from 'zod'
import { usePostHog } from 'posthog-js/react'
import { getProject } from '../lib/projects.functions'
import { pageSeo } from '../lib/seo'
import { track } from '../lib/analytics'
import caseStudyCss from '../case-study.css?url'

export const Route = createFileRoute('/projects/$projectId')({
  loader: async ({ params }) => {
    if (!z.string().uuid().safeParse(params.projectId).success) throw notFound()
    const project = await getProject({ data: params.projectId })
    if (!project) throw notFound()
    return project
  },
  head: ({ loaderData: project }) => {
    const seo = project
      ? pageSeo({
          title: `${project.title} · Project case study · Adam Spice`,
          description: project.description,
          path: `/projects/${project.id}`,
          image: project.image,
          imageAlt: project.imageAlt,
        })
      : pageSeo({
          title: 'Project unavailable · Adam Spice',
          description: 'Explore Adam Spice’s projects.',
          path: '/',
          index: false,
        })
    return {
      ...seo,
      links: [...seo.links, { rel: 'stylesheet', href: caseStudyCss }],
    }
  },
  component: ProjectCaseStudy,
})

function ProjectCaseStudy() {
  const project = Route.useLoaderData()
  const posthog = usePostHog()
  return (
    <main id="main-content" className="case-page">
      <section className="case-opening">
        <div className="article-width page-width case-stage">
          <nav className="case-navigation" aria-label="Project navigation">
            <Link to="/" hash="projects" className="case-back">
              All projects
            </Link>
          </nav>
          <div className="case-intro">
            <h1>{project.title}</h1>
            <p className="case-summary">{project.description}</p>
            <a
              className="case-visit"
              href={project.link}
              target="_blank"
              rel="noreferrer"
              onClick={() =>
                track(posthog, 'project_opened', {
                  project_id: new URL(project.link).hostname,
                  placement: 'case_study',
                })
              }
            >
              Visit project website
            </a>
          </div>
          <ProjectScreenshot project={project} />
        </div>
      </section>
      <div className="page-width case-body">
        <aside className="case-facts" aria-label="Project details">
          <p>Case study</p>
          <p>{project.category}</p>
          {project.tags.length > 0 && (
            <ul aria-label="Technologies used">
              {project.tags.map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>
          )}
        </aside>
        <article className="case-chapters">
          {(
            [
              ['contribution', 'My contribution'],
              ['problem', 'The problem'],
              ['decisions', 'Key decisions'],
              ['results', 'Results'],
            ] as const
          ).map(
            ([key, title]) =>
              project.caseStudy[key] && (
                <section key={key}>
                  <h2>{title}</h2>
                  <p className="whitespace-pre-line">
                    {project.caseStudy[key]}
                  </p>
                </section>
              ),
          )}
          <Link to="/" hash="contact" className="case-contact">
            Let’s talk about your project
          </Link>
        </article>
      </div>
    </main>
  )
}

function ProjectScreenshot({
  project,
}: {
  project: ReturnType<typeof Route.useLoaderData>
}) {
  return (
    <figure>
      <img
        src={project.image}
        alt={project.imageAlt || `${project.title} application screenshot`}
        width={1000}
        height={650}
        fetchPriority="high"
      />
      <figcaption className="case-caption">
        {project.title} application screenshot.
      </figcaption>
    </figure>
  )
}
