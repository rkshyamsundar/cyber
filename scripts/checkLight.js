#!/usr/bin/env node
/**
 * Check the light theme: paper palette, soft light, drifting pools of colour,
 * a theme change that eases instead of snapping, and a legible brand line.
 *
 *   node scripts/checkLight.js [url]
 */
const { spawn } = require('node:child_process')
const os = require('node:os')
const path = require('node:path')
const fs = require('node:fs')

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const url = process.argv[2] || 'http://localhost:5173/'

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function run(width, height) {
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
      consoleErrors.push(msg.msg || msg.params.exceptionDetails.text)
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
  await sleep(1200)
  await evaluate(`document.documentElement.setAttribute('data-theme', 'light')`)

  for (let i = 0; i < 40; i++) {
    const done = await evaluate(`!document.body.classList.contains('is-intro')`)
    if (done) break
    await sleep(300)
  }
  await sleep(2600)

  const state = await evaluate(`(() => {
    const cs = getComputedStyle(document.documentElement);
    const token = (n) => cs.getPropertyValue(n).trim();
    const ambient = document.querySelector('.ambient');
    const orbs = [...document.querySelectorAll('.ambient__orb')];
    const accent = document.querySelector('.hero__word--accent');
    const as = accent ? getComputedStyle(accent) : null;
    const field = window.__ambientField;
    const u = field ? field.uniforms : null;
    let pool = null;
    if (field) {
      field.scene.traverse((o) => {
        if (!pool && o.material && o.material.isSpriteMaterial && o.material.color) {
          pool = o.material.color.getHexString();
        }
      });
    }
    return {
      theme: document.documentElement.dataset.theme,
      tokens: {
        bg: token('--bg'),
        ok: token('--ok'),
        okLit: token('--ok-lit'),
        danger: token('--danger'),
        pool: token('--ambient-pool'),
        shadow: token('--shadow-1'),
      },
      ambientBackground: ambient ? getComputedStyle(ambient).backgroundImage : null,
      ambientLive: ambient ? ambient.classList.contains('ambient--live') : false,
      orbs: orbs.map((o) => {
        const s = getComputedStyle(o);
        return {
          cls: o.className,
          size: s.width + ' x ' + s.height,
          image: s.backgroundImage.slice(0, 60),
          animation: s.animationName,
          display: s.display,
        };
      }),
      orbsWrap: (() => {
        const w = document.querySelector('.ambient__orbs');
        if (!w) return null;
        const s = getComputedStyle(w);
        return { transform: s.transform, position: s.position };
      })(),
      uniforms: u
        ? {
            opacity: Number(u.uOpacity.value.toFixed(3)),
            gridOpacity: Number(u.uGridOpacity.value.toFixed(3)),
            colorA: u.uColorA.value.getHexString(),
            colorB: u.uColorB.value.getHexString(),
            gridColor: u.uGridColor.value.getHexString(),
          }
        : null,
      pool,
      canvas: !!document.querySelector('.ambient canvas'),
      accentColor: as?.color,
      accentShadow: as?.textShadow,
      accentBefore: accent ? getComputedStyle(accent, '::before').backgroundColor : null,
      accentIsolation: as?.isolation,
      underline: accent ? getComputedStyle(accent, '::after').transform : null,
      tint: ambient ? getComputedStyle(ambient).getPropertyValue('--ambient-tint').trim() : null,
      bodyBg: getComputedStyle(document.body).backgroundColor,
    };
  })()`)

  console.log(`\n=== ${width}x${height} · light ===`)
  console.log(`tokens      : bg ${state.tokens.bg} · ok ${state.tokens.ok} · ok-lit ${state.tokens.okLit}`)
  console.log(`             danger ${state.tokens.danger} · pool ${state.tokens.pool}`)
  console.log(`             shadow ${state.tokens.shadow}`)
  console.log(`body bg     : ${state.bodyBg}`)
  console.log(`field       : canvas ${state.canvas ? 'yes' : 'no'} · live ${state.ambientLive}`)
  console.log(`uniforms    : ${state.uniforms ? JSON.stringify(state.uniforms) : 'n/a'}`)
  console.log(`pool light  : ${state.pool ? '#' + state.pool : 'n/a'}`)
  console.log(`ambient     : ${state.ambientBackground ? state.ambientBackground.slice(0, 80) + '…' : 'none'}`)
  console.log(`tint var    : ${state.tint}`)
  console.log(`orbs        : ${state.orbs.length}`)
  state.orbs.forEach((o) => console.log(`  ${o.cls.replace('ambient__orb ', '')} · ${o.size} · ${o.display} · ${o.animation}`))
  console.log(`orb wrap    : ${state.orbsWrap ? state.orbsWrap.transform + ' (' + state.orbsWrap.position + ')' : 'n/a'}`)
  console.log(`tagline     : ${state.accentColor} · isolate ${state.accentIsolation}`)
  console.log(`             glow ${state.accentShadow}`)
  console.log(`             wash ${state.accentBefore} · rule ${state.underline}`)

  // the theme change must ease, not snap
  const eased = await evaluate(`(async () => {
    const field = window.__ambientField;
    if (!field) return null;
    const read = () => ({
      t: Number(field.uniforms.uOpacity.value.toFixed(3)),
      ink: field.uniforms.uColorB.value.getHexString(),
    });
    const before = read();
    document.documentElement.setAttribute('data-theme', 'dark');
    await new Promise((r) => setTimeout(r, 120));
    const mid = read();
    await new Promise((r) => setTimeout(r, 900));
    const after = read();
    document.documentElement.setAttribute('data-theme', 'light');
    await new Promise((r) => setTimeout(r, 900));
    const back = read();
    return { before, mid, after, back };
  })()`)
  if (eased) {
    console.log(
      `theme ease  : light ${eased.before.t} → ${eased.mid.t} (120ms) → ${eased.after.t} (dark, settled) → ${eased.back.t} (light, settled)`,
    )
    console.log(`             ink ${eased.before.ink} → ${eased.mid.ink} → ${eased.after.ink} → ${eased.back.ink}`)
  } else {
    console.log(`theme ease  : field not mounted`)
  }

  // the pools of light drift with the page
  const drift = await evaluate(`(async () => {
    const ambient = document.querySelector('.ambient');
    const read = () => getComputedStyle(ambient).getPropertyValue('--ambient-parallax').trim();
    const a = read();
    window.scrollTo(0, document.body.scrollHeight * 0.8);
    await new Promise((r) => setTimeout(r, 1200));
    const b = read();
    window.scrollTo(0, 0);
    await new Promise((r) => setTimeout(r, 1200));
    const c = read();
    return { top: a, bottom: b, back: c };
  })()`)
  console.log(`parallax    : top ${drift.top} → 80% ${drift.bottom} → back ${drift.back}`)

  // Simple Mode: still paper, no motion
  await send('Page.addScriptToEvaluateOnNewDocument', {
    source: `try { sessionStorage.setItem('cybersafe:simple-mode', '1'); } catch (e) {}`,
  })
  await send('Page.navigate', { url })
  await sleep(2400)
  const simple = await evaluate(`(() => {
    const orb = document.querySelector('.ambient__orb');
    const s = orb ? getComputedStyle(orb) : null;
    return {
      mode: document.documentElement.classList.contains('simple-mode'),
      canvas: !!document.querySelector('.ambient canvas'),
      animation: s ? s.animationName : null,
      background: getComputedStyle(document.querySelector('.ambient')).backgroundImage.slice(0, 60),
    };
  })()`)
  console.log(`simple mode : ${simple.mode ? 'on' : 'OFF'} · canvas ${simple.canvas ? 'yes' : 'no'} · orb anim ${simple.animation}`)

  console.log(`console err : ${consoleErrors.length}`)
  consoleErrors.slice(0, 4).forEach((e) => console.log(`    ${e}`))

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
    await run(custom[0], custom[1])
    return
  }
  await run(1440, 900)
  await run(390, 844)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
