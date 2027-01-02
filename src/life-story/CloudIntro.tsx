import { useEffect, useState, type CSSProperties } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import nimbus from '../../assets/images/flying_nimbus.png'

// Overlapping circles [cx, cy, r] that make one lumpy cloud: big puffs on top, a row of small ones underneath.
const PUFF_SHAPE: Array<[number, number, number]> = [
  [92, 118, 56], [170, 86, 74], [262, 98, 66], [326, 132, 48],
  [58, 158, 38], [120, 166, 42], [190, 170, 44], [262, 166, 42], [334, 160, 36],
]

const puffCircles = (dy: number, grow: number) =>
  PUFF_SHAPE.map(([cx, cy, r]) => <circle cx={cx} cy={cy + dy} key={`${cx}-${cy}`} r={r + grow} />)

/** A puffy anime-style cloud: pale outline, blue-shaded underside, white body, small highlights. */
export function Puff({ className, style }: { className?: string, style?: CSSProperties }) {
  return (
    <svg aria-hidden="true" className={className} style={style} viewBox="0 0 400 230">
      <g fill="#a9dcee">{puffCircles(10, 3)}</g>
      <g fill="#d3eff8">{puffCircles(0, 3)}</g>
      <g fill="#cdeef8">{puffCircles(6, 0)}</g>
      <g fill="#ffffff">{puffCircles(-2, -1)}</g>
      <g fill="#ffffff" opacity=".95">
        <ellipse cx="150" cy="50" rx="26" ry="11" transform="rotate(-12 150 50)" />
        <ellipse cx="250" cy="66" rx="18" ry="8" transform="rotate(-8 250 66)" />
      </g>
    </svg>
  )
}

// Each cloud: [left %, top %, width vw, side]. Two banks that cover the screen and then split apart.
const CLOUDS: Array<[number, number, number, 'left' | 'right']> = [
  [-18, -14, 62, 'left'], [-24, 22, 70, 'left'], [-14, 58, 64, 'left'], [8, 6, 52, 'left'], [4, 42, 56, 'left'], [-6, 78, 60, 'left'],
  [52, -16, 64, 'right'], [58, 20, 66, 'right'], [50, 56, 62, 'right'], [34, 0, 48, 'right'], [38, 36, 54, 'right'], [44, 76, 64, 'right'],
]

const HOLD = 1.05
const PART = 1.15

export function CloudIntro() {
  const [show, setShow] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches)

  useEffect(() => {
    if (!show) return
    const finish = () => setShow(false)
    const timer = window.setTimeout(finish, (HOLD + PART) * 1000)
    window.addEventListener('keydown', finish)
    document.documentElement.classList.add('intro-playing')
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('keydown', finish)
      document.documentElement.classList.remove('intro-playing')
    }
  }, [show])

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          aria-hidden="true"
          className="cloud-intro"
          exit={{ opacity: 0 }}
          onClick={() => setShow(false)}
          transition={{ duration: 0.25 }}
        >
          <motion.div
            animate={{ opacity: 0 }}
            className="cloud-intro-fill"
            initial={{ opacity: 1 }}
            transition={{ delay: HOLD + 0.1, duration: PART * 0.7, ease: 'easeOut' }}
          />
          {CLOUDS.map(([left, top, width, side], index) => (
            <motion.div
              animate={{ x: side === 'left' ? '-120vw' : '120vw', y: top < 30 ? '-8vh' : top > 60 ? '8vh' : 0 }}
              className="cloud-intro-puff"
              initial={{ x: 0, y: 0 }}
              key={index}
              style={{ left: `${left}%`, top: `${top}%`, width: `${width}vw` }}
              transition={{ delay: HOLD + (index % 6) * 0.04, duration: PART, ease: [0.65, 0, 0.35, 1] }}
            >
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 2.4, ease: 'easeInOut', repeat: Infinity, delay: (index % 4) * 0.3 }}
              >
                <Puff />
              </motion.div>
            </motion.div>
          ))}
          <motion.div
            animate={{ opacity: [0, 1, 1, 0], scale: [0.92, 1, 1, 1.08] }}
            className="cloud-intro-title"
            transition={{ duration: HOLD + 0.35, times: [0, 0.3, 0.75, 1], ease: 'easeOut' }}
          >
            <span>WAJEEH</span>
            <strong>LIFE STORY</strong>
          </motion.div>
          <motion.div
            animate={{ x: '130vw' }}
            className="cloud-intro-nimbus"
            initial={{ x: '-30vw' }}
            transition={{ delay: HOLD - 0.35, duration: 0.9, ease: [0.5, 0, 0.3, 1] }}
          >
            <span className="cloud-intro-trail" />
            <img alt="" src={nimbus} />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
