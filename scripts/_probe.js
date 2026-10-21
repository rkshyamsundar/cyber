#!/usr/bin/env node
/* throwaway probe */
const { spawn } = require('node:child_process')
const os = require('node:os')
const path = require('node:path')
const fs = require('node:fs')
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function main() {
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cdp-'))
  const port = 9700 + Math.floor(Math.random() * 200)
  const chrome = spawn(CHROME, [
    '--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${userDataDir}`,
    '--window-size=1440,900', '--no-first-run', '--disable-gpu', 'about:blank',
  ], { stdio: 'ignore' })
  let target = null
  for (let i = 0; i < 40 && !target; i++) {
    await sleep(250)
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()
      target = list.find((t) => t.type === 'page')
    } catch {}
  }
  const ws = new WebSocket(target.webSocketDebuggerUrl)
  let id = 0
  const pending = new Map()
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const msgId = ++id
    pending.set(msgId, { resolve, reject })
    ws.send(JSON.stringify({ id: msgId, method, params }))
  })
  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(ev.data)
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id)
      pending.delete(msg.id)
      msg.error ? reject(new Error(JSON.stringify(msg.error))) : resolve(msg.result)
    }
  })
  await new Promise((r) => ws.addEventListener('open', r, { once: true }))
  const evaluate = async (expression) => {
    const { result, exceptionDetails } = await send('Runtime.evaluate', { returnByValue: true, expression, awaitPromise: true })
    if (exceptionDetails) throw new Error(exceptionDetails.text)
    return result.value
  }
  await send('Page.enable')
  await send('Runtime.enable')
  await send('Page.navigate', { url: 'http://localhost:5173/' })
  await sleep(2000)
  await evaluate(`document.documentElement.setAttribute('data-theme', 'dark')`)
  await sleep(1200)
  const dark = await evaluate(`(() => {
    const a = document.querySelector('.ambient');
    const cs = getComputedStyle(a);
    return { bg: cs.backgroundImage.slice(0, 260), tint: cs.getPropertyValue('--ambient-tint').trim() };
  })()`)
  console.log('dark:', JSON.stringify(dark, null, 2))
  await evaluate(`document.documentElement.setAttribute('data-theme', 'light')`)
  await sleep(1200)
  const out = await evaluate(`(() => {
    const a = document.querySelector('.ambient');
    const cs = getComputedStyle(a);
    const ground = cs.getPropertyValue('--ambient-ground');
    const test = (value, prop) => {
      a.style.setProperty(prop, value);
      const res = getComputedStyle(a).backgroundImage.slice(0, 40);
      a.style.removeProperty(prop);
      return res;
    };
    return {
      attr: document.documentElement.getAttribute('data-theme'),
      cls: a.className,
      bgImage: cs.backgroundImage.slice(0, 120),
      ground: ground.slice(0, 80),
      tint: cs.getPropertyValue('--ambient-tint').trim(),
      inline: a.getAttribute('style'),
      asImage: test(ground, 'background-image'),
      asShorthand: test(ground, 'background'),
    };
  })()`)
  console.log(JSON.stringify(out, null, 2))
  ws.close(); chrome.kill()
  fs.rmSync(userDataDir, { recursive: true, force: true })
}
main().catch((e) => { console.error(e); process.exit(1) })
