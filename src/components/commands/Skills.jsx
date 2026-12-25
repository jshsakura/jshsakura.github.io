import { useState, useEffect } from 'react'
import { resumeData } from '../../data/resume'
import { careerMonths, formatShortSpan, formatSpan, techUsage } from '../../data/career'
import { useLanguage } from '../../i18n/useLanguage'
import { uiStrings } from '../../i18n/strings'

const BAR_DELAY_STEP_MS = 150

// One skill group. The bar is the share of the career in which the group was used, taken from the projects.
function SkillGroup({ group, usage, share, strings, lang, theme, delay }) {
  const [width, setWidth] = useState(0)

  useEffect(() => {
    const timer = setTimeout(() => setWidth(share), delay)
    return () => clearTimeout(timer)
  }, [share, delay])

  return (
    <div className="mb-6">
      <div className="flex justify-between items-center mb-3">
        <span className="text-xs font-medium" style={{ color: group.color }}>{group.name}</span>
        {usage.projects > 0 && (
          <span className="text-xs" style={{ color: theme.comment }}>
            {formatSpan(usage.months, lang)} · {strings.projects(usage.projects)}
          </span>
        )}
      </div>

      {usage.projects > 0 && (
        <div className="h-1.5 rounded-full relative" style={{ backgroundColor: `${theme.fg}10`, marginBottom: '9px' }}>
          <div
            className="h-full rounded-full progress-bar-fill"
            style={{ width: `${width}%`, background: `linear-gradient(90deg, ${group.color}, ${group.color}88)` }}
          />
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {group.items.map((item) => {
          const used = group.tags?.[item] ? techUsage(resumeData.experience, group.tags[item]) : null
          return (
            <span
              key={item}
              className="text-xs rounded"
              style={{ padding: '4px 10px', backgroundColor: `${group.color}18`, color: group.color, border: `1px solid ${group.color}30` }}
            >
              {item}
              {used?.projects > 0 && <span style={{ color: theme.comment }}> · {formatShortSpan(used.months, lang)}</span>}
            </span>
          )
        })}
      </div>
    </div>
  )
}

export default function Skills({ theme }) {
  const { lang } = useLanguage()
  const strings = uiStrings[lang].skills
  const total = careerMonths(resumeData.experience)

  return (
    <div className="space-y-2">
      <div className="text-base font-semibold mb-4" style={{ color: theme.accent }}>{strings.title}</div>
      {Object.values(resumeData.skills).map((group, index) => {
        const usage = techUsage(resumeData.experience, Object.values(group.tags ?? {}).flat())
        return (
          <SkillGroup
            key={group.name}
            group={group}
            usage={usage}
            share={total > 0 ? Math.min(100, (usage.months / total) * 100) : 0}
            strings={strings}
            lang={lang}
            theme={theme}
            delay={index * BAR_DELAY_STEP_MS}
          />
        )
      })}
      <div className="text-xs" style={{ color: theme.comment }}>{strings.note}</div>
    </div>
  )
}
