type GreetingProps = {
  /** Who to greet. Blank or whitespace-only falls back to a generic greeting. */
  name: string
}

/**
 * Example presentational component: props in, markup out, no state and no data
 * fetching. Delete this once the project has real components — it exists so the
 * template ships with one genuine unit test to copy the pattern from.
 */
export function Greeting({ name }: GreetingProps) {
  const trimmed = name.trim()
  return <p>Hello, {trimmed === '' ? 'there' : trimmed}!</p>
}
