import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

/**
 * Header aus flüssigem Glas.
 * Chromium bricht den Hintergrund an der Glaskante wirklich (SVG-Verschiebung),
 * andere Browser bekommen dieselbe Fläche mit Unschärfe und Lichtkante.
 * Schrift und Logo wechseln je nach Hintergrund zwischen Hell und Dunkel.
 */

const LOGO = "M0 0H660V99H110V482H565V581H110V1000H0ZM1024.8 0H1439.8C1635.8 0 1789.8 134.6 1789.8 306C1789.8 424.4 1716.3 525.3 1606.2 576.3L1799.8 1000H1684.9L1505.2 606.9C1484.1 610.2 1462.2 612 1439.8 612H1134.8V1000H1024.8ZM1134.8 99V513H1417.8C1564.5 513 1679.8 421.9 1679.8 306C1679.8 190.1 1564.5 99 1417.8 99ZM2571.9 0H2686.9L3143.9 1000H3028.9L2629.4 125.8L2229.9 1000H2114.9ZM3531.8 0H3646.7L4046.2 874.2L4445.8 0H4560.7V1000H4450.7V240.7L4103.7 1000H3988.8L3641.8 240.7V1000H3531.8ZM5075.7 0H5747.7V99H5185.7V442.5H5685.7V541.5H5185.7V901H5765.7V1000H5075.7ZM7039.7 1009.5Q6926.8 1009.5 6824.7 972.9Q6722.6 936.4 6665.7 879.3L6709.1 794Q6763.2 845.4 6852 880.1Q6940.9 914.8 7039.1 914.8Q7132.1 914.8 7190.5 891.7Q7249 868.6 7276.9 829.2Q7304.9 789.7 7304.9 741.3Q7304.9 683.7 7271.5 648.8Q7238 613.9 7183.5 593.2Q7128.9 572.6 7063.5 557.4Q6998.1 542.3 6932.4 523.9Q6866.7 505.4 6812.2 475.8Q6757.7 446.2 6724.2 396.4Q6690.8 346.5 6690.8 267.1Q6690.8 192.7 6730.1 129.9Q6769.5 67.1 6851.3 28.8Q6933.1 -9.5 7060.6 -9.5Q7145.8 -9.5 7229.3 14.2Q7312.8 37.9 7373.1 80.2L7334.9 168Q7271.4 125.5 7199.4 105.4Q7127.5 85.2 7060.3 85.2Q6970.8 85.2 6912.6 109.4Q6854.4 133.7 6827.2 173.5Q6799.9 213.4 6799.9 263.3Q6799.9 321.4 6833.4 356.3Q6866.8 391.2 6921.3 411.5Q6975.9 431.7 7041.6 447.3Q7107.3 462.8 7172.7 481.1Q7238.1 499.4 7292.6 528.6Q7347.2 557.7 7380.6 607Q7414 656.4 7414 734.4Q7414 807.9 7374 870.6Q7333.9 933.4 7250.8 971.5Q7167.8 1009.5 7039.7 1009.5ZM7647.5 0H8447.5V99H8102.5V1000H7992.5V99H7647.5ZM8769 0H8879V603.6C8879 773.4 9008.8 911 9169 911C9329.1 911 9459 773.4 9459 603.6V0H9569V588C9569 822.2 9389.9 1012 9169 1012C8948.1 1012 8769 822.2 8769 588ZM10097.4 0H10517.4C10786.2 0 10997.4 220 10997.4 500C10997.4 780 10786.2 1000 10517.4 1000H10097.4ZM10207.4 99V901H10489.9C10712.5 901 10887.4 724.6 10887.4 500C10887.4 275.4 10712.5 99 10489.9 99ZM11467.2 0H11577.2V1000H11467.2ZM13074.8 500C13074.8 782.8 12844.3 1012 12559.8 1012C12275.4 1012 12044.8 782.8 12044.8 500C12044.8 217.2 12275.4 -12 12559.8 -12C12844.3 -12 13074.8 217.2 13074.8 500ZM12964.8 500C12964.8 273 12783.5 89 12559.8 89C12336.2 89 12154.8 273 12154.8 500C12154.8 727 12336.2 911 12559.8 911C12783.5 911 12964.8 727 12964.8 500Z"

const CSS = `
.fs-glass{--ink:#101010;--inv:#fff;--tint:rgba(250,250,249,.36);--sheen:rgba(255,255,255,.3);--hover:rgba(16,16,16,.07);--shade:rgba(16,16,16,.13);--rim:rgba(255,255,255,.95);--rim2:rgba(16,16,16,.2);--depth:rgba(16,16,16,.13);--ease:cubic-bezier(.22,1,.36,1);position:relative;width:100%;container-type:inline-size;pointer-events:none;font-family:Inter,"Inter Placeholder",sans-serif;-webkit-tap-highlight-color:transparent}
.fs-glass[data-tone=dark]{--ink:#fff;--inv:#101010;--tint:rgba(22,22,22,.34);--sheen:rgba(255,255,255,.11);--hover:rgba(255,255,255,.14);--shade:rgba(0,0,0,.4);--rim:rgba(255,255,255,.72);--rim2:rgba(255,255,255,.14);--depth:rgba(255,255,255,.07)}
.fs-glass *{box-sizing:border-box}
.fs-glass a,.fs-glass button{all:unset;box-sizing:border-box;cursor:pointer;color:inherit;pointer-events:auto}
.fs-glass a:focus-visible,.fs-glass button:focus-visible{outline:2px solid var(--ink);outline-offset:2px}
.fs-glass .fs-wrap{position:relative;max-width:1200px;margin:0 auto;padding:20px 48px 0;color:var(--ink);transition:color .35s}
.fs-glass .fs-bar{position:relative;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;height:64px;padding:0 10px 0 28px;border-radius:32px;pointer-events:auto}
/* Glas */
.fs-glass .fs-g{position:absolute;inset:0;border-radius:inherit;pointer-events:none;box-shadow:0 1px 2px var(--shade),0 14px 40px -12px var(--shade);transition:box-shadow .35s}
.fs-glass .fs-g>i{position:absolute;inset:0;border-radius:inherit;overflow:hidden}
.fs-glass .fs-g>.fs-lens{-webkit-backdrop-filter:blur(var(--blur,7px)) saturate(1.3);backdrop-filter:blur(var(--blur,7px)) saturate(1.3);background:var(--tint);transition:background .35s}
.fs-glass .fs-g>.fs-sheen{background:linear-gradient(180deg,var(--sheen),transparent 42%,transparent 70%,var(--sheen) 130%);box-shadow:inset 0 0 0 .5px var(--rim2),inset 0 -9px 14px -9px var(--depth),inset 0 5px 10px -6px var(--depth);transition:box-shadow .35s}
.fs-glass .fs-g>.fs-rim{padding:1.25px;background:conic-gradient(from var(--a,-50deg),var(--rim),transparent 17%,transparent 36%,var(--rim) 50%,transparent 64%,transparent 84%,var(--rim));-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0)}
/* Leiste */
.fs-glass .fs-logo{position:relative;justify-self:start;display:flex;align-items:center;height:44px}
.fs-glass .fs-logo svg{display:block;height:28px;width:auto;fill:currentColor}
.fs-glass .fs-links{position:relative;display:flex}
.fs-glass .fs-links a{position:relative;display:flex;align-items:center;height:44px;padding:0 18px;font-family:"Alumni Sans","Alumni Sans Placeholder",sans-serif;font-weight:500;font-size:19px;line-height:1;letter-spacing:.025em}
.fs-glass .fs-blob{position:absolute;top:0;left:0;height:44px;border-radius:22px;background:var(--hover);box-shadow:inset 0 .5px 0 var(--sheen),inset 0 0 0 .5px var(--rim2);opacity:0;transition:transform .5s var(--ease),width .5s var(--ease),opacity .25s}
.fs-glass .fs-cta{position:relative;justify-self:end;display:flex;align-items:center;justify-content:center;height:44px;padding:0 20px;border-radius:22px;background:var(--ink);color:var(--inv);font-size:15px;font-weight:500;letter-spacing:-.012em;white-space:nowrap;transition:background .35s,color .35s,transform .3s var(--ease)}
.fs-glass .fs-cta:active,.fs-glass .fs-btn:active{transform:scale(.96)}
@media(hover:hover){.fs-glass .fs-cta:hover{transform:scale(1.03)}}
.fs-glass .fs-btn{display:none;position:relative;justify-self:end;width:48px;height:48px;border-radius:24px;transition:background .3s,transform .3s var(--ease)}
.fs-glass .fs-btn[aria-expanded=true]{background:var(--hover)}
.fs-glass .fs-btn i{position:absolute;left:14px;top:23.25px;width:20px;height:1.5px;border-radius:1px;background:currentColor;transition:transform .45s var(--ease)}
.fs-glass .fs-btn i:first-child{transform:translateY(-4px)}.fs-glass .fs-btn i:last-child{transform:translateY(4px)}
.fs-glass .fs-btn[aria-expanded=true] i:first-child{transform:rotate(45deg)}.fs-glass .fs-btn[aria-expanded=true] i:last-child{transform:rotate(-45deg)}
/* Menü */
.fs-glass .fs-menu{display:none;position:absolute;left:12px;right:12px;top:calc(100% + 8px);padding:14px 12px 12px;border-radius:32px;visibility:hidden;transform:translateY(-14px) scale(.94);transform-origin:calc(100% - 34px) 0;transition:transform .28s cubic-bezier(.4,0,1,1),visibility 0s .28s;pointer-events:auto}
.fs-glass .fs-menu>.fs-g,.fs-glass .fs-menu>nav,.fs-glass .fs-menu>.fs-foot{opacity:0;transition:opacity .2s}
.fs-glass .fs-menu[data-open=true]{visibility:visible;transform:none;transition:transform .55s var(--ease)}
.fs-glass .fs-menu[data-open=true]>*{opacity:1}
.fs-glass .fs-menu nav a{position:relative;display:flex;align-items:center;justify-content:space-between;width:100%;height:60px;padding:0 16px;border-radius:20px;font-family:"Alumni Sans","Alumni Sans Placeholder",sans-serif;font-weight:300;font-size:38px;line-height:1;letter-spacing:-.02em;opacity:0;transform:translateY(10px);transition:background .2s}
.fs-glass .fs-menu[data-open=true] nav a{opacity:1;transform:none;transition:background .2s,opacity .4s calc(.06s + var(--i)*.045s),transform .6s var(--ease) calc(.06s + var(--i)*.045s)}
.fs-glass .fs-menu nav a:active,.fs-glass .fs-menu nav a[aria-current=true]{background:var(--hover)}
.fs-glass .fs-foot{position:relative;padding:12px 0 0}
.fs-glass .fs-foot .fs-cta{height:54px;border-radius:27px;font-size:17px;width:100%}
/* Das Menü braucht mehr Deckkraft, damit große Schrift ruhig steht */
.fs-glass .fs-menu{--blur:18px}.fs-glass .fs-menu .fs-lens{background:rgba(255,255,255,.66)}
.fs-glass[data-tone=dark] .fs-menu .fs-lens{background:rgba(22,22,22,.58)}
@container (max-width:1000px){.fs-glass .fs-wrap{padding:16px 28px 0}.fs-glass .fs-links a{padding:0 13px}.fs-glass .fs-bar{padding-left:24px}}
@container (max-width:900px){
.fs-glass .fs-bar{grid-template-columns:1fr auto auto;gap:6px;padding-right:8px}
.fs-glass .fs-links{display:none}.fs-glass .fs-btn,.fs-glass .fs-menu{display:block}
.fs-glass .fs-menu{left:auto;right:28px;width:400px}.fs-glass .fs-foot{display:none}}
@container (max-width:809px){
.fs-glass .fs-wrap{padding:max(10px,env(safe-area-inset-top)) 12px 0}
.fs-glass .fs-bar{grid-template-columns:1fr auto;height:58px;padding:0 5px 0 20px;border-radius:29px}
.fs-glass .fs-logo svg{height:25px}
.fs-glass .fs-bar>.fs-cta{display:none}
.fs-glass .fs-menu{left:12px;right:12px;width:auto}.fs-glass .fs-foot{display:block}}
@media(prefers-reduced-transparency:reduce){.fs-glass{--tint:rgba(255,255,255,.94)}.fs-glass[data-tone=dark]{--tint:rgba(22,22,22,.94)}.fs-glass .fs-menu .fs-lens{background:var(--tint)!important}}
@media(prefers-reduced-motion:reduce){.fs-glass *{transition-duration:.01s!important;transition-delay:0s!important}}
`

/** Erzeugt die Verschiebungskarte: Rot = x, Grün = y, Mitte neutral. */
function lensMap(w: number, h: number, r: number, bezel: number) {
    const s = Math.min(1, 700 / w)
    const cw = Math.max(2, Math.round(w * s))
    const ch = Math.max(2, Math.round(h * s))
    const c = document.createElement("canvas")
    c.width = cw
    c.height = ch
    const ctx = c.getContext("2d")
    if (!ctx) return ""
    const img = ctx.createImageData(cw, ch)
    for (let y = 0; y < ch; y++) {
        for (let x = 0; x < cw; x++) {
            const px = (x + 0.5) / s - w / 2
            const py = (y + 0.5) / s - h / 2
            const qx = Math.abs(px) - (w / 2 - r)
            const qy = Math.abs(py) - (h / 2 - r)
            const ox = Math.max(qx, 0)
            const oy = Math.max(qy, 0)
            const out = Math.hypot(ox, oy)
            const depth = r - out - Math.min(Math.max(qx, qy), 0)
            let nx = 0
            let ny = 0
            if (out > 0) {
                nx = (ox / out) * Math.sign(px)
                ny = (oy / out) * Math.sign(py)
            } else if (qx > qy) nx = Math.sign(px)
            else ny = Math.sign(py)
            // Gewölbte Kante: außen stark, zur Mitte hin schnell flach
            const t = Math.min(1, Math.max(0, 1 - depth / bezel))
            const m = 1 - Math.sqrt(1 - t * t * 0.98)
            const i = (y * cw + x) * 4
            img.data[i] = 128 - nx * m * 127
            img.data[i + 1] = 128 - ny * m * 127
            img.data[i + 2] = 128
            img.data[i + 3] = 255
        }
    }
    ctx.putImageData(img, 0, 0)
    return c.toDataURL()
}

const RED = "1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0"
const GREEN = "0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0"
const BLUE = "0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0"

function Glass({ refract, bezel, strength, blur }: { refract: boolean; bezel: number; strength: number; blur: number }) {
    const ref = React.useRef<HTMLSpanElement>(null)
    const id = "fsg" + React.useId().replace(/[^a-zA-Z0-9]/g, "")
    const [map, setMap] = React.useState({ w: 0, h: 0, url: "" })
    React.useEffect(() => {
        const el = ref.current
        if (!refract || !el) return
        let t = 0
        const make = () => {
            const w = el.offsetWidth
            const h = el.offsetHeight
            if (!w || !h) return
            const r = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, h / 2, w / 2)
            setMap((m) => (m.w === w && m.h === h ? m : { w, h, url: lensMap(w, h, r, bezel) }))
        }
        make()
        const ro = new ResizeObserver(() => {
            window.clearTimeout(t)
            t = window.setTimeout(make, 80)
        })
        ro.observe(el)
        return () => {
            window.clearTimeout(t)
            ro.disconnect()
        }
    }, [refract, bezel])

    const filter = map.url ? `blur(${blur}px) url(#${id}) saturate(1.25)` : undefined
    return (
        <span ref={ref} className="fs-g" aria-hidden="true">
            {map.url && (
                <svg width="0" height="0" style={{ position: "absolute" }}>
                    <filter id={id} x="0" y="0" width={map.w} height={map.h} filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                        <feImage href={map.url} x="0" y="0" width={map.w} height={map.h} preserveAspectRatio="none" result="m" />
                        {/* Drei leicht versetzte Farbkanäle ergeben den feinen Farbsaum der Kante */}
                        <feDisplacementMap in="SourceGraphic" in2="m" scale={strength} xChannelSelector="R" yChannelSelector="G" result="r0" />
                        <feColorMatrix in="r0" values={RED} result="r" />
                        <feDisplacementMap in="SourceGraphic" in2="m" scale={strength * 0.97} xChannelSelector="R" yChannelSelector="G" result="g0" />
                        <feColorMatrix in="g0" values={GREEN} result="g" />
                        <feDisplacementMap in="SourceGraphic" in2="m" scale={strength * 0.94} xChannelSelector="R" yChannelSelector="G" result="b0" />
                        <feColorMatrix in="b0" values={BLUE} result="b" />
                        <feBlend in="r" in2="g" mode="screen" result="rg" />
                        <feBlend in="rg" in2="b" mode="screen" />
                    </filter>
                </svg>
            )}
            <i className="fs-lens" style={filter ? { backdropFilter: filter } : undefined} />
            <i className="fs-sheen" />
            <i className="fs-rim" />
        </span>
    )
}

/** Ermittelt, ob der Header gerade über einer hellen oder dunklen Fläche liegt. */
function toneAt(x: number, y: number, own: HTMLElement): "light" | "dark" {
    for (const el of document.elementsFromPoint(x, y)) {
        if (own.contains(el)) continue
        const marked = el.closest<HTMLElement>("[data-header-tone]")
        if (marked) return marked.dataset.headerTone === "dark" ? "dark" : "light"
        const c = getComputedStyle(el).backgroundColor.match(/[\d.]+/g)?.map(Number)
        if (!c || c.length < 3 || (c.length > 3 && c[3] < 0.5)) continue
        return (c[0] * 0.299 + c[1] * 0.587 + c[2] * 0.114) / 255 < 0.5 ? "dark" : "light"
    }
    return "light"
}

interface Item { label: string; link: string }
interface Props {
    items: Item[]
    homeLink: string
    ctaLabel: string
    ctaLink: string
    startTone: "dark" | "light"
    style?: React.CSSProperties
}

const ITEMS: Item[] = [
    { label: "Leistungen", link: "/#leistungen" },
    { label: "Prozess", link: "/#prozess" },
    { label: "Studio", link: "/#studio" },
    { label: "Kontakt", link: "/#kontakt" },
]

const hashTarget = (link: string) => {
    const hash = link.split("#")[1]
    return hash ? document.getElementById(decodeURIComponent(hash)) : null
}

/**
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight auto
 */
export default function GlassHeader({ items, homeLink, ctaLabel, ctaLink, startTone, style }: Props) {
    const list = React.useMemo(
        () => (items?.length ? items : ITEMS).map((item, i) => ({ label: item.label, link: item.link || ITEMS[i]?.link || "/" })),
        [items]
    )
    const onCanvas = RenderTarget.current() === RenderTarget.canvas
    const root = React.useRef<HTMLDivElement>(null)
    const bar = React.useRef<HTMLDivElement>(null)
    const links = React.useRef<HTMLElement>(null)
    const button = React.useRef<HTMLButtonElement>(null)
    const [tone, setTone] = React.useState<"dark" | "light">(startTone)
    const [open, setOpen] = React.useState(false)
    const [refract, setRefract] = React.useState(false)
    const [active, setActive] = React.useState(-1)
    const [hover, setHover] = React.useState(-1)
    const [blob, setBlob] = React.useState({ x: 0, w: 0 })
    const menuId = "fsm" + React.useId().replace(/[^a-zA-Z0-9]/g, "")

    React.useEffect(() => setTone(startTone), [startTone])

    // Nur Chromium kann den Hintergrund mit einem SVG-Filter brechen
    React.useEffect(() => {
        const ua = navigator.userAgent
        setRefract(!onCanvas && /Chrome\/\d/.test(ua) && !/CriOS|FxiOS/.test(ua))
    }, [onCanvas])

    React.useEffect(() => {
        if (onCanvas) return
        let raf = 0
        const read = () => {
            raf = 0
            const el = root.current
            const b = bar.current
            if (!el || !b) return
            const r = b.getBoundingClientRect()
            setTone(toneAt(r.left + r.width * 0.3, r.top + r.height / 2, el))
            let current = -1
            list.forEach((item, i) => {
                const t = hashTarget(item.link)?.getBoundingClientRect()
                if (t && t.top <= window.innerHeight * 0.4 && t.bottom > window.innerHeight * 0.4) current = i
            })
            setActive(current)
            // Das Licht auf der Kante wandert beim Scrollen mit
            if (!coarse) return
            el.style.setProperty("--a", `${-50 + (window.scrollY / 14) % 360}deg`)
        }
        const coarse = !window.matchMedia("(hover:hover)").matches
        const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        const queue = () => {
            if (!raf) raf = requestAnimationFrame(read)
        }
        const light = (e: PointerEvent) => {
            const r = bar.current?.getBoundingClientRect()
            if (calm || !r || e.pointerType !== "mouse") return
            const a = Math.atan2(e.clientY - (r.top + r.height / 2), (e.clientX - (r.left + r.width / 2)) / 4)
            root.current?.style.setProperty("--a", `${(a * 180) / Math.PI + 90}deg`)
        }
        // Flächen können ihre Helligkeit auch ohne Scrollen ändern
        const timer = window.setInterval(queue, 400)
        read()
        window.addEventListener("scroll", queue, { passive: true })
        window.addEventListener("resize", queue)
        window.addEventListener("pointermove", light, { passive: true })
        return () => {
            cancelAnimationFrame(raf)
            window.clearInterval(timer)
            window.removeEventListener("scroll", queue)
            window.removeEventListener("resize", queue)
            window.removeEventListener("pointermove", light)
        }
    }, [onCanvas, list])

    // Der Tropfen folgt der Maus und ruht auf dem aktuellen Abschnitt
    const shown = hover >= 0 ? hover : active
    React.useEffect(() => {
        const el = links.current?.querySelectorAll("a")[shown]
        if (el) setBlob({ x: el.offsetLeft, w: el.offsetWidth })
    }, [shown])

    React.useEffect(() => {
        if (!open) return
        const key = (e: KeyboardEvent) => {
            if (e.key !== "Escape") return
            setOpen(false)
            button.current?.focus()
        }
        const away = (e: PointerEvent) => {
            if (!root.current?.contains(e.target as Node)) setOpen(false)
        }
        const wide = () => window.innerWidth > 900 && setOpen(false)
        window.addEventListener("keydown", key)
        window.addEventListener("pointerdown", away)
        window.addEventListener("resize", wide)
        return () => {
            window.removeEventListener("keydown", key)
            window.removeEventListener("pointerdown", away)
            window.removeEventListener("resize", wide)
        }
    }, [open])

    const go = (e: React.MouseEvent<HTMLAnchorElement>, link: string) => {
        setOpen(false)
        if (e.metaKey || e.ctrlKey || e.shiftKey) return
        const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
        const el = hashTarget(link)
        if (el) {
            e.preventDefault()
            el.scrollIntoView({ behavior })
            history.replaceState(null, "", "#" + link.split("#")[1])
        } else if (!link.includes("#") && new URL(link, window.location.href).pathname === window.location.pathname) {
            e.preventDefault()
            window.scrollTo({ top: 0, behavior })
        }
    }

    return (
        <div ref={root} className="fs-glass" data-tone={tone} style={style}>
            <style dangerouslySetInnerHTML={{ __html: CSS }} />
            <header className="fs-wrap">
                <div ref={bar} className="fs-bar">
                    <Glass refract={refract} bezel={22} strength={76} blur={3.5} />
                    <a className="fs-logo" href={homeLink || "/"} aria-label="Frame Studio, Startseite" onClick={(e) => go(e, homeLink || "/")}>
                        <svg viewBox="-500 -500 14075 2000" aria-hidden="true"><path d={LOGO} /></svg>
                    </a>
                    <nav ref={links} className="fs-links" aria-label="Hauptnavigation" onPointerLeave={() => setHover(-1)}>
                        <span className="fs-blob" style={{ width: blob.w, transform: `translateX(${blob.x}px)`, opacity: shown >= 0 ? 1 : 0 }} />
                        {list.map((item, i) => (
                            <a key={i} href={item.link} aria-current={i === active || undefined} onPointerEnter={(e) => e.pointerType === "mouse" && setHover(i)} onClick={(e) => go(e, item.link)}>
                                {item.label}
                            </a>
                        ))}
                    </nav>
                    <a className="fs-cta" href={ctaLink} onClick={(e) => go(e, ctaLink)}>{ctaLabel}</a>
                    <button ref={button} type="button" className="fs-btn" aria-label={open ? "Menü schließen" : "Menü öffnen"} aria-expanded={open} aria-controls={menuId} onClick={() => setOpen(!open)}>
                        <i /><i />
                    </button>
                </div>
                <div id={menuId} className="fs-menu" data-open={open}>
                    <Glass refract={refract} bezel={26} strength={70} blur={14} />
                    <nav aria-label="Menü">
                        {list.map((item, i) => (
                            <a key={i} href={item.link} aria-current={i === active || undefined} style={{ "--i": i } as React.CSSProperties} onClick={(e) => go(e, item.link)}>
                                {item.label}
                            </a>
                        ))}
                    </nav>
                    <div className="fs-foot">
                        <a className="fs-cta" href={ctaLink} onClick={(e) => go(e, ctaLink)}>{ctaLabel}</a>
                    </div>
                </div>
            </header>
        </div>
    )
}

GlassHeader.defaultProps = {
    items: ITEMS,
    homeLink: "/",
    ctaLabel: "Kostenloses Erstgespräch",
    ctaLink: "/#kontakt",
    startTone: "dark",
}

addPropertyControls(GlassHeader, {
    items: {
        type: ControlType.Array,
        title: "Links",
        control: {
            type: ControlType.Object,
            controls: {
                label: { type: ControlType.String, title: "Text", defaultValue: "Link" },
                link: { type: ControlType.Link, title: "Ziel" },
            },
        },
        defaultValue: ITEMS,
    },
    homeLink: { type: ControlType.Link, title: "Logo-Ziel", defaultValue: "/" },
    ctaLabel: { type: ControlType.String, title: "Button", defaultValue: "Kostenloses Erstgespräch" },
    ctaLink: { type: ControlType.Link, title: "Button-Ziel", defaultValue: "/#kontakt" },
    startTone: {
        type: ControlType.Enum,
        title: "Start auf",
        options: ["dark", "light"],
        optionTitles: ["Dunkel", "Hell"],
        displaySegmentedControl: true,
        defaultValue: "dark",
        description: "Hintergrund, auf dem die Seite beginnt. Danach passt sich der Header selbst an.",
    },
})
