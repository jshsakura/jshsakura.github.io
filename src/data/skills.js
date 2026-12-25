// Skill groups. `tags` says which project tech tags (see experience.js) back an item, so the view can show
// how long and in how many projects it was used. An item without tags is shown without numbers.
export const skills = {
  backend: {
    name: 'Backend',
    items: ['Java Spring', 'SpringBoot', 'ASP.NET', 'Python', 'Node.js'],
    tags: { 'Java Spring': ['Java', 'Spring', 'SpringBoot'], SpringBoot: ['SpringBoot'], 'ASP.NET': ['ASP.NET'], Python: ['Python'] },
    color: '#40a02b',
  },
  frontend: {
    name: 'Frontend',
    items: ['React', 'Nexacro', 'WebSquare', 'Next.js'],
    tags: { React: ['React'], Nexacro: ['Nexacro'], WebSquare: ['WebSquare'] },
    color: '#61dafb',
  },
  mobile: {
    name: 'Mobile',
    items: ['Android (Java)', 'iOS (Swift)'],
    tags: { 'Android (Java)': ['Android'], 'iOS (Swift)': ['iOS', 'Swift'] },
    color: '#179299',
  },
  database: {
    name: 'Database',
    items: ['Oracle', 'PostgreSQL', 'MySQL'],
    tags: { Oracle: ['Oracle'], PostgreSQL: ['PostgreSQL'] },
    color: '#f59e0b',
  },
  platform: {
    name: 'Platform',
    items: ['ServiceNow'],
    tags: { ServiceNow: ['ServiceNow', 'App Engine'] },
    color: '#62d84e',
  },
  devops: {
    name: 'DevOps & Others',
    items: ['REST API', 'SSO', 'API Gateway', 'Git', 'Docker', 'CI/CD'],
    tags: { 'REST API': ['API'], SSO: ['SSO'] },
    color: '#a78bfa',
  },
  ai: {
    name: 'With AI Tools',
    items: ['Claude Code', 'Codex', 'Gemini', 'GLM'],
    color: '#f97316',
  },
}
