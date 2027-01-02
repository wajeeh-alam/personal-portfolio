import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { LifeStory } from './LifeStory'
import '../styles.css'
import './life-story.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LifeStory />
  </StrictMode>,
)
