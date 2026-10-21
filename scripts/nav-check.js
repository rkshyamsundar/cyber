#!/usr/bin/env node
/**
 * Nav regression check — captures a computed-style + geometry signature of
 * the navbar across routes, widths, themes and Simple Mode.
 *
 *   node scripts/nav-check.js capture <baseUrl>   → scripts/baseline/nav.json
 *   node scripts/nav-check.js verify  <baseUrl>   → exit 1 on any difference
 *
 * The navbar lives outside [data-design="v2"], so this signature must be
 * byte-identical before and after the redesign.
 */
const { spawn } = require('node:child_process')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')

const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const mode = process.argv[2] || 'verify'
const base = (process.argv[3] || 'http://localhost:5199').replace(/\/$/, '')
const outFile = path.join(__dirname, 'baseline', 'nav.json')

const ROUTES = [
  '/',
  '/scam-checker',
  '/digital-arrest-trainer',
  '/app-scanner',
  '/pause-protect',
  '/report-scam',
  '/step3',
  '/scam-radar',
  '/learn',
  '/about',
  '/missing-route',
]
const WIDTHS = [390, 1440]
const THEMES = ['light', 'dark']
const SIMPLE = [false, true]

const PROPS = [
  'display', 'position', 'top', 'zIndex', 'height', 'width',
  'paddingTop', 'paddingBottom', 'paddingLeft', 'paddingRight',
  'marginTop', 'backgroundColor', 'color', 'borderTopColor', 'borderTopWidth',
  'borderRadius', 'boxShadow', 'fontFamily', 'fontSize', 'fontWeight',
  'letterSpacing', 'textTransform', 'backdropFilter', 'transform',
  'justifyContent', 'alignItems', 'gap', 'opacity', 'overflow',
]

const SELECTORS = {
  header: '.site-nav',
  wordmark: '.site-nav a[aria-label]',
  tabs: '.nav-tabs',
  activeTab: '.nav-tab-active',
  pill: '.nav-pill',
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms))

async function main() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nav-check-'))
  const port = 9600 + Math.floor(Math.random() * 300)
  const chrome = spawn(
    CHROME,
    [
      '--headless=new',
      `--remote-debugging-port=${port}`,
      `--user-data-dir=${dir}`,
      '--no-first-run',
      '--disable-gpu',
      'about:blank',
    ],
    { stdio: 'ignore' },
  )

  try {
    await wait(1500)
    const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()
    const page = targets.find((t) => t.type === 'page')
    const ws = new WebSocket(page.webSocketDebuggerUrl)
    let id = 0
    const send = (method, params) => ws.send(JSON.stringify({ id: ++id, method, params }))
    const pending = new Map()
    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data)
      if (msg.id && pending.has(msg.id)) {
        pending.get(msg.id)(msg.result)
        pending.delete(msg.id)
      }
    }
    const call = (method, params) =>
      new Promise((resolve) => {
        pending.set(id + 1, resolve)
        send(method, params)
      })
    const evaluate = async (expression) => {
      const result = await call('Runtime.evaluate', { expression, returnByValue: true })
      return result?.result?.value
    }

    await new Promise((r) => (ws.onopen = r))
    await call('Page.enable')
    await call('Runtime.enable')

    const signature = {}
    for (const width of WIDTHS) {
      await call('Emulation.setDeviceMetricsOverride', {
        width,
        height: 900,
        deviceScaleFactor: 1,
        mobile: width < 500,
      })
      for (const theme of THEMES) {
        for (const simple of SIMPLE) {
          await call('Emulation.setEmulatedMedia', {
            features: [{ name: 'prefers-color-scheme', value: theme }],
          })
          for (const route of ROUTES) {
            await call('Page.addScriptToEvaluateOnNewDocument', {
              source: `localStorage.setItem('cybersafe:theme', ${JSON.stringify(theme)});
                       sessionStorage.setItem('cybersafe:simple-mode', ${JSON.stringify(simple ? '1' : '0')});`,
            })
            await call('Page.navigate', { url: base + route })
            // Wait for the intro curtain to finish, then let the nav settle.
            await wait(500)
            for (let i = 0; i < 24; i++) {
              const gone = await evaluate(
                `(() => { const p = document.querySelector('.preloader'); return !p || getComputedStyle(p).display === 'none' })()`,
              )
              if (gone) break
              await wait(250)
            }
            await wait(600)
            const key = `${width}|${theme}|${simple ? 'simple' : 'full'}|${route}`
            const expr = `(() => {
                const props = ${JSON.stringify(PROPS)};
                const out = {};
                for (const [name, sel] of Object.entries(${JSON.stringify(SELECTORS)})) {
                  const el = document.querySelector(sel);
                  if (!el) { out[name] = null; continue; }
                  const cs = getComputedStyle(el);
                  const rect = el.getBoundingClientRect();
                  const styles = {};
                  for (const p of props) styles[p] = cs[p];
                  out[name] = {
                    rect: [rect.x, rect.y, rect.width, rect.height].map((n) => Math.round(n * 2) / 2),
                    styles,
                  };
                }
                out.theme = document.documentElement.dataset.theme;
                return JSON.stringify(out);
              })()`
            // Wait until two consecutive samples agree — the nav pill animates.
            let sample = await evaluate(expr)
            for (let attempt = 0; attempt < 5; attempt++) {
              await wait(450)
              const next = await evaluate(expr)
              if (next === sample) break
              sample = next
            }
            signature[key] = JSON.parse(sample)
          }
        }
      }
    }

    ws.close()
    if (mode === 'capture') {
      fs.mkdirSync(path.dirname(outFile), { recursive: true })
      fs.writeFileSync(outFile, JSON.stringify(signature, null, 2))
      console.log(`Captured ${Object.keys(signature).length} nav signatures → ${outFile}`)
      return 0
    }

    if (!fs.existsSync(outFile)) {
      console.error(`No baseline at ${outFile}. Run: node scripts/nav-check.js capture`)
      return 1
    }
    const baseline = JSON.parse(fs.readFileSync(outFile, 'utf8'))
    const diffs = []
    for (const key of new Set([...Object.keys(baseline), ...Object.keys(signature)])) {
      const a = JSON.stringify(baseline[key])
      const b = JSON.stringify(signature[key])
      if (a !== b) {
        const before = baseline[key] || {}
        const after = signature[key] || {}
        for (const el of Object.keys({ ...before, ...after })) {
          if (JSON.stringify(before[el]) !== JSON.stringify(after[el])) {
            diffs.push(`${key} :: ${el || 'missing'}`)
          }
        }
      }
    }
    if (diffs.length) {
      console.error(`Nav regression: ${diffs.length} difference(s)`)
      for (const d of diffs.slice(0, 20)) console.error('  ' + d)
      return 1
    }
    console.log(`Nav OK: ${Object.keys(signature).length} signatures identical to baseline`)
    return 0
  } finally {
    chrome.kill()
  }
}

main().then(
  (code) => process.exit(code),
  (err) => {
    console.error(err)
    process.exit(1)
  },
)
