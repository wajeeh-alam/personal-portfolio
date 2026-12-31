import { Analytics } from '@vercel/analytics/react'
import { Flight } from './looks/Flight'
import { Sky } from './stage/Sky'

function App() {
  return (
    <>
      <Sky />
      <Flight />
      <Analytics />
    </>
  )
}

export default App
