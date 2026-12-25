import test from 'node:test'
import assert from 'node:assert/strict'
import { parsePeriod, spanMonths, coveredMonths, formatSpan, formatShortSpan, formatYears, careerMonths, careerYears, newestFirst, techUsage } from './career.js'
import { experience } from './experience.js'
import { skills } from './skills.js'

const NOW = new Date(2026, 11, 25)
const jobs = [
  { period: '2020.01 ~ Present', projects: [
    { period: '2021.01 ~ 2021.06', tech: ['Java', 'Spring'] },
    { period: '2021.04 ~ 2021.12', tech: ['Java'] },
    { period: '2026.03 ~ Present', tech: ['React'] },
  ] },
  { period: '2014.10 ~ 2019.12', projects: [{ period: '2015.01 ~ 2015.01', tech: ['Python'] }] },
]

test('a period counts both its first and last month', () => {
  assert.equal(spanMonths('2014.10 ~ 2020.04', NOW), 67)
  assert.equal(spanMonths('2019.03 ~ 2019.03', NOW), 1)
  assert.equal(spanMonths('2019.03', NOW), 1)
})

test('Present means the current month', () => {
  assert.equal(spanMonths('2026.03 ~ Present', NOW), 10)
  assert.equal(parsePeriod('2026.03 ~ Present', NOW).end, 2026 * 12 + 11)
})

test('a period that ends before it starts is one month, not negative', () => {
  assert.equal(spanMonths('2027.05 ~ Present', NOW), 1)
})

test('overlapping periods are counted once', () => {
  assert.equal(coveredMonths(['2021.01 ~ 2021.06', '2021.04 ~ 2021.12'], NOW), 12)
  assert.equal(coveredMonths(['2021.01 ~ 2021.12', '2021.03 ~ 2021.04'], NOW), 12)
  assert.equal(coveredMonths(['2021.01 ~ 2021.02', '2022.01 ~ 2022.02'], NOW), 4)
  assert.equal(coveredMonths([], NOW), 0)
})

test('spans read as years and months in both languages', () => {
  assert.equal(formatSpan(67, 'en'), '5y 7m')
  assert.equal(formatSpan(67, 'ko'), '5년 7개월')
  assert.equal(formatSpan(24, 'ko'), '2년')
  assert.equal(formatSpan(7, 'en'), '7m')
  assert.equal(formatSpan(0, 'en'), '0m')
  assert.equal(formatShortSpan(67, 'en'), '5y')
  assert.equal(formatShortSpan(7, 'ko'), '7개월')
  assert.equal(formatYears(12, 'ko'), '12년 이상')
  assert.equal(formatYears(12, 'en'), '12+ years')
})

test('the career runs from the first job to now', () => {
  assert.equal(careerMonths(jobs, NOW), 147)
  assert.equal(careerYears(jobs, NOW), 12)
  assert.equal(careerYears([], NOW), 0)
})

test('newestFirst sorts by start and leaves the list it was given alone', () => {
  const projects = jobs[0].projects
  const sorted = newestFirst(projects, NOW)
  assert.equal(sorted[0].period, '2026.03 ~ Present')
  assert.equal(sorted[2].period, '2021.01 ~ 2021.06')
  assert.equal(projects[0].period, '2021.01 ~ 2021.06')
})

test('techUsage counts projects and the months they cover', () => {
  const java = techUsage(jobs, ['Java', 'Spring'], NOW)
  assert.equal(java.projects, 2)
  assert.equal(java.months, 12)
  const none = techUsage(jobs, ['COBOL'], NOW)
  assert.equal(none.projects, 0)
  assert.equal(none.months, 0)
})

test('every project in the resume has a readable period and tech tags', () => {
  const projects = experience.flatMap((job) => job.projects)
  assert.ok(projects.every((project) => /^\d{4}\.\d{2} ~ (\d{4}\.\d{2}|Present)$/.test(project.period)))
  assert.ok(projects.every((project) => project.tech.length > 0))
  assert.ok(experience.every((job) => /^\d{4}\.\d{2} ~ (\d{4}\.\d{2}|Present)$/.test(job.period)))
})

test('every skill tag points at a tag some project uses', () => {
  const used = new Set(experience.flatMap((job) => job.projects).flatMap((project) => project.tech))
  const tags = Object.values(skills).flatMap((group) => Object.values(group.tags ?? {}).flat())
  assert.equal(tags.filter((tag) => !used.has(tag)).length, 0)
  const labelled = Object.values(skills).flatMap((group) => Object.keys(group.tags ?? {}).filter((label) => !group.items.includes(label)))
  assert.equal(labelled.length, 0)
})
