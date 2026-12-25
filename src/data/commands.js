// Visible command definitions, used by Help and autocomplete (VISIBLE_COMMANDS
// in useTerminal.js is derived from c.cmd.split(' ')[0]). Command names stay
// English; descriptions are localized per language.
export const commands = [
  { cmd: 'help', desc: { ko: '명령어 목록', en: 'Show available commands' } },
  { cmd: 'whoami', desc: { ko: '자기소개', en: 'About me' } },
  { cmd: 'skills', desc: { ko: '기술 스택', en: 'Tech stack & expertise' } },
  { cmd: 'career', desc: { ko: '경력', en: 'Work experience timeline' } },
  { cmd: 'projects', desc: { ko: 'GitHub 공개 프로젝트 (portfolio 라고 쳐도 됩니다)', en: 'Open-source projects from GitHub (alias: portfolio)' } },
  { cmd: 'contact', desc: { ko: '연락처', en: 'How to reach me' } },
  { cmd: 'resume', desc: { ko: '인쇄용 이력서 (PDF 로 저장할 수 있습니다)', en: 'The resume as a printable page (save it as a PDF)' } },
  { cmd: 'neofetch', desc: { ko: '시스템 정보', en: 'System info (developer style)' } },
  { cmd: 'theme [name]', desc: { ko: '테마 바꾸기 (theme 만 치면 19개가 다 나옵니다)', en: 'Change terminal theme (type "theme" to see all 19 themes)' } },
  { cmd: 'lang [ko|en]', desc: { ko: '언어 바꾸기', en: 'Switch language / 언어 변경' } },
  { cmd: 'tab [new|close|next|prev]', desc: { ko: '탭 열기, 닫기, 넘기기 (ctrl+b 누른 다음 c, x, n, p)', en: 'Open, close or switch tabs (ctrl+b, then c, x, n, p)' } },
  { cmd: 'toys', desc: { ko: '장난감과 게임 목록 (pipes, donut, fire, snake 등)', en: 'Screen toys and games (pipes, donut, fire, snake and more)' } },
  { cmd: 'weather [sky]', desc: { ko: '서울 날씨와 날씨 따라 바뀌는 배경 (sky 를 적으면 배경을 고릅니다)', en: 'Weather in Seoul and the sky that follows it (give a sky to change it)' } },
  { cmd: 'secrets', desc: { ko: '찾은 숨은 기능과 남은 힌트', en: 'Hidden features you found, and hints for the rest' } },
  { cmd: 'clear', desc: { ko: '화면 지우기', en: 'Clear terminal' } },
  { cmd: 'github', desc: { ko: 'GitHub 프로필 열기', en: 'Open GitHub profile' } },
  { cmd: 'repo', desc: { ko: '이 사이트 저장소 열기', en: "Open this site's repository" } },
  { cmd: 'history', desc: { ko: '지난 명령어', en: 'Show command history' } },
  { cmd: 'date', desc: { ko: '오늘 날짜와 시간', en: 'Show current date & time' } },
  { cmd: 'echo [text]', desc: { ko: '적은 글을 그대로 출력', en: 'Print text to terminal' } },
]
