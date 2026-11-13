/**
 * Utilitários compartilhados entre os scripts de `scripts/` (prerender,
 * color-audit) que abrem o site num Chromium headless via `playwright-core`.
 */
import { readdir } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { join } from 'node:path'

import { chromium } from 'playwright-core'

import team from '../src/data/team.json' with { type: 'json' }

// Rotas estáticas do site (os posts do blog ganham meta tags no Worker do blog).
export const ROUTES = ['/', '/sobre', '/abordagem', '/servicos', '/contato', '/blog', '/faq', '/privacidade']

export const AUTHOR_ROUTES = team.filter(member => member.isAuthor).map(member => `/blog/autor/${member.slug}`)

export const resolveChromium = async () => {
  if (process.env.PRERENDER_CHROMIUM) return process.env.PRERENDER_CHROMIUM
  const base = '/opt/pw-browsers'
  if (existsSync(base)) {
    const dir = (await readdir(base)).find(d => /^chromium-\d+$/.test(d))
    const candidate =
      dir && ['chrome-linux', 'chrome-linux64'].map(arch => join(base, dir, arch, 'chrome')).find(existsSync)
    if (candidate) return candidate
  }
  try {
    return chromium.executablePath()
  } catch {
    return undefined
  }
}

// Blog index request (`${VITE_POSTS_API_URL}/index`), as seen by the prerender browser
export const isBlogIndexRequest = url => new URL(url).pathname === '/index'

export const describeIndexResponse = ({ status, headers }) => {
  const mitigated = headers['cf-mitigated']
  const server = headers.server
  return [`HTTP ${status}`, mitigated && `cf-mitigated: ${mitigated}`, server && `server: ${server}`]
    .filter(Boolean)
    .join(', ')
}
