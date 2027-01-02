import { useRef } from 'react'
import { motion, useScroll, useSpring, useTransform } from 'framer-motion'
import { Analytics } from '@vercel/analytics/react'
import { lifeStory } from '../data/lifeStory'
import { CloudIntro, Puff } from './CloudIntro'
import { EmailLinkBanner, SubscribeCard } from './Subscribe'
import { useSubscriberCount } from './useSubscriberCount'
import goku from '../../assets/images/Goku_SSJ_Drawing.png'
import nimbus from '../../assets/images/flying_nimbus.png'
import sun from '../../assets/bg-graphics/Sun.png'

// Star layouts (in a 100x100 box) for the 1- to 7-star balls.
const STAR_LAYOUTS: Array<Array<[number, number]>> = [
  [[50, 52]],
  [[38, 42], [60, 62]],
  [[50, 36], [36, 62], [64, 62]],
  [[38, 38], [62, 38], [38, 64], [62, 64]],
  [[50, 32], [32, 48], [68, 48], [40, 70], [60, 70]],
  [[38, 32], [62, 32], [30, 52], [70, 52], [38, 72], [62, 72]],
  [[50, 50], [50, 28], [70, 40], [70, 62], [50, 74], [30, 62], [30, 40]],
]

const starPath = (cx: number, cy: number, r: number) => {
  const points = Array.from({ length: 10 }, (_, i) => {
    const angle = -Math.PI / 2 + (i * Math.PI) / 5
    const radius = i % 2 === 0 ? r : r * 0.45
    return `${(cx + radius * Math.cos(angle)).toFixed(2)},${(cy + radius * Math.sin(angle)).toFixed(2)}`
  })
  return `M${points.join('L')}Z`
}

function DragonBall({ stars }: { stars: number }) {
  const id = `ball-${stars}`
  return (
    <svg aria-hidden="true" className="dragon-ball" viewBox="0 0 100 100">
      <defs>
        <radialGradient cx="38%" cy="32%" id={id} r="70%">
          <stop offset="0%" stopColor="#ffd77a" />
          <stop offset="45%" stopColor="#ffa41b" />
          <stop offset="100%" stopColor="#e46d06" />
        </radialGradient>
      </defs>
      <circle cx="50" cy="50" fill={`url(#${id})`} r="46" stroke="#ffcf5a" strokeWidth="3" />
      {STAR_LAYOUTS[stars - 1].map(([x, y]) => <path d={starPath(x, y, stars > 4 ? 8 : 10)} fill="#d6232d" key={`${x}-${y}`} />)}
      <ellipse cx="34" cy="26" fill="#fff" opacity=".75" rx="13" ry="7" transform="rotate(-28 34 26)" />
    </svg>
  )
}

function Timeline() {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ offset: ['start 70%', 'end 60%'], target: ref })
  const progress = useSpring(scrollYProgress, { damping: 30, stiffness: 140 })
  const riderTop = useTransform(progress, [0, 1], ['0%', '100%'])

  return (
    <div className="saga-timeline-wrap" ref={ref}>
      <div aria-hidden="true" className="saga-line">
        <motion.div className="saga-line-fill" style={{ scaleY: progress }} />
        <motion.img alt="" className="saga-rider" src={nimbus} style={{ top: riderTop }} />
      </div>
      <ol className="saga-timeline">
      {lifeStory.sagas.map((saga, index) => (
        <motion.li
          className={`saga${index % 2 ? ' saga-right' : ''}${saga.id === 'now' ? ' saga-now' : ''}`}
          initial="hidden"
          key={saga.id}
          variants={{
            hidden: { opacity: 0, y: 40 },
            shown: { opacity: 1, transition: { duration: 0.6, ease: [0.2, 0.72, 0.2, 1] }, y: 0 },
          }}
          viewport={{ margin: '-12% 0px', once: true }}
          whileInView="shown"
        >
          <motion.div
            className="saga-marker"
            variants={{
              hidden: { rotate: -120, scale: 0 },
              shown: { rotate: 0, scale: 1, transition: { damping: 12, delay: 0.15, stiffness: 180, type: 'spring' } },
            }}
          >
            <DragonBall stars={Math.min(index + 1, 7)} />
          </motion.div>
          <article className="saga-card">
            <header>
              <p className="saga-meta"><span>SAGA {String(index + 1).padStart(2, '0')}</span><time>{saga.years}</time></p>
              <h2>{saga.saga}</h2>
              <p className="saga-summary">{saga.summary}</p>
            </header>
            <ul className="saga-moments">
              {saga.moments.map((moment) => (
                <li key={`${moment.date}-${moment.title}`}>
                  <time>{moment.date}</time>
                  <h3>{moment.title}</h3>
                  <p>{moment.body}</p>
                </li>
              ))}
            </ul>
          </article>
        </motion.li>
      ))}
      </ol>
    </div>
  )
}

export function LifeStory() {
  const count = useSubscriberCount()
  const { scrollY } = useScroll()
  const cloudsBack = useTransform(scrollY, [0, 800], [0, -120])
  const cloudsFront = useTransform(scrollY, [0, 800], [0, -260])
  const heroArt = useTransform(scrollY, [0, 600], [0, 90])

  return (
    <div className="life-story">
      <CloudIntro />
      <EmailLinkBanner />

      <div aria-hidden="true" className="sky-decor">
        <img alt="" className="sky-sun" src={sun} />
        <motion.div style={{ y: cloudsBack }}>
          <Puff className="sky-puff sky-puff-1" />
          <Puff className="sky-puff sky-puff-2" />
        </motion.div>
        <motion.div style={{ y: cloudsFront }}>
          <Puff className="sky-puff sky-puff-3" />
          <Puff className="sky-puff sky-puff-4" />
        </motion.div>
      </div>

      <nav className="life-nav">
        <a className="life-home" href="/">WAJEEH</a>
        <a className="life-back" href="/">← Portfolio</a>
      </nav>

      <header className="life-hero">
        <div className="life-hero-copy">
          <motion.p animate={{ opacity: 1, y: 0 }} className="section-eyebrow" initial={{ opacity: 0, y: -6 }} transition={{ delay: 2.0, duration: 0.5 }}>
            {lifeStory.intro.eyebrow}
          </motion.p>
          <motion.h1 animate={{ opacity: 1, y: 0 }} initial={{ opacity: 0, y: 14 }} transition={{ delay: 2.1, duration: 0.6, ease: 'easeOut' }}>
            {lifeStory.intro.title}
          </motion.h1>
          <motion.p animate={{ opacity: 1, y: 0 }} className="life-description" initial={{ opacity: 0, y: 14 }} transition={{ delay: 2.25, duration: 0.6, ease: 'easeOut' }}>
            {lifeStory.intro.description}
          </motion.p>
          <motion.div animate={{ opacity: 1, y: 0 }} initial={{ opacity: 0, y: 18 }} transition={{ delay: 2.4, duration: 0.6, ease: 'easeOut' }}>
            <SubscribeCard count={count} />
          </motion.div>
        </div>
        <motion.div className="life-hero-art" style={{ y: heroArt }}>
          <motion.div animate={{ opacity: 1, x: 0 }} initial={{ opacity: 0, x: 120 }} transition={{ delay: 2.05, duration: 0.9, ease: [0.2, 0.72, 0.2, 1] }}>
            <div className="character-bob">
              <img alt="Pixel art of Goku riding the Flying Nimbus" className="goku-art" src={goku} />
              <img alt="" className="nimbus-art" src={nimbus} />
            </div>
          </motion.div>
        </motion.div>
        <motion.a animate={{ opacity: 1 }} className="scroll-cue" href="#story" initial={{ opacity: 0 }} transition={{ delay: 3 }}>
          Start from the beginning ↓
        </motion.a>
      </header>

      <main className="life-main" id="story">
        <Timeline />

        <section className="life-end">
          <p className="section-eyebrow">TO BE CONTINUED…</p>
          <h2>The story isn't over.</h2>
          <p className="life-description">Subscribe and you'll get the next chapter by email as soon as it happens.</p>
          <SubscribeCard compact count={count} />
          <p className="life-comments">{lifeStory.comments}</p>
        </section>
      </main>

      <footer className="life-footer">
        <a href="/">← Back to the portfolio</a>
        <span>© {new Date().getFullYear()} Wajeeh Alam</span>
      </footer>
      <Analytics />
    </div>
  )
}
