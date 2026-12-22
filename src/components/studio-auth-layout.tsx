import type { ReactNode } from 'react'

export function StudioAuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="cms-auth">
      <div className="cms-auth-intro">
        <p className="cms-auth-label">The writing desk / Private</p>
        <h1 className="section-title">Back to the keyboard.</h1>
        <p className="cms-auth-description">
          A space to write, polish and publish. Sign in to manage your stories
          and projects.
        </p>
        <span className="cms-auth-mark" aria-hidden="true">
          <span /> <span /> <span />
        </span>
      </div>
      <div className="cms-auth-widget">{children}</div>
    </div>
  )
}
