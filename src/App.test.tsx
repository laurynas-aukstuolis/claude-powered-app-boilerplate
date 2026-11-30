import { render, screen } from '@testing-library/react'

import App from './App'

describe('App', () => {
  it('renders a footer with the project name', () => {
    render(<App />)

    expect(screen.getByRole('contentinfo')).toHaveTextContent('claude-powered-app-boilerplate')
  })
})
