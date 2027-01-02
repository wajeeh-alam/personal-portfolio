import { useState } from 'react'
import { sectionContent as content } from '../data/sectionContent'
import resume from '../../assets/Wajeeh_Alam-CV.pdf'
import oak from '../../assets/logos/oak-lab.svg'
import oro from '../../assets/logos/oro.webp'
import sprouthacks from '../../assets/logos/sprouthacks.png'
import stemaway from '../../assets/logos/stemaway.png'
import uoft from '../../assets/logos/uoft.png'
import { Intro } from './Intro'
import { LikeButton } from './LikeButton'

const logos = { oak, oro, sprouthacks, stemaway, uoft }
const external = { rel: 'noreferrer', target: '_blank' }

function Projects() {
  const [open, setOpen] = useState(0)
  return (
    <ul className="projects">
      {content.projects.items.map((project, i) => (
        <li className="project" data-open={open === i} key={project.name}>
          <button aria-controls={`project-${i}`} aria-expanded={open === i} className="project-head" onClick={() => setOpen(open === i ? -1 : i)} type="button">
            <span className="project-name">{project.name}</span>
            <span className="project-detail">{project.detail}</span>
            <span aria-hidden="true" className="project-sign" />
          </button>
          <div className="fold" id={`project-${i}`} inert={open !== i}>
            <div>
              <p>{project.description}</p>
              <p className="tech">{project.technologies}</p>
              <a className="text-link" href={project.url} {...external}>Open {project.name} ↗</a>
            </div>
          </div>
        </li>
      ))}
    </ul>
  )
}

/** The two current jobs are cards; hovering one fills the empty space beside its logo. */
function Experience() {
  return (
    <>
      <ul className="jobs">
        {content.experience.current.map((job) => (
          <li key={job.company}>
            <a className={`job job-${job.logo}`} href={job.url} {...external}>
              <span className="job-flag">
                <img alt="" src={logos[job.logo]} />
                <span className="job-more"><strong>{job.more[0]}</strong>{job.more[1]}</span>
              </span>
              <span className="job-text">
                <strong className="job-name">{job.company}</strong>
                <span className="job-title">{job.title}</span>
                <span className="job-detail">{job.detail}</span>
                <span className="job-meta"><time>{job.date}</time><br />{job.place}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
      <ul className="roles">
        {content.experience.earlier.map((role) => (
          <li key={role.company}>
            <a className="role" href={role.url} {...external}><img alt="" src={logos[role.logo]} /><strong>{role.company}</strong><span>{role.title}</span><time>{role.date}</time></a>
          </li>
        ))}
      </ul>
    </>
  )
}

function CopyEmail({ address }: { address: string }) {
  const [state, setState] = useState<'rest' | 'done' | 'fail'>('rest')
  const copy = async () => {
    try { await navigator.clipboard.writeText(address); setState('done') } catch { setState('fail') }
    window.setTimeout(() => setState('rest'), 1800)
  }
  return (
    <button className="btn btn-quiet faces" data-state={state} onClick={copy} type="button">
      <span data-face="rest">Copy address</span>
      <span data-face="done">Copied</span>
      <span data-face="fail">Not copied</span>
      <span className="sr" role="status">{state === 'done' ? 'Email address copied' : ''}</span>
    </button>
  )
}

export function Panel({ id }: { id: string }) {
  const titleId = `${id}-title`
  switch (id) {
    case 'about':
      return (
        <>
          <h1 className="wordmark" id={titleId}><span>WAJEEH</span> <span>ALAM</span></h1>
          <Intro />
          <div className="actions">
            <a className="btn btn-main" href={resume} {...external}>View resume</a>
            <LikeButton />
          </div>
        </>
      )
    case 'experience':
      return (
        <>
          <h2 id={titleId}>{content.experience.title}</h2>
          <Experience />
        </>
      )
    case 'impact':
      return (
        <>
          <h2 id={titleId}>{content.impact.title}</h2>
          <dl className="metrics">
            {content.impact.metrics.map(([value, label]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
          </dl>
          <a className="github" href="https://github.com/wajeeh-alam" {...external}>
            <img alt="Wajeeh Alam's GitHub contribution history" decoding="async" height="104" src="https://ghchart.rshah.org/f58a17/wajeeh-alam" width="663" />
          </a>
        </>
      )
    case 'projects':
      return <><h2 id={titleId}>{content.projects.title}</h2><Projects /></>
    case 'skills':
      return (
        <>
          <h2 id={titleId}>{content.skills.title}</h2>
          <dl className="skills">
            {content.skills.groups.map(([name, tools]) => (
              <div key={name}><dt>{name}</dt><dd>{tools.split(' · ').map((tool) => <span key={tool}>{tool}</span>)}</dd></div>
            ))}
          </dl>
        </>
      )
    case 'awards-interests':
      return (
        <>
          <h2 id={titleId}>{content.awardsInterests.title}</h2>
          <ul className="awards">
            {content.awardsInterests.awards.map(([name, detail]) => <li key={name}><strong>{name.replace(' 🏆', '')}{name.endsWith('🏆') && <i> 🏆</i>}</strong>{detail && <span>{detail}</span>}</li>)}
          </ul>
          <h3>Interests</h3>
          <ul className="interests">
            {content.awardsInterests.interests.map((interest) => <li key={interest}>{interest}</li>)}
            <li><a className="text-link" href={content.awardsInterests.creator[1]} {...external}>{content.awardsInterests.creator[0]} ↗</a></li>
          </ul>
        </>
      )
    default: {
      const links = content.contact.links
      const email = links.find(([label]) => label === 'Email')!
      return (
        <>
          <h2 id={titleId}>{content.contact.title}</h2>
          <div className="actions">
            <a className="btn btn-main" href={email[2]}>Email me</a>
            <CopyEmail address={email[1]} />
          </div>
          <ul className="contacts">
            {links.filter((link) => link !== email).map(([label, value, url]) => (
              <li key={label}><a className="text-link" href={url} title={value} {...(url.startsWith('http') ? external : {})}>{label === 'Phone' ? value : label === 'Instagram' ? `${label}, ${content.about.followers}` : label}</a></li>
            ))}
          </ul>
        </>
      )
    }
  }
}
