import { render, screen } from '@testing-library/react'

import { Greeting } from './Greeting'

describe('Greeting', () => {
  it('greets the name it is given', () => {
    render(<Greeting name="Ada" />)

    expect(screen.getByText('Hello, Ada!')).toBeInTheDocument()
  })

  it('trims surrounding whitespace from the name', () => {
    render(<Greeting name="  Ada  " />)

    expect(screen.getByText('Hello, Ada!')).toBeInTheDocument()
  })

  it('falls back to a generic greeting when the name is blank', () => {
    render(<Greeting name="   " />)

    expect(screen.getByText('Hello, there!')).toBeInTheDocument()
  })
})
