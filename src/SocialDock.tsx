import Dock from './Dock'

type IconProps = { className?: string }

function GitHubIcon({ className }: IconProps) {
  return <svg className={className} viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.69c-2.78.6-3.37-1.18-3.37-1.18-.46-1.15-1.11-1.46-1.11-1.46-.91-.62.07-.61.07-.61 1 .07 1.53 1 1.53 1 .9 1.52 2.35 1.08 2.92.82.09-.64.35-1.08.64-1.33-2.22-.25-4.56-1.1-4.56-4.93 0-1.09.4-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02A9.6 9.6 0 0 1 12 6.48a9.7 9.7 0 0 1 2.5.33c1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.35 4.67-4.58 4.92.36.31.68.9.68 1.82v2.7c0 .26.18.57.69.48A10 10 0 0 0 12 2Z" /></svg>
}

function LinkedInIcon({ className }: IconProps) {
  return <svg className={className} viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.47-.9 1.63-1.85 3.36-1.85 3.61 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12Zm1.78 13.02H3.56V9h3.56v11.45ZM22.23 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.23 0Z" /></svg>
}

function MailIcon({ className }: IconProps) {
  return <svg className={className} viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20 4H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h16a2 2 0 0 0 2-2V6c0-1.1-.9-2-2-2Zm0 4-8 5-8-5V6l8 5 8-5v2Z" /></svg>
}

function InstagramIcon({ className }: IconProps) {
  return <svg className={className} viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7.4 2h9.2A5.4 5.4 0 0 1 22 7.4v9.2a5.4 5.4 0 0 1-5.4 5.4H7.4A5.4 5.4 0 0 1 2 16.6V7.4A5.4 5.4 0 0 1 7.4 2Zm-.18 2A3.22 3.22 0 0 0 4 7.22v9.56A3.22 3.22 0 0 0 7.22 20h9.56A3.22 3.22 0 0 0 20 16.78V7.22A3.22 3.22 0 0 0 16.78 4H7.22ZM17.7 5.5a.8.8 0 1 1 0 1.6.8.8 0 0 1 0-1.6ZM12 6.8A5.2 5.2 0 1 1 6.8 12 5.2 5.2 0 0 1 12 6.8Zm0 2A3.2 3.2 0 1 0 15.2 12 3.2 3.2 0 0 0 12 8.8Z" /></svg>
}

function MusicIcon({ className }: IconProps) { return <svg className={className} viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M19 3v12.2a3.8 3.8 0 1 1-2-3.35V7.05l-8 2v8.15a3.8 3.8 0 1 1-2-3.35V5.5L19 3Z" /></svg> }
function ResumeIcon({ className }: IconProps) { return <svg className={className} viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6 2h9l4 4v16H6V2Zm8 1.8V7h3.2L14 3.8ZM8 11v2h8v-2H8Zm0 4v2h8v-2H8Z" /></svg> }
function TopIcon({ className }: IconProps) { return <svg className={className} viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4 5h16v2H4V5Zm8 4 6 6-1.4 1.4-3.6-3.6V21h-2v-8.2l-3.6 3.6L6 15l6-6Z" /></svg> }

const open = (url: string) => window.open(url, '_blank', 'noopener,noreferrer')
const socials = [
  { label: 'GitHub', icon: <GitHubIcon />, onClick: () => open('https://github.com/rishabrawat9000-ux') },
  { label: 'LinkedIn', icon: <LinkedInIcon />, onClick: () => open('https://www.linkedin.com/in/rishabrawat9000') },
  { label: 'Instagram', icon: <InstagramIcon />, onClick: () => open('https://www.instagram.com/rishab_nuos/?hl=en') },
  { separator: true }, { label: 'Send email', icon: <MailIcon />, onClick: () => { window.location.href = 'mailto:rishab420rawat@gmail.com' } },
  { label: 'Music playlist', icon: <MusicIcon />, onClick: () => open('https://music.youtube.com/playlist?list=PLF6qTvjZIZ5Y&si=GKVLv8lmhzUtmXNH&drli=1') },
  { separator: true }, { label: 'Download CV', icon: <ResumeIcon />, onClick: () => { window.location.href = '/rishab-rawat-resume.pdf' } },
  { label: 'Back to top', icon: <TopIcon />, onClick: () => window.scrollTo({ top: 0, behavior: 'smooth' }) },
]

export default function SocialDock() {
  return <div className="social-dock"><Dock items={socials} baseItemSize={66} magnification={99} panelHeight={94} distance={230} gap={22} accentColor="#e10600" /></div>
}
