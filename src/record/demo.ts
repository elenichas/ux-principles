/**
 * A tiny "puppeteer" used only in recording mode (?record=…).
 * It draws a visible cursor and performs human-paced moves, clicks, typing and scrolling,
 * so each demo video shows exactly where the interaction happens.
 */

type Target = Element | string

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

const ARROW = `<svg width="22" height="26" viewBox="0 0 22 26" xmlns="http://www.w3.org/2000/svg">
  <path d="M2 2 L2 21 L7.5 16 L11 24 L14.5 22.5 L11 14.8 L18.5 14.8 Z" fill="#111" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/>
</svg>`

function createCursor() {
  // Idempotent: React StrictMode runs effects twice in development.
  document.getElementById("demo-cursor")?.remove()
  const el = document.createElement("div")
  el.id = "demo-cursor"
  el.innerHTML = ARROW
  Object.assign(el.style, {
    position: "fixed",
    left: "0",
    top: "0",
    zIndex: "2147483647",
    pointerEvents: "none",
    filter: "drop-shadow(0 2px 3px rgb(0 0 0 / .25))",
    transformOrigin: "2px 2px",
  } as CSSStyleDeclaration)
  document.body.appendChild(el)
  return el
}

const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2)

export function installDemo(root: () => HTMLElement | null) {
  const cursor = createCursor()
  let pos = { x: window.innerWidth / 2, y: window.innerHeight - 60 }
  const place = () => (cursor.style.transform = `translate(${pos.x}px, ${pos.y}px)`)
  place()

  const $ = (t: Target): HTMLElement => {
    if (typeof t !== "string") return t as HTMLElement
    const el = root()?.querySelector<HTMLElement>(t)
    if (!el) throw new Error(`demo: no element for ${t}`)
    return el
  }

  /** Element inside the Before or After screen. */
  const side = (which: "before" | "after") => root()!.querySelector<HTMLElement>(`[data-side="${which}"]`)!

  /** First element under `scope` matching `selector` whose text includes `text`. */
  const byText = (scope: HTMLElement, text: string, selector = "button") => {
    const el = [...scope.querySelectorAll<HTMLElement>(selector)].find((e) => e.textContent?.trim().includes(text))
    if (!el) throw new Error(`demo: no ${selector} with "${text}"`)
    return el
  }

  async function moveTo(t: Target, opts: { dx?: number; dy?: number; ms?: number } = {}) {
    const r = $(t).getBoundingClientRect()
    const to = { x: r.left + r.width / 2 + (opts.dx ?? 0), y: r.top + r.height / 2 + (opts.dy ?? 0) }
    const from = { ...pos }
    const dist = Math.hypot(to.x - from.x, to.y - from.y)
    const ms = opts.ms ?? Math.min(900, Math.max(280, dist * 1.1))
    const start = performance.now()
    await new Promise<void>((done) => {
      const step = (now: number) => {
        const k = Math.min(1, (now - start) / ms)
        const e = easeInOut(k)
        pos = { x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e }
        place()
        if (k < 1) requestAnimationFrame(step)
        else done()
      }
      requestAnimationFrame(step)
    })
  }

  function ripple() {
    const r = document.createElement("div")
    Object.assign(r.style, {
      position: "fixed",
      left: `${pos.x - 18}px`,
      top: `${pos.y - 18}px`,
      width: "36px",
      height: "36px",
      borderRadius: "999px",
      background: "rgb(99 102 241 / .35)",
      border: "2px solid rgb(99 102 241 / .8)",
      pointerEvents: "none",
      zIndex: "2147483646",
    } as CSSStyleDeclaration)
    document.body.appendChild(r)
    r.animate(
      [
        { transform: "scale(.3)", opacity: 1 },
        { transform: "scale(1.2)", opacity: 0 },
      ],
      { duration: 450, easing: "ease-out" },
    ).onfinish = () => r.remove()
    cursor.animate([{ transform: `translate(${pos.x}px, ${pos.y}px) scale(1)` }, { transform: `translate(${pos.x}px, ${pos.y}px) scale(.85)` }, { transform: `translate(${pos.x}px, ${pos.y}px) scale(1)` }], { duration: 180 })
  }

  async function click(t: Target, opts: { dx?: number; dy?: number; ms?: number; after?: number } = {}) {
    const el = $(t)
    await moveTo(el, opts)
    await sleep(120)
    ripple()
    const init = { bubbles: true, cancelable: true, clientX: pos.x, clientY: pos.y, pointerType: "mouse", button: 0 }
    el.dispatchEvent(new PointerEvent("pointerdown", init))
    el.dispatchEvent(new MouseEvent("mousedown", init))
    if (el.matches("input, textarea")) el.focus()
    el.dispatchEvent(new PointerEvent("pointerup", init))
    el.dispatchEvent(new MouseEvent("mouseup", init))
    el.click()
    await sleep(opts.after ?? 450)
  }

  async function type(t: Target, text: string, opts: { delay?: number; clear?: boolean } = {}) {
    const el = $(t) as HTMLInputElement | HTMLTextAreaElement
    await click(el, { after: 200 })
    const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype
    const setter = Object.getOwnPropertyDescriptor(proto, "value")!.set!
    let value = opts.clear ? "" : el.value
    if (opts.clear) {
      setter.call(el, "")
      el.dispatchEvent(new Event("input", { bubbles: true }))
    }
    for (const ch of text) {
      value += ch
      setter.call(el, value)
      el.dispatchEvent(new Event("input", { bubbles: true }))
      await sleep(opts.delay ?? 70)
    }
    await sleep(300)
  }

  async function press(t: Target, key: string) {
    const el = $(t)
    el.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }))
    if (key === "Enter") (el as HTMLInputElement).form?.requestSubmit()
    await sleep(400)
  }

  async function select(t: Target, value: string) {
    const el = $(t) as HTMLSelectElement
    await click(el, { after: 250 })
    const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value")!.set!
    setter.call(el, value)
    el.dispatchEvent(new Event("change", { bubbles: true }))
    await sleep(400)
  }

  /** Smoothly scroll a container (wheel-like), with the cursor parked over it. */
  async function scroll(t: Target, dy: number, ms = 900) {
    const el = $(t)
    await moveTo(el)
    const from = el.scrollTop
    const start = performance.now()
    await new Promise<void>((done) => {
      const step = (now: number) => {
        const k = Math.min(1, (now - start) / ms)
        el.scrollTop = from + dy * easeInOut(k)
        if (k < 1) requestAnimationFrame(step)
        else done()
      }
      requestAnimationFrame(step)
    })
    await sleep(250)
  }

  /** Smoothly scroll container `c` so that `el` sits `offset` px below the container's top edge. */
  async function reveal(c: Target, el: Target, ms = 900, offset = 12) {
    const box = $(c)
    // Rects are in zoomed screen pixels; scrollTop is in the element's own pixels.
    const k = box.getBoundingClientRect().height / box.offsetHeight || 1
    const dy = ($(el).getBoundingClientRect().top - box.getBoundingClientRect().top) / k - offset
    await scroll(box, dy, ms)
  }

  async function park() {
    await moveTo(root()!, { dy: root()!.getBoundingClientRect().height / 2 + 30, ms: 500 })
  }

  const demo = { side, byText, moveTo, click, type, press, select, scroll, reveal, park, sleep, $ }
  ;(window as unknown as { demo: typeof demo }).demo = demo
  return demo
}
