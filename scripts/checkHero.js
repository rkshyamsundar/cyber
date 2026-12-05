#!/usr/bin/env node
/**
 * Check the hero brand line: it renders, it is legible, it never collides
 * with the nav, the headline, the phone or the emergency button, it fades out
 * with the story, and Simple Mode keeps it static.
 *
 *   node scripts/checkHero.js [url]
 */
const { spawn } = require('node:child_process')
const os = require('node:os')
const path = require('node:path')
const fs = require('node:fs')

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const url = process.argv[2] || 'http://localhost:5173/'

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

function overlaps(a, b) {
  return a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom
}

async function run(width, height, theme) {
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cdp-'))
  const port = 9222 + Math.floor(Math.random() * 500)
  const chrome = spawn(
    CHROME,
    [
      '--headless=new',
      `--remote-debugging-port=${port}`,
      `--user-data-dir=${userDataDir}`,
      `--window-size=${width},${height}`,
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-gpu',
      '--hide-scrollbars',
      'about:blank',
    ],
    { stdio: 'ignore' },
  )

  let target = null
  for (let i = 0; i < 40 && !target; i++) {
    await sleep(250)
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()
      target = list.find((t) => t.type === 'page')
    } catch {
      /* not up yet */
    }
  }
  if (!target) throw new Error('Could not reach Chrome DevTools')

  const ws = new WebSocket(target.webSocketDebuggerUrl)
  let id = 0
  const pending = new Map()
  const consoleErrors = []

  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const msgId = ++id
      pending.set(msgId, { resolve, reject })
      ws.send(JSON.stringify({ id: msgId, method, params }))
    })

  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(ev.data)
    if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
      consoleErrors.push(msg.params.args.map((a) => a.value ?? a.description).join(' '))
    }
    if (msg.method === 'Runtime.exceptionThrown') {
      consoleErrors.push(msg.params.exceptionDetails.text)
    }
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id)
      pending.delete(msg.id)
      if (msg.error) reject(new Error(JSON.stringify(msg.error)))
      else resolve(msg.result)
    }
  })

  await new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve, { once: true })
    ws.addEventListener('error', reject, { once: true })
  })

  const evaluate = async (expression) => {
    const { result, exceptionDetails } = await send('Runtime.evaluate', {
      returnByValue: true,
      expression,
      awaitPromise: true,
    })
    if (exceptionDetails) throw new Error(exceptionDetails.text)
    return result.value
  }

  await send('Page.enable')
  await send('Runtime.enable')
  await send('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: 1,
    mobile: width < 768,
  })
  await send('Page.navigate', { url })
  await sleep(1500)
  await evaluate(`document.documentElement.setAttribute('data-theme', '${theme}')`)

  // wait for the intro curtain to clear
  for (let i = 0; i < 40; i++) {
    const done = await evaluate(`!document.body.classList.contains('is-intro')`)
    if (done) break
    await sleep(300)
  }
  await sleep(2600)

  const state = await evaluate(`(() => {
    const rect = (sel) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height };
    };
    const words = [...document.querySelectorAll('.hero__word')];
    const accent = document.querySelector('.hero__word--accent');
    const cs = accent ? getComputedStyle(accent) : null;
    return {
      text: document.querySelector('.hero__tagline')?.innerText?.replace(/\\s+/g, ' ').trim(),
      words: words.map((w) => w.textContent),
      wordOpacity: words.map((w) => Number(getComputedStyle(w).opacity).toFixed(2)),
      accentColor: cs?.color,
      accentShadow: cs?.textShadow,
      accentWeight: cs?.fontWeight,
      underlineTransform: accent ? getComputedStyle(accent, '::after').transform : null,
      quietColor: words[0] ? getComputedStyle(words[0]).color : null,
      tagline: rect('.hero__tagline'),
      nav: rect('.site-nav'),
      headline: rect('.beat[data-beat="quiet"] .beat__title'),
      phone: rect('.phone'),
      emergency: rect('.a[aria-label^="Emergency"]'),
      cta: rect('.beat[data-beat="turn"] .beat__cta'),
      overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    };
  })()`)

  // the story advances: the brand line should leave with the first scene
  const fade = await evaluate(`(async () => {
    const hero = document.querySelector('#hero');
    const height = hero.getBoundingClientRect().height;
    window.scrollTo(0, Math.round(height * 0.75));
    await new Promise((r) => setTimeout(r, 1400));
    const el = document.querySelector('.hero__tagline');
    const cs = getComputedStyle(el);
    return { scrollY: Math.round(window.scrollY), opacity: Number(cs.opacity).toFixed(2), transform: cs.transform };
  })()`)

  console.log(`\n=== ${width}x${height} · ${theme} ===`)
  console.log(`text        : ${state.text}`)
  console.log(`words       : ${state.words.join(' | ')}`)
  console.log(`opacity     : ${state.wordOpacity.join(', ')}`)
  console.log(`quiet color : ${state.quietColor}`)
  console.log(`accent      : ${state.accentColor} · weight ${state.accentWeight}`)
  console.log(`glow        : ${state.accentShadow}`)
  console.log(`underline   : ${state.underlineTransform}`)
  const t = state.tagline
  if (t) {
    console.log(`tagline box : x=${Math.round(t.left)} y=${Math.round(t.top)} w=${Math.round(t.width)} h=${Math.round(t.height)}`)
    const clash = (label, box) => {
      if (!box) return
      if (overlaps(t, box)) console.log(`  !! overlaps ${label}`)
    }
    clash('nav', state.nav)
    clash('headline', state.headline)
    clash('phone', state.phone)
    clash('emergency button', state.emergency)
    clash('CTA row', state.cta)
  }
  console.log(`overflow    : ${state.overflow ? 'YES' : 'none'} (${state.scrollWidth}/${state.clientWidth})`)
  console.log(`after scroll: opacity ${fade.opacity} · ${fade.transform}`)
  console.log(`console err : ${consoleErrors.length}`)
  consoleErrors.slice(0, 4).forEach((e) => console.log(`    ${e}`))

  // the reveal: words rise one by one, the lit one pulses, the rule draws in
  await send('Page.navigate', { url })
  await sleep(800)
  const reveal = await evaluate(`(async () => {
    const accent = () => document.querySelector('.hero__word--accent');
    const samples = [];
    const t0 = performance.now();
    while (performance.now() - t0 < 9000) {
      const el = accent();
      if (el) {
        const cs = getComputedStyle(el);
        const glow = Number(cs.getPropertyValue('--glow-k'));
        const rule = getComputedStyle(el, '::after').transform;
        samples.push({
          t: Math.round(performance.now() - t0),
          glow: Number.isFinite(glow) ? Number(glow.toFixed(2)) : null,
          rule: rule === 'none' ? 0 : Number(rule.replace(/^matrix\\(([^,]+).*$/, '$1')),
          opacity: Number(cs.opacity).toFixed(2),
        });
      }
      await new Promise((r) => setTimeout(r, 120));
    }
    return samples;
  })()`)
  const peak = reveal.reduce((max, s) => (s.glow > max.glow ? s : max), reveal[0] || { glow: 0 })
  const rulePeak = reveal.reduce((max, s) => (s.rule > max.rule ? s : max), reveal[0] || { rule: 0 })
  const wordOn = reveal.find((s) => s.opacity > 0.9)
  console.log(`reveal      : "Verify" fully lit at ${wordOn ? wordOn.t + 'ms' : 'never'}`)
  console.log(`glow peak   : ${peak.glow}× at ${peak.t}ms (settles to 1)`)
  console.log(`rule peak   : scaleX ${rulePeak.rule} at ${rulePeak.t}ms`)

  // Simple Mode / reduced motion: the line is there, still, and it stays.
  await send('Page.addScriptToEvaluateOnNewDocument', {
    source: `try { sessionStorage.setItem('cybersafe:simple-mode', '1'); } catch (e) {}`,
  })
  await send('Page.navigate', { url })
  await sleep(2200)
  const simple = await evaluate(`(() => {
    const el = document.querySelector('.hero__tagline');
    const accent = document.querySelector('.hero__word--accent');
    const cs = getComputedStyle(el);
    const as = getComputedStyle(accent);
    const r = el.getBoundingClientRect();
    return {
      mode: document.documentElement.classList.contains('simple-mode'),
      opacity: cs.opacity,
      position: cs.position,
      transform: cs.transform,
      glow: as.getPropertyValue('--glow-k').trim(),
      rule: getComputedStyle(accent, '::after').transform,
      top: Math.round(r.top),
      width: Math.round(r.width),
    };
  })()`)
  console.log(`simple mode : ${simple.mode ? 'on' : 'OFF'} · opacity ${simple.opacity} · position ${simple.position}`)
  console.log(`             : glow ${simple.glow}× · rule ${simple.rule} · no transform ${simple.transform}`)

  // the accessible name must still read as a sentence
  await send('Accessibility.enable')
  const { nodes } = await send('Accessibility.getFullAXTree')
  const line = nodes.find((n) => n.name && /trust nothing/i.test(n.name))
  console.log(`a11y name   : ${line ? JSON.stringify(line.name.value) : 'NOT FOUND'}`)
  if (!line) {
    console.log(
      '  names:',
      nodes
        .filter((n) => n.name && n.name.value)
        .map((n) => n.name.value)
        .filter((v) => /trust|verify|everything/i.test(v))
        .join(' | ') || '(none matched)',
    )
  }

  ws.close()
  chrome.kill()
  try {
    fs.rmSync(userDataDir, { recursive: true, force: true })
  } catch {
    /* best effort */
  }
}

async function main() {
  const custom = process.argv[3] ? process.argv[3].split('x').map(Number) : null
  if (custom) {
    await run(custom[0], custom[1], process.argv[4] || 'dark')
    return
  }
  await run(1440, 900, 'dark')
  await run(390, 844, 'dark')
  await run(390, 844, 'light')
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
