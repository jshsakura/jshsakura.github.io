import { resumeData } from '../../data/resume'
import { careerYears, formatYears } from '../../data/career'
import { useLanguage } from '../../i18n/useLanguage'
import { uiStrings } from '../../i18n/strings'

function SkillGroup({ group, theme }) {
  return (
    <div className="mb-5">
      <div className="text-xs font-medium mb-2" style={{ color: group.color }}>{group.name}</div>
      <div className="flex flex-wrap gap-2">
        {group.items.map((item) => {
          const isCore = group.core?.includes(item)
          return (
            <span
              key={item}
              className="text-xs rounded"
              style={{
                padding: '4px 10px',
                backgroundColor: isCore ? group.color : `${group.color}18`,
                color: isCore ? theme.bg : group.color,
                border: `1px solid ${isCore ? group.color : `${group.color}30`}`,
                fontWeight: isCore ? 700 : 400,
              }}
            >
              {item}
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
  const projectCount = resumeData.experience.reduce((sum, job) => sum + job.projects.length, 0)

  return (
    <div>
      <div className="text-base font-semibold mb-1" style={{ color: theme.accent }}>{strings.title}</div>
      <div className="text-xs mb-5" style={{ color: theme.comment }}>
        {strings.summary(formatYears(careerYears(resumeData.experience), lang), projectCount)}
      </div>
      {Object.values(resumeData.skills).map((group) => <SkillGroup key={group.name} group={group} theme={theme} />)}
    </div>
  )
}
