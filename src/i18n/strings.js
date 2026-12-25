// UI copy that isn't part of the resume data itself (labels, hints, form text).
// Keyed by language, then by feature area.
export const uiStrings = {
  ko: {
    boot: {
      helpHint: "'help' 를 치면 쓸 수 있는 명령어가 나옵니다. 아래 단축키를 눌러도 됩니다.",
    },
    help: {
      title: '명령어 목록',
      tip: 'Tab 으로 자동완성하고, 방향키로 지난 명령을 고르고, Ctrl+L 로 화면을 지웁니다.',
    },
    portfolio: {
      // '{user}' is replaced with a linked <a> element by the component.
      introTemplate: 'GitHub @{user} 에 공개해 둔 프로젝트입니다.',
      loading: 'GitHub 에서 저장소를 불러오고 있습니다.',
      error: '저장소를 불러오지 못했습니다.',
      viewOnGithub: 'GitHub에서 보기',
      empty: '공개한 저장소가 없습니다.',
      active: '개발 중',
      popular: '인기',
    },
    contact: {
      title: '연락처',
      github: 'GitHub',
      blog: '블로그',
      email: '이메일',
      location: '사는 곳',
      formTitle: '메시지 남기기',
      namePlaceholder: '이름',
      emailPlaceholder: '이메일',
      messagePlaceholder: '하고 싶은 이야기를 적어 주세요.',
      validation: '빈칸을 모두 채워 주세요.',
      sendError: '보내지 못했습니다. 위에 적힌 이메일로 보내 주세요.',
      sending: '보내고 있습니다.',
      sendMessage: '보내기',
      sentTitle: '메시지를 보냈습니다.',
      sentBody: '연락 주셔서 고맙습니다. 곧 답장드리겠습니다.',
      sendAnother: '하나 더 보내기',
    },
    skills: {
      title: '기술 스택',
      summary: (years, count) => `${years} · 프로젝트 ${count}건 · 진하게 칠한 것이 주력입니다.`,
    },
    play: { again: '한 판 더', stop: '멈추기' },
    history: { empty: '아직 친 명령어가 없습니다.' },
    chrome: { sidebar: '사이드바 (ctrl+b b)', theme: '테마', language: 'Switch to English' },
    resume: {
      opened: '이력서를 열었습니다. esc 를 누르면 닫힙니다.',
    },
    career: {
      title: (years) => `경력 (${years})`,
      freelancerLabel: '프로젝트',
    },
    lang: {
      current: (lang) => `지금 언어: ${lang}`,
      available: '고를 수 있는 언어: ko, en',
      usage: '사용법: lang [ko|en]',
      switched: (lang) => `${lang === 'ko' ? '한국어' : '영어'}로 바꿨습니다.`,
      invalid: (arg) => `'${arg}' 은 없는 언어입니다. ko 나 en 을 적어 주세요.`,
    },
  },
  en: {
    boot: {
      helpHint: "Type 'help' for available commands. Click the shortcuts below or just start typing.",
    },
    help: {
      title: 'Available Commands:',
      tip: 'Tip: Use Tab for autocomplete, Arrow keys for history, Ctrl+L to clear',
    },
    portfolio: {
      // '{user}' is replaced with a linked <a> element by the component.
      introTemplate: 'Public projects from GitHub @{user}.',
      loading: 'Fetching repositories from GitHub...',
      error: 'Failed to load repositories.',
      viewOnGithub: 'View on GitHub',
      empty: 'No public repositories found.',
      active: 'Actively Developing',
      popular: 'Popular',
    },
    contact: {
      title: 'Get in Touch',
      github: 'GitHub',
      blog: 'Blog',
      email: 'Email',
      location: 'Location',
      formTitle: 'Send me a message:',
      namePlaceholder: 'Name',
      emailPlaceholder: 'Email',
      messagePlaceholder: 'What would you like to discuss?',
      validation: 'All fields are required.',
      sendError: 'Failed to send. Please try again or use the email above.',
      sending: 'Sending...',
      sendMessage: 'Send Message',
      sentTitle: 'Message sent!',
      sentBody: "Thanks for reaching out. I'll get back to you soon.",
      sendAnother: 'Send another',
    },
    skills: {
      title: 'Tech Stack & Expertise',
      summary: (years, count) => `${years} · ${count} projects · the filled item is the main stack.`,
    },
    play: { again: 'again', stop: 'stop' },
    history: { empty: 'No commands in history.' },
    chrome: { sidebar: 'Sidebar (ctrl+b b)', theme: 'Theme', language: '한국어로 바꾸기' },
    resume: {
      opened: 'Opened the printable resume. Press esc to close it.',
    },
    career: {
      title: (years) => `Career Timeline (${years})`,
      freelancerLabel: 'Projects',
    },
    lang: {
      current: (lang) => `Current language: ${lang}`,
      available: 'Available languages: ko, en',
      usage: 'Usage: lang [ko|en]',
      switched: (lang) => `Language switched to ${lang === 'ko' ? 'Korean' : 'English'}.`,
      invalid: (arg) => `Unknown language: '${arg}'. Available: ko, en`,
    },
  },
}
