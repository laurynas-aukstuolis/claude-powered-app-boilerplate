import { Greeting } from './components/Greeting'

export default function App() {
  return (
    <>
      <main>
        {/* e2e/smoke.spec.ts asserts on this heading. */}
        <h1>Claude-powered app</h1>
        <Greeting name="world" />
      </main>
      <footer>claude-powered-app-boilerplate</footer>
    </>
  )
}
