// Screenshot + checks: node scripts/review.mjs [baseUrl]
import { chromium } from 'playwright'
import fs from 'node:fs'
const base = process.argv[2] || 'http://localhost:4173/'
const out = new URL('../screenshots-review/', import.meta.url).pathname
fs.mkdirSync(out, { recursive: true })
const axe = fs.readFileSync(new URL('../node_modules/axe-core/axe.min.js', import.meta.url), 'utf8')
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
const report = {}
async function run(name, opts, { full = true, scrollShots = false, disableWebGL = false } = {}) {
  const ctx = await browser.newContext(opts)
  const page = await ctx.newPage()
  const errors = []
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  page.on('pageerror', (e) => errors.push(String(e)))
  if (disableWebGL) await page.addInitScript(() => { HTMLCanvasElement.prototype.getContext = function () { return null } })
  await page.goto(base, { waitUntil: 'load' })
  await page.waitForTimeout(3500)
  await page.screenshot({ path: `${out}${name}-hero.png` })
  const r = await page.evaluate(() => ({
    scrollW: document.documentElement.scrollWidth, clientW: document.documentElement.clientWidth,
    canvas: !!document.querySelector('canvas'),
    canvasHidden: document.querySelector('canvas')?.closest('[aria-hidden="true"]') ? true : false,
    svgFallback: !!document.querySelector('svg[viewBox="0 0 400 400"]'),
    smallTargets: [...document.querySelectorAll('a,button')].filter(e => { const b = e.getBoundingClientRect(); return b.width > 0 && (b.height < 24) && getComputedStyle(e).position !== 'absolute' }).map(e => e.textContent.trim().slice(0, 30)),
  }))
  if (scrollShots) {
    for (const id of ['about', 'experience', 'work', 'contact']) {
      await page.evaluate((i) => document.getElementById(i).scrollIntoView({ behavior: 'instant' }), id)
      await page.waitForTimeout(1500)
      await page.screenshot({ path: `${out}${name}-${id}.png` })
    }
  }
  if (full) {
    await page.evaluate(() => window.scrollTo(0, 0))
    await page.waitForTimeout(800)
    await page.screenshot({ path: `${out}${name}-full.png`, fullPage: true })
  }
  await page.addScriptTag({ content: axe })
  const ax = await page.evaluate(async () => {
    const res = await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'best-practice'] })
    return res.violations.map(v => ({ id: v.id, impact: v.impact, n: v.nodes.length, sample: v.nodes.slice(0, 3).map(n => n.target.join(' ') + ' :: ' + (n.failureSummary || '').slice(0, 160)) }))
  })
  // keyboard: first few tab stops
  await page.evaluate(() => window.scrollTo(0, 0))
  const tabs = []
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press('Tab')
    tabs.push(await page.evaluate(() => { const a = document.activeElement; return `${a.tagName}:${(a.textContent || '').trim().slice(0, 28)} outline=${getComputedStyle(a).outlineStyle}` }))
  }
  if (name.startsWith('desktop-1440')) await page.screenshot({ path: `${out}${name}-focus.png` })
  report[name] = { ...r, errors, axe: ax, tabs }
  await ctx.close()
}
await run('desktop-1440', { viewport: { width: 1440, height: 900 } }, { scrollShots: true })
await run('mobile-390', { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, { scrollShots: true })
await run('mobile-360', { viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true }, { full: false })
await run('reduced-motion-1440', { viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' }, { full: false })
await run('no-webgl-1440', { viewport: { width: 1440, height: 900 } }, { full: false, disableWebGL: true })
await browser.close()
fs.writeFileSync(`${out}review.json`, JSON.stringify(report, null, 2))
console.log(JSON.stringify(report, null, 1))
