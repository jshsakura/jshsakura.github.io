import { useEffect, useRef } from 'react'
import { resumeData } from '../data/resume'
import { careerYears, formatShortSpan, formatSpan, formatYears, newestFirst, spanMonths, techUsage } from '../data/career'
import { useLanguage } from '../i18n/useLanguage'

const TEXT = {
  ko: { summary: '소개', skills: '기술', career: '경력', print: '인쇄 / PDF 저장', close: '닫기', freelancer: '프리랜서', experience: (years) => `경력 ${years}` },
  en: { summary: 'Summary', skills: 'Skills', career: 'Experience', print: 'Print / Save as PDF', close: 'Close', freelancer: 'Freelance', experience: (years) => `${years} of experience` },
}

const skillLabel = (group, item, lang) => {
  const used = group.tags?.[item] ? techUsage(resumeData.experience, group.tags[item]) : null
  return used?.projects > 0 ? `${item} (${formatShortSpan(used.months, lang)})` : item
}

// The resume as a plain document, for printing or saving as a PDF. It covers the terminal while it is open.
export default function ResumeSheet({ onClose }) {
  const { lang } = useLanguage()
  const text = TEXT[lang] ?? TEXT.en
  const closeRef = useRef(null)
  const { personal, skills, experience } = resumeData

  useEffect(() => {
    closeRef.current?.focus()
    const onDown = (e) => {
      if (e.key !== 'Escape') return
      e.stopPropagation()
      onClose()
    }
    window.addEventListener('keydown', onDown, true)
    return () => window.removeEventListener('keydown', onDown, true)
  }, [onClose])

  return (
    <div className="rs-scrim" role="dialog" aria-modal="true" aria-label={text.career}>
      <div className="rs-actions">
        <button type="button" onClick={() => window.print()}>{text.print}</button>
        <button type="button" ref={closeRef} onClick={onClose}>{text.close}</button>
      </div>
      <article className="rs-sheet" lang={lang}>
        <header>
          <h1>{lang === 'ko' ? `${personal.nameKo} (${personal.name})` : `${personal.name} (${personal.nameKo})`}</h1>
          <p className="rs-lead">{personal.title} · {text.experience(formatYears(careerYears(experience), lang))}</p>
          <p className="rs-contact">
            <a href={personal.github}>{personal.github.replace('https://', '')}</a>
            <span>{personal.email}</span>
            <span>{personal.location}</span>
          </p>
        </header>

        <section>
          <h2>{text.summary}</h2>
          <p>{personal.bio[lang].join(' ').replace(/\s+/g, ' ')}</p>
        </section>

        <section>
          <h2>{text.skills}</h2>
          <dl className="rs-skills">
            {Object.values(skills).map((group) => (
              <div key={group.name}>
                <dt>{group.name}</dt>
                <dd>{group.items.map((item) => skillLabel(group, item, lang)).join(', ')}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section>
          <h2>{text.career}</h2>
          {experience.map((job) => (
            <div key={job.company} className="rs-job">
              <h3>
                <span>{job.company === 'Freelancer' ? text.freelancer : job.company}</span>
                <span className="rs-when">{job.period} · {formatSpan(spanMonths(job.period), lang)}</span>
              </h3>
              {newestFirst(job.projects).map((project) => (
                <div key={project.name.ko} className="rs-project">
                  <h4>
                    <span>{project.name[lang]}</span>
                    <span className="rs-when">{project.period}</span>
                  </h4>
                  <p>{project.description[lang]}</p>
                  <p className="rs-tech">{project.tech.join(' · ')}</p>
                </div>
              ))}
            </div>
          ))}
        </section>
      </article>
    </div>
  )
}
