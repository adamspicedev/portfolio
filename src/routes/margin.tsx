import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/margin')({
  beforeLoad: () => {
    throw redirect({ href: 'https://margin.spicey.dev/', statusCode: 308 })
  },
})
