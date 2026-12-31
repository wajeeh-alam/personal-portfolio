import { useEffect, useState } from 'react'
import { sectionContent } from '../data/sectionContent'
import { openedBefore, reduced } from '../stage/stage'

const say = sectionContent.about.intro
const total = say.reduce((n, [text]) => n + text.length, 0)

/** Who he is, said in one breath in the text box of an old game. It types itself once; any input finishes it. */
export function Intro() {
  const [count, setCount] = useState(() => (openedBefore || reduced() ? total : 0))
  useEffect(() => {
    if (openedBefore || reduced()) return
    let step = 0
    const finish = () => { window.clearTimeout(wait); window.clearInterval(step); setCount(total) }
    const wait = window.setTimeout(() => {
      const from = performance.now()
      step = window.setInterval(() => {
        const n = Math.floor((performance.now() - from) / 15)
        if (n >= total) finish(); else setCount(n)
      }, 30)
    }, 1000)
    const inputs = ['wheel', 'touchstart', 'pointerdown', 'keydown']
    inputs.forEach((type) => addEventListener(type, finish, { once: true, passive: true }))
    return () => { window.clearTimeout(wait); window.clearInterval(step); inputs.forEach((type) => removeEventListener(type, finish)) }
  }, [])
  let at = 0
  return (
    <div className="intro say">
      <p className="sr">{say.map(([text]) => text).join('')}</p>
      <p aria-hidden="true">
        {say.map(([text, strong]) => {
          const shown = Math.min(text.length, Math.max(0, count - at)), Tag = strong ? 'strong' : 'span'
          at += text.length
          // the unsaid part is there but invisible, so the lines never move
          return <Tag key={text}>{text.slice(0, shown)}<i>{text.slice(shown)}</i></Tag>
        })}
      </p>
      <span aria-hidden="true" className="say-next" data-on={count >= total} />
    </div>
  )
}
