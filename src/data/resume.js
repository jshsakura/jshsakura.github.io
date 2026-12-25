// Aggregates the resume content from focused data modules so existing
// imports (`resumeData`, `themes`, `commands`) keep working unchanged.
import { personal } from './personal'
import { skills } from './skills'
import { experience } from './experience'
import { careerYears, formatYears } from './career'

export const resumeData = {
  personal,
  skills,
  experience,
  // Counted from the first job, so it grows by itself.
  totalExperience: formatYears(careerYears(experience), 'en'),
}

export { themes } from './themes'
export { commands } from './commands'
