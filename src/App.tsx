import { Analytics } from '@vercel/analytics/react'
import { Flight } from './looks/Flight'
import { Sky } from './stage/Sky'

function App() {
  return (
    <>
      <Sky />
      <Flight />
      <a className="life-story-link" href="/life-story/">☁️ Life Story</a>
      <Analytics />
    </>
  )
}

export default App
