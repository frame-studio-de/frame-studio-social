import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

/**
 * Header aus flüssigem Glas.
 * Chromium bricht den Hintergrund an der Glaskante wirklich (SVG-Verschiebung),
 * andere Browser bekommen dieselbe Fläche mit Unschärfe und Lichtkante.
 * Schrift und Logo wechseln je nach Hintergrund zwischen Hell und Dunkel.
 */

const LOGO = "M883.914 59.5166h4.34591v129.136h-4.34591ZM73.6 122.1L139.3 122.1L139.3 133.5L73.6 133.5L73.6 122.1ZM75 186.2L62 186.2L62 62L147.1 62L147.1 73.4L75 73.4L75 186.2ZM209.2 186.2L209.2 62L255.6 62C266.2 62 275.2 63.7 282.8 67.1C290.4 70.5 296.2 75.3 300.3 81.7C304.3 88 306.4 95.6 306.4 104.5C306.4 113.3 304.3 120.8 300.3 127.2C296.2 133.5 290.4 138.3 282.8 141.7C275.2 145.1 266.2 146.8 255.6 146.8L216.4 146.8L222.2 140.8L222.2 186.2L209.2 186.2ZM294 186.2L262 141.1L276.3 141.1L308.3 186.2L294 186.2ZM222.2 141.8L216.4 135.6L255.3 135.6C267.7 135.6 277.2 132.9 283.6 127.4C290.1 122 293.3 114.3 293.3 104.5C293.3 94.6 290.1 86.9 283.6 81.5C277.2 76.1 267.7 73.4 255.3 73.4L216.4 73.4L222.2 67.1L222.2 141.8ZM352.6 186.2L409.3 62L422.2 62L479.1 186.2L465.3 186.2L413 69.6L418.4 69.6L366.2 186.2L352.6 186.2ZM534.7 186.2L534.7 62L545.4 62L602.2 158.9L596.5 158.9L652.8 62L663.5 62L663.6 186.2L651 186.2L650.9 81.7L654.1 81.7L602.2 170.3L596 170.3L543.8 81.7L547.3 81.7L547.3 186.2L534.7 186.2ZM750.8 117.5L816.5 117.5L816.5 128.7L750.8 128.7L750.8 117.5ZM752.1 174.8L826.8 174.8L826.8 186.2L739.1 186.2L739.1 62L824.2 62L824.2 73.4L752.1 73.4L752.1 174.8ZM968 155.1C963.5 155.1 959.2 154.4 955 152.9C950.9 151.5 947.6 149.5 945.4 147.2L947.9 142.2C950.1 144.3 953 146.1 956.6 147.5C960.2 148.9 964 149.6 968 149.6C971.9 149.6 975 149.2 977.4 148.2C979.8 147.3 981.6 146 982.7 144.3C983.9 142.7 984.4 140.8 984.4 138.8C984.4 136.5 983.7 134.5 982.4 133.2C981 131.7 979.3 130.5 977 129.7C974.8 128.8 972.3 128.1 969.7 127.5C967 126.9 964.4 126.2 961.7 125.4C959 124.7 956.5 123.7 954.4 122.5C952.1 121.3 950.3 119.7 949 117.6C947.6 115.6 946.9 113 946.9 109.8C946.9 106.8 947.7 104 949.3 101.5C950.9 99 953.3 96.9 956.6 95.3C959.9 93.7 964.1 93 969.4 93C972.8 93 976.2 93.5 979.6 94.4C983 95.4 985.8 96.8 988.3 98.4L986.1 103.6C983.5 101.8 980.8 100.5 977.8 99.8C974.8 99 972.1 98.5 969.4 98.5C965.6 98.5 962.6 99.1 960.2 100C957.8 101.1 956 102.4 954.9 104C953.8 105.7 953.2 107.5 953.2 109.6C953.2 112 953.9 113.9 955.3 115.4C956.6 116.8 958.5 117.9 960.6 118.8C962.9 119.6 965.3 120.3 968 120.9C970.7 121.6 973.4 122.3 976.1 123C978.7 123.8 981.1 124.8 983.4 125.9C985.6 127.1 987.4 128.7 988.8 130.7C990.1 132.7 990.8 135.3 990.8 138.5C990.8 141.4 990 144.2 988.4 146.8C986.8 149.3 984.3 151.3 980.9 152.9C977.6 154.4 973.3 155.1 968 155.1ZM1070.8 154.6L1070.8 99.1L1049.4 99.1L1049.4 93.6L1098.7 93.6L1098.7 99.1L1077.3 99.1L1077.3 154.6L1070.8 154.6ZM1187.4 155.1C1179.6 155.1 1173.5 152.9 1169 148.4C1164.6 143.9 1162.3 137.3 1162.3 128.5L1162.3 93.6L1168.7 93.6L1168.7 128.3C1168.7 135.5 1170.3 140.8 1173.6 144.2C1176.9 147.7 1181.5 149.4 1187.4 149.4C1193.4 149.4 1198 147.7 1201.3 144.2C1204.6 140.8 1206.2 135.5 1206.2 128.3L1206.2 93.6L1212.4 93.6L1212.4 128.5C1212.4 137.3 1210.3 143.9 1205.8 148.4C1201.4 152.9 1195.2 155.1 1187.4 155.1ZM1286.9 154.6L1286.9 93.6L1311.7 93.6C1318.3 93.6 1323.9 94.9 1328.9 97.5C1333.8 100 1337.6 103.7 1340.3 108.2C1343.1 112.7 1344.4 118.1 1344.4 124.1C1344.4 130.1 1343.1 135.4 1340.3 140C1337.6 144.5 1333.8 148.2 1328.9 150.7C1323.9 153.3 1318.3 154.6 1311.7 154.6L1286.9 154.6ZM1293.3 149L1311.4 149C1316.8 149 1321.5 148 1325.5 145.8C1329.4 143.7 1332.6 140.7 1334.7 137C1336.9 133.3 1338.1 129 1338.1 124.1C1338.1 119.2 1336.9 114.8 1334.7 111.1C1332.6 107.4 1329.4 104.5 1325.5 102.4C1321.5 100.2 1316.8 99.1 1311.4 99.1L1293.3 99.1L1293.3 149ZM1413.9 93.6h6.4v61h-6.4ZM1521.9 155.1C1517.3 155.1 1513.1 154.3 1509.1 152.9C1505.2 151.3 1501.8 149.1 1498.9 146.3C1496 143.4 1493.9 140.2 1492.2 136.5C1490.6 132.6 1489.9 128.5 1489.9 124.1C1489.9 119.6 1490.6 115.5 1492.2 111.7C1493.9 108 1496 104.7 1498.9 101.8C1501.9 99.1 1505.3 96.9 1509.1 95.3C1513.1 93.7 1517.3 93 1521.9 93C1526.6 93 1530.8 93.7 1534.7 95.3C1538.6 96.9 1541.9 99.1 1544.8 101.8C1547.8 104.6 1549.9 108 1551.6 111.7C1553.2 115.5 1553.9 119.6 1553.9 124.1C1553.9 128.5 1553.2 132.7 1551.6 136.5C1549.9 140.2 1547.8 143.5 1544.8 146.3C1541.9 149.1 1538.6 151.3 1534.7 152.9C1530.8 154.4 1526.6 155.1 1521.9 155.1ZM1521.9 149.4C1525.6 149.4 1528.9 148.8 1532.1 147.5C1535.2 146.2 1537.9 144.5 1540.2 142.2C1542.5 139.9 1544.4 137.2 1545.6 134.1C1546.9 131.1 1547.5 127.7 1547.5 124.1C1547.5 120.4 1546.9 117.1 1545.6 114.1C1544.4 111 1542.5 108.3 1540.3 106C1537.9 103.7 1535.2 101.9 1532.1 100.6C1529 99.4 1525.6 98.8 1521.9 98.8C1518.3 98.8 1514.9 99.4 1511.7 100.6C1508.6 101.9 1505.9 103.7 1503.5 106C1501.3 108.3 1499.4 111 1498.2 114.1C1496.9 117.1 1496.2 120.4 1496.2 124.1C1496.2 127.7 1496.9 131.1 1498.2 134.1C1499.4 137.2 1501.3 139.9 1503.5 142.2C1505.9 144.5 1508.6 146.2 1511.7 147.5C1514.9 148.8 1518.3 149.4 1521.9 149.4Z"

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
                        <svg viewBox="0 0 1615.9 248.2" aria-hidden="true"><path d={LOGO} /></svg>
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
