import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"
import { useMotionValueEvent, useReducedMotion, useScroll } from "framer-motion"

/**
 * Leistungen: Ein Rahmen, der beim Scrollen sein Format wechselt.
 * Jede Leistung bekommt dieselbe Bühne, dieselbe Größe und dieselbe Zeit.
 */

type MotifName = "plan" | "reel" | "chat" | "ads" | "brand" | "web" | "shop" | "ki"

const FORMAT: Record<MotifName, { ratio: number; label: string }> = {
    plan: { ratio: 4 / 5, label: "4:5" },
    reel: { ratio: 9 / 16, label: "9:16" },
    chat: { ratio: 1, label: "1:1" },
    ads: { ratio: 1, label: "1:1" },
    brand: { ratio: 3 / 2, label: "3:2" },
    web: { ratio: 16 / 10, label: "16:10" },
    shop: { ratio: 5 / 4, label: "5:4" },
    ki: { ratio: 4 / 3, label: "4:3" },
}

interface Media {
    /** Film für das Reel, drei Einstellungen */
    film: string
    poster: string
    /** Bildstreifen für die Schnittleiste */
    strip: string
    /** Produktbild für Anzeigen und Shop */
    product: string
}
interface MotifProps {
    on: boolean
    media: Media
}

/** Einstellungen im Film: Beginn in Sekunden und Einblendung */
const FILM_LENGTH = 6.5
const SHOTS = [
    { at: 0, text: "Dein Moment." },
    { at: 52 / 24, text: "Dein Produkt." },
    { at: 104 / 24, text: "Dein Stil." },
]

const A_PATH = "M0 100 L45.7 0 L56.1 0 L101.9 100 L90.8 100 L48.7 6.1 L53.1 6.1 L11 100 Z"

const line = "rgba(255,255,255,.2)"
const soft = "rgba(255,255,255,.08)"

function Plan() {
    const cells: [number, number, number, number, number][] = [
        // Spalte, Zeile, Höhe, Helligkeit, Verzögerung
        [0, 0, 1, 0.9, 0], [2, 0, 2, 0.34, 1], [4, 0, 1, 0.6, 2],
        [1, 1, 1, 0.2, 3], [3, 1, 2, 0.95, 4], [0, 2, 2, 0.45, 5],
        [2, 3, 1, 0.8, 6], [4, 2, 2, 0.26, 7], [1, 3, 1, 0.6, 8],
    ]
    return (
        <svg viewBox="0 0 400 500">
            {["Mo", "Di", "Mi", "Do", "Fr"].map((d, i) => (
                <text key={d} x={62 + i * 69} y="58" className="fs-t" textAnchor="middle">{d}</text>
            ))}
            {Array.from({ length: 20 }, (_, i) => (
                <rect key={i} x={33 + (i % 5) * 69} y={78 + Math.floor(i / 5) * 98} width="58" height="86" rx="7" fill="none" stroke={line} />
            ))}
            {cells.map(([c, r, h, o, d]) => (
                <rect key={d} className="fs-pop" style={{ animationDelay: `${0.25 + d * 0.09}s` }}
                    x={33 + c * 69} y={78 + r * 98} width="58" height={h * 98 - 12} rx="7" fill={`rgb(${[0, 0, 0].map(() => Math.round(16 + 239 * o)).join(",")})`} />
            ))}
        </svg>
    )
}

function Reel({ on, media }: MotifProps) {
    const video = React.useRef<HTMLVideoElement>(null)
    const head = React.useRef<HTMLSpanElement>(null)
    const time = React.useRef<HTMLSpanElement>(null)
    const [shot, setShot] = React.useState(0)

    React.useEffect(() => {
        const v = video.current
        if (!v || !on) return
        v.currentTime = 0
        v.play().catch(() => {})
        let frame = 0
        const tick = () => {
            const t = v.currentTime
            const n = SHOTS.reduce((last, s, i) => (t >= s.at ? i : last), 0)
            setShot(n)
            if (head.current) head.current.style.left = `${Math.min(1, t / FILM_LENGTH) * 100}%`
            if (time.current) time.current.textContent = `00:0${Math.floor(t)}:${String(Math.floor((t % 1) * 24)).padStart(2, "0")}`
            frame = requestAnimationFrame(tick)
        }
        frame = requestAnimationFrame(tick)
        return () => {
            cancelAnimationFrame(frame)
            v.pause()
        }
    }, [on, media.film])

    return (
        <div className="fs-reel">
            <video ref={video} src={media.film || undefined} poster={media.poster || undefined} muted loop playsInline preload="metadata" tabIndex={-1} />
            <div className="fs-shade" />
            <div key={`f${shot}`} className="fs-focus"><i /><i /><i /><i /></div>
            <p className="fs-code"><i className="fs-rec" /><span ref={time}>00:00:00</span></p>
            <p key={`t${shot}`} className="fs-title">
                {SHOTS[shot].text.split(" ").map((w, i) => (
                    <span key={i} style={{ animationDelay: `${0.12 + i * 0.14}s` }}>{w} </span>
                ))}
            </p>
            <div className="fs-cut">
                {SHOTS.map((s, i) => (
                    <i key={i} data-on={i === shot} style={{ backgroundImage: media.strip ? `url("${media.strip}")` : undefined, backgroundPosition: `${i * 50}% 50%` }} />
                ))}
                <span ref={head} />
            </div>
        </div>
    )
}

function Chat() {
    return (
        <div className="fs-chat">
            <p className="fs-in" style={{ animationDelay: ".3s" }}>Habt ihr am Samstag geöffnet?</p>
            <p className="fs-out" style={{ animationDelay: "1.1s" }}>Ja, von 10 bis 16 Uhr. Komm gern vorbei.</p>
            <p className="fs-in" style={{ animationDelay: "1.9s" }}>Perfekt, bis dann!</p>
        </div>
    )
}

function Ads({ media }: MotifProps) {
    return (
        <svg viewBox="0 0 500 500">
            <rect x="34" y="36" width="432" height="60" rx="30" fill="#1b1b1b" stroke={line} />
            <g fill="none" stroke="#B9B9B5" strokeWidth="2.4" strokeLinecap="round"><circle cx="64" cy="64" r="8.5" /><path d="M70.5 70.5l7 7" /></g>
            <text x="92" y="73" className="fs-s fs-query" fontSize="21" fill="#fff">
                {Array.from("vasen aus ton").map((c, i) => <tspan key={i} style={{ animationDelay: `${(0.25 + i * 0.07).toFixed(2)}s` }}>{c}</tspan>)}
            </text>
            <g className="fs-rise" style={{ animationDelay: "1.2s" }}>
                <rect x="34" y="110" width="432" height="98" rx="18" fill="#fff" />
                <text x="56" y="142" className="fs-s" fontSize="17" fill="#595959">Google · Anzeige</text>
                <text x="56" y="180" className="fs-h" fontSize="37" fill="#101010">Handgemachte Vasen aus Ton</text>
            </g>
            <g className="fs-rise" style={{ animationDelay: "1.7s" }}>
                <clipPath id="fs-ad"><rect x="34" y="222" width="204" height="242" rx="18" /></clipPath>
                <g clipPath="url(#fs-ad)">
                    <rect x="34" y="222" width="204" height="242" fill="#8a8a86" />
                    <image href={media.product || undefined} x="34" y="222" width="204" height="242" preserveAspectRatio="xMidYMid slice" />
                    <rect x="34" y="222" width="204" height="46" fill="#2a2a2a" />
                    <text x="50" y="251" className="fs-s" fontSize="17" fill="#fff">Meta · Anzeige</text>
                    <rect x="46" y="410" width="180" height="42" rx="12" fill="#fff" />
                    <text x="136" y="437" textAnchor="middle" className="fs-s" fontSize="18" fill="#101010">Jetzt ansehen</text>
                </g>
            </g>
            <g className="fs-rise" style={{ animationDelay: "2.1s" }}>
                <rect x="252" y="222" width="214" height="242" rx="18" fill="#1b1b1b" stroke={line} />
                <text x="272" y="254" className="fs-s" fontSize="17" fill="#B9B9B5">Anfragen</text>
                <path d="M272 344H446" stroke={line} />
                <path className="fs-curve" pathLength={1} d="M272 334C296 332 304 318 326 320S356 306 376 300S404 276 446 268" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
                <text x="272" y="384" className="fs-s" fontSize="17" fill="#B9B9B5">Google</text>
                <text x="272" y="428" className="fs-s" fontSize="17" fill="#B9B9B5">Meta</text>
                <rect x="272" y="394" width="174" height="8" rx="4" fill={line} /><rect className="fs-b1" x="272" y="394" width="174" height="8" rx="4" fill="#fff" />
                <rect x="272" y="438" width="174" height="8" rx="4" fill={line} /><rect className="fs-b2" x="272" y="438" width="174" height="8" rx="4" fill="#fff" />
            </g>
        </svg>
    )
}

function Shop({ media }: MotifProps) {
    return (
        <svg viewBox="0 0 500 400">
            <rect x="34" y="30" width="176" height="340" rx="28" fill="#1b1b1b" stroke="rgba(255,255,255,.4)" />
            <clipPath id="fs-pr"><rect x="46" y="42" width="152" height="176" rx="18" /></clipPath>
            <g clipPath="url(#fs-pr)">
                <rect x="46" y="42" width="152" height="176" fill="#8a8a86" />
                <image href={media.product || undefined} x="46" y="42" width="152" height="176" preserveAspectRatio="xMidYMid slice" />
            </g>
            <text x="50" y="250" className="fs-s" fontSize="18" fill="#fff">Vase aus Ton</text>
            <text x="50" y="276" className="fs-s" fontSize="18" fill="#B9B9B5">48 €</text>
            <g className="fs-press">
                <rect x="46" y="304" width="152" height="50" rx="15" fill="#fff" />
                <text x="122" y="335" textAnchor="middle" className="fs-s fs-a0" fontSize="18" fill="#101010">Bestellen</text>
                <text x="122" y="335" textAnchor="middle" className="fs-s fs-a1" fontSize="18" fill="#101010">Bestellt</text>
            </g>
            <rect x="246" y="30" width="220" height="158" rx="18" fill="#1b1b1b" stroke="rgba(255,255,255,.4)" />
            <path d="M334 188l-7 32h58l-7-32" fill="#2a2a2a" />
            <text x="266" y="64" className="fs-s" fontSize="17" fill="#B9B9B5">Kasse im Laden</text>
            <text x="265" y="118" className="fs-h" fontSize="56" fill="#fff">48,00 €</text>
            <text x="266" y="162" className="fs-s fs-c0" fontSize="18" fill="#fff">Karte vorhalten</text>
            <g className="fs-c1"><path d="M267 156l6 6 11-13" fill="none" stroke="#fff" strokeWidth="2.4" /><text x="294" y="162" className="fs-s" fontSize="18" fill="#fff">Bezahlt</text></g>
            <g className="fs-card">
                <rect x="388" y="150" width="98" height="62" rx="9" fill="#DADAD6" />
                <rect x="400" y="166" width="17" height="13" rx="3" fill="#8a8a86" /><path d="M400 196h42" stroke="#8a8a86" strokeWidth="4" strokeLinecap="round" />
            </g>
            <path d="M210 329H246M356 220V288" stroke="rgba(255,255,255,.35)" strokeDasharray="3 5" />
            <circle className="fs-go1" cx="210" cy="329" r="5" fill="#fff" /><circle className="fs-go2" cx="356" cy="220" r="5" fill="#fff" />
            <rect x="246" y="288" width="220" height="82" rx="18" fill="#fff" />
            <text x="266" y="324" className="fs-s" fontSize="18" fill="#101010">Bestand</text>
            <text x="266" y="348" className="fs-s" fontSize="17" fill="#595959">überall gleich</text>
            {["12", "11", "10"].map((n, i) => (
                <text key={n} x="446" y="349" textAnchor="end" className={`fs-h fs-n${i}`} fontSize="62" fill="#101010">{n}</text>
            ))}
        </svg>
    )
}

function Brand() {
    return (
        <svg viewBox="0 0 600 400">
            <g stroke={line} fill="none">
                <path className="fs-draw" pathLength={1} d="M40 92H380M40 308H380M94 40V360M326 40V360" />
                <path className="fs-draw" pathLength={1} d="M58 385L222 31M362 385L198 31" />
                <circle className="fs-draw" pathLength={1} cx="210" cy="200" r="108" />
            </g>
            <g transform="translate(100 92) scale(2.16)">
                <path className="fs-late" d={A_PATH} fill="#fff" />
            </g>
            <text x="432" y="150" className="fs-late" fill="#fff" fontFamily='"Alumni Sans","Alumni Sans Placeholder",sans-serif' fontWeight={300} fontSize="104" letterSpacing="-3">Aa</text>
            {["#FFFFFF", "#DADAD6", "#8A8A86", "#3A3A3A"].map((c, i) => (
                <rect key={c} className="fs-pop" style={{ animationDelay: `${0.9 + i * 0.1}s` }} x="436" y={186 + i * 32} width="110" height="24" rx="5" fill={c} />
            ))}
        </svg>
    )
}

function Web() {
    return (
        <svg viewBox="0 0 640 400">
            <rect x="50" y="46" width="470" height="308" rx="12" fill="#1b1b1b" stroke={line} />
            <path d="M50 78H520" stroke={line} />
            {[70, 84, 98].map((x) => <circle key={x} cx={x} cy="62" r="3.5" fill="rgba(255,255,255,.35)" />)}
            <clipPath id="fs-web"><rect x="51" y="79" width="468" height="274" /></clipPath>
            <g clipPath="url(#fs-web)">
                <g className="fs-scroll">
                    <rect x="78" y="112" width="250" height="20" rx="4" fill="#fff" />
                    <rect x="78" y="142" width="180" height="20" rx="4" fill="#fff" />
                    <rect x="78" y="182" width="210" height="7" rx="3.5" fill="rgba(255,255,255,.35)" />
                    <rect x="78" y="198" width="170" height="7" rx="3.5" fill="rgba(255,255,255,.35)" />
                    <rect x="78" y="226" width="92" height="28" rx="8" fill="#fff" />
                    <rect x="352" y="112" width="140" height="142" rx="10" fill="url(#fs-g)" />
                    {[0, 1, 2].map((i) => <rect key={i} x={78 + i * 141} y="292" width="132" height="110" rx="10" fill={soft} stroke={line} />)}
                    <rect x="78" y="436" width="414" height="120" rx="10" fill="url(#fs-g)" />
                </g>
            </g>
            <linearGradient id="fs-g" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#f4f4f2" /><stop offset="1" stopColor="#5b5b5b" /></linearGradient>
            <g className="fs-phone">
                <rect x="462" y="128" width="128" height="242" rx="20" fill="#101010" stroke="rgba(255,255,255,.5)" />
                <rect x="478" y="156" width="84" height="11" rx="3" fill="#fff" />
                <rect x="478" y="173" width="64" height="11" rx="3" fill="#fff" />
                <rect x="478" y="196" width="96" height="70" rx="7" fill="url(#fs-g)" />
                <rect x="478" y="278" width="96" height="5" rx="2.5" fill="rgba(255,255,255,.35)" />
                <rect x="478" y="290" width="74" height="5" rx="2.5" fill="rgba(255,255,255,.35)" />
                <rect x="478" y="312" width="96" height="24" rx="7" fill="#fff" />
            </g>
        </svg>
    )
}

function Ki() {
    return (
        <div className="fs-ki">
            <p className="fs-prompt"><span>Drei Themen für nächste Woche</span></p>
            <div className="fs-ideas">
                {["Einblick", "Tipp", "Angebot"].map((t, i) => (
                    <div key={t} className="fs-idea" style={{ animationDelay: `${1.5 + i * 0.18}s` }}>
                        <b>{t}</b><i /><i /><i />
                    </div>
                ))}
            </div>
            <p className="fs-ok">
                <svg viewBox="0 0 20 20" width="18" height="18"><path d="M4 10.5l4 4 8-9" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg>
                Von dir freigegeben
            </p>
        </div>
    )
}

const MOTIF: Record<MotifName, (p: MotifProps) => JSX.Element> = { plan: Plan, reel: Reel, chat: Chat, ads: Ads, brand: Brand, web: Web, shop: Shop, ki: Ki }

const CSS = `
.fs-serv{--d:"Alumni Sans","Alumni Sans Placeholder",sans-serif;--b:Inter,"Inter Placeholder",sans-serif;color:#101010}
.fs-serv p,.fs-serv h3{margin:0}
.fs-stage{box-sizing:border-box;max-width:1200px;height:100%;margin:0 auto;padding:104px 48px 48px;display:grid;grid-template-columns:minmax(0,5fr) minmax(0,6fr);gap:clamp(40px,6vw,96px);align-items:center}
.fs-list{list-style:none;margin:0;padding:0}
.fs-list button{all:unset;box-sizing:border-box;cursor:pointer;display:block;width:100%;padding:clamp(5px,.9vh,10px) 0;font-family:var(--d);font-weight:300;font-size:clamp(26px,min(3.9vw,calc((100vh - 312px)/var(--n)/1.24)),56px);line-height:1;letter-spacing:-.025em;color:#767672;transition:color .35s}
.fs-list button:hover{color:#101010}.fs-list button:focus-visible{outline:2px solid #101010;outline-offset:4px;border-radius:4px}
.fs-list li[data-on=true] button{color:#101010}
.fs-list h3{font:inherit;letter-spacing:inherit}
.fs-more{display:grid;grid-template-rows:0fr;transition:grid-template-rows .5s cubic-bezier(.22,1,.36,1)}
.fs-list li[data-on=true] .fs-more{grid-template-rows:1fr}
.fs-more>div{overflow:hidden}
.fs-more p{font-family:var(--b);font-size:clamp(16px,1.25vw,18px);line-height:1.6;letter-spacing:-.012em;color:#595959;max-width:440px;padding:6px 0 18px;opacity:0;transition:opacity .35s;text-wrap:pretty}
.fs-list li[data-on=true] p{opacity:1;transition-delay:.12s}
.fs-view{position:relative;width:100%;height:100%;min-height:0;display:grid;place-items:center}
.fs-box{position:relative;transition:width .75s cubic-bezier(.22,1,.36,1),height .75s cubic-bezier(.22,1,.36,1)}
.fs-pane{position:absolute;inset:22px;background:#101010;border-radius:12px;overflow:hidden;container-type:size}
.fs-corner{position:absolute;width:34px;height:34px;border:0 solid #101010}
.fs-format{position:absolute;left:50%;bottom:-5px;transform:translateX(-50%);font-family:var(--b);font-size:13px;font-weight:500;line-height:1;color:#595959;font-variant-numeric:tabular-nums}
.fs-m{position:absolute;inset:0;opacity:0;visibility:hidden;transition:opacity .3s,visibility 0s .3s}
.fs-m[data-on=true]{opacity:1;visibility:visible;transition:opacity .5s .22s}
.fs-m>svg,.fs-reel>svg{position:absolute;inset:0;width:100%;height:100%;display:block}
.fs-t{font-family:var(--b);font-size:14px;font-weight:500;fill:#B9B9B5}
.fs-reel{position:absolute;inset:0;background:#0b0b0b;color:#fff;font-family:var(--b)}
.fs-reel video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
.fs-shade{position:absolute;inset:0;background:linear-gradient(rgba(0,0,0,.42),transparent 20%,transparent 52%,rgba(0,0,0,.74))}
.fs-code{position:absolute;left:7cqw;top:3.4cqh;display:flex;align-items:center;gap:8px;font-size:13px;font-weight:500;line-height:1;font-variant-numeric:tabular-nums}
.fs-rec{width:8px;height:8px;border-radius:50%;background:#fff}
.fs-title{position:absolute;left:7cqw;right:5cqw;bottom:15.5cqh;font-family:var(--d);font-weight:300;font-size:16.5cqw;line-height:.95;letter-spacing:-.03em;white-space:nowrap}
.fs-title span{display:inline-block;white-space:pre}
.fs-cut{position:absolute;left:7cqw;right:7cqw;bottom:4cqh;height:7.6cqh;display:grid;grid-template-columns:repeat(3,1fr);gap:3px}
.fs-cut i{background-size:300% 100%;background-color:#333;border-radius:5px;opacity:.5;transition:opacity .2s}.fs-cut i[data-on=true]{opacity:1}
.fs-cut span{position:absolute;left:0;top:-5px;bottom:-5px;width:2px;margin-left:-1px;border-radius:2px;background:#fff;box-shadow:0 0 0 1px rgba(0,0,0,.35)}
.fs-focus{position:absolute;left:28cqw;top:33cqh;width:44cqw;height:44cqw}
.fs-focus i{position:absolute;width:16px;height:16px;border:0 solid #fff}
.fs-focus i:nth-child(1){left:0;top:0;border-width:1.5px 0 0 1.5px}.fs-focus i:nth-child(2){right:0;top:0;border-width:1.5px 1.5px 0 0}
.fs-focus i:nth-child(3){right:0;bottom:0;border-width:0 1.5px 1.5px 0}.fs-focus i:nth-child(4){left:0;bottom:0;border-width:0 0 1.5px 1.5px}
.fs-s{font-family:var(--b);font-weight:500;letter-spacing:-.01em}.fs-h{font-family:var(--d);font-weight:300;letter-spacing:-.025em}
.fs-b1{transform:scaleX(.62)}.fs-b2{transform:scaleX(.38)}.fs-b1,.fs-b2{transform-box:fill-box;transform-origin:left}
.fs-a0,.fs-c0,.fs-n0,.fs-n1,.fs-go1,.fs-go2{opacity:0}
.fs-chat{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;gap:14px;padding:9%;font-family:var(--b);font-size:clamp(14px,1.35vw,19px);line-height:1.4;letter-spacing:-.01em}
.fs-chat p{max-width:78%;padding:13px 18px;border-radius:20px}
.fs-chat .fs-in{align-self:flex-start;background:#2a2a2a;color:#fff;border-bottom-left-radius:6px}
.fs-chat .fs-out{align-self:flex-end;background:#fff;color:#101010;border-bottom-right-radius:6px}
.fs-ki{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;gap:5.4cqh;padding:0 8cqw;font-family:var(--b);font-size:5cqh;color:#fff;letter-spacing:-.01em}
.fs-prompt{border:1px solid ${line};border-radius:3cqh;padding:4cqh 4cqw;line-height:1.3}
.fs-prompt span{display:inline-block;white-space:nowrap;border-right:2px solid #fff;padding-right:.25em}
.fs-ideas{display:grid;grid-template-columns:repeat(3,1fr);gap:2.4cqw}
.fs-idea{background:#1f1f1f;border-radius:10px;padding:12% 12% 16%;display:grid;gap:2.6cqh}
.fs-idea b{font-weight:500;line-height:1.2;margin-bottom:1cqh}.fs-idea i{height:1.5cqh;border-radius:3px;background:${line}}.fs-idea i:last-child{width:60%}
.fs-ok{display:inline-flex;align-items:center;gap:.5em;align-self:flex-start;background:#fff;color:#101010;font-weight:500;border-radius:99px;padding:2.8cqh 4cqw 2.8cqh 3cqw;line-height:1.2}.fs-ok svg{width:1.1em;height:1.1em}
.fs-play .fs-m[data-on=true] .fs-pop{animation:fs-pop .55s cubic-bezier(.22,1,.36,1) both;transform-box:fill-box;transform-origin:center}
.fs-play .fs-m[data-on=true] .fs-chat p,.fs-play .fs-m[data-on=true] .fs-idea{animation:fs-up .55s cubic-bezier(.22,1,.36,1) both}
.fs-play .fs-m[data-on=true] .fs-ok{animation:fs-up .55s cubic-bezier(.22,1,.36,1) 2.5s both}
.fs-play .fs-m[data-on=true] .fs-prompt span{animation:fs-type 1.1s steps(29) .3s both}
.fs-play .fs-m[data-on=true] .fs-draw{stroke-dasharray:1;animation:fs-draw 1.2s cubic-bezier(.4,0,.2,1) .2s both}
.fs-play .fs-m[data-on=true] .fs-late{animation:fs-fade .7s .8s both}
.fs-play .fs-m[data-on=true] .fs-scroll{animation:fs-scroll 7s cubic-bezier(.6,0,.3,1) 1.2s infinite alternate}
.fs-play .fs-m[data-on=true] .fs-phone{animation:fs-up .7s cubic-bezier(.22,1,.36,1) .5s both}
.fs-play .fs-m[data-on=true] .fs-rec{animation:fs-blink 1.4s steps(2,jump-none) infinite}
.fs-play .fs-m[data-on=true] .fs-focus{animation:fs-focus .6s cubic-bezier(.22,1,.36,1) both}
.fs-play .fs-m[data-on=true] .fs-title span{animation:fs-up .5s cubic-bezier(.22,1,.36,1) both}
.fs-play .fs-m[data-on=true] .fs-query tspan{animation:fs-key .01s linear both}
.fs-play .fs-m[data-on=true] .fs-rise{animation:fs-up .6s cubic-bezier(.22,1,.36,1) both}
.fs-play .fs-m[data-on=true] .fs-curve{stroke-dasharray:1;animation:fs-draw 1.4s cubic-bezier(.4,0,.2,1) 2.5s both}
.fs-play .fs-m[data-on=true] .fs-b1{animation:fs-b1 6s ease-in-out 2.6s infinite}
.fs-play .fs-m[data-on=true] .fs-b2{animation:fs-b2 6s ease-in-out 2.6s infinite}
.fs-play .fs-m[data-on=true] .fs-a0{animation:fs-a0 8s linear infinite}
.fs-play .fs-m[data-on=true] .fs-a1{animation:fs-a1 8s linear infinite}
.fs-play .fs-m[data-on=true] .fs-press{animation:fs-press 8s linear infinite;transform-box:fill-box;transform-origin:center}
.fs-play .fs-m[data-on=true] .fs-c0{animation:fs-c0 8s linear infinite}
.fs-play .fs-m[data-on=true] .fs-c1{animation:fs-c1 8s linear infinite}
.fs-play .fs-m[data-on=true] .fs-card{animation:fs-card 8s linear infinite}
.fs-play .fs-m[data-on=true] .fs-go1{animation:fs-go1 8s linear infinite}
.fs-play .fs-m[data-on=true] .fs-go2{animation:fs-go2 8s linear infinite}
.fs-play .fs-m[data-on=true] .fs-n0{animation:fs-n0 8s linear infinite}
.fs-play .fs-m[data-on=true] .fs-n1{animation:fs-n1 8s linear infinite}
.fs-play .fs-m[data-on=true] .fs-n2{animation:fs-n2 8s linear infinite}
@keyframes fs-b1{0%,20%,100%{transform:scaleX(.62)}45%,70%{transform:scaleX(.44)}}
@keyframes fs-b2{0%,20%,100%{transform:scaleX(.38)}45%,70%{transform:scaleX(.56)}}
@keyframes fs-a0{0%,19%{opacity:1}20%,97%{opacity:0}100%{opacity:1}}
@keyframes fs-a1{0%,19%{opacity:0}20%,97%{opacity:1}100%{opacity:0}}
@keyframes fs-press{0%,16%{transform:scale(1)}18.5%{transform:scale(.94)}22%,100%{transform:scale(1)}}
@keyframes fs-go1{0%,22%{opacity:0;transform:none}23%{opacity:1;transform:none}30%{opacity:1;transform:translateX(36px)}31%,100%{opacity:0;transform:translateX(36px)}}
@keyframes fs-n0{0%,30%{opacity:1;transform:none}32%,97%{opacity:0;transform:translateY(-10px)}98%{opacity:0;transform:none}100%{opacity:1}}
@keyframes fs-n1{0%,30%{opacity:0;transform:translateY(10px)}32%,68%{opacity:1;transform:none}70%,100%{opacity:0;transform:translateY(-10px)}}
@keyframes fs-n2{0%,68%{opacity:0;transform:translateY(10px)}70%,97%{opacity:1;transform:none}100%{opacity:0}}
@keyframes fs-card{0%,44%{opacity:0;transform:translate(36px,46px) rotate(9deg)}52%,64%{opacity:1;transform:none}72%,100%{opacity:0;transform:translate(36px,46px) rotate(9deg)}}
@keyframes fs-c0{0%,56%{opacity:1}57%,97%{opacity:0}100%{opacity:1}}
@keyframes fs-c1{0%,56%{opacity:0}57%,97%{opacity:1}100%{opacity:0}}
@keyframes fs-go2{0%,59%{opacity:0;transform:none}60%{opacity:1;transform:none}68%{opacity:1;transform:translateY(68px)}69%,100%{opacity:0;transform:translateY(68px)}}
@keyframes fs-pop{from{opacity:0;transform:scale(.7)}}
@keyframes fs-up{from{opacity:0;transform:translateY(16px)}}
@keyframes fs-fade{from{opacity:0}}
@keyframes fs-key{from{fill-opacity:0}to{fill-opacity:1}}
@keyframes fs-type{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0)}}
@keyframes fs-draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
@keyframes fs-scroll{0%,12%{transform:translateY(0)}88%,100%{transform:translateY(-225px)}}
@keyframes fs-focus{from{opacity:0;transform:scale(1.7)}}
@keyframes fs-blink{from{opacity:1}to{opacity:.15}}
.fs-dots{display:none}
@media(max-width:809px){
.fs-stage{padding:84px 20px 60px;grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto;gap:26px}
.fs-view{order:-1}
.fs-list{display:grid;min-height:206px}
.fs-list li{grid-area:1/1;opacity:0;visibility:hidden;transition:opacity .3s,visibility 0s .3s}
.fs-list li[data-on=true]{opacity:1;visibility:visible;transition:opacity .4s .12s}
.fs-list button{font-size:40px;pointer-events:none;padding:0 0 4px}
.fs-more{grid-template-rows:1fr}
.fs-more p{padding:6px 0 0}
.fs-pane{inset:16px}.fs-corner{width:24px;height:24px}
.fs-dots{display:flex;gap:6px;position:absolute;left:20px;right:92px;bottom:38px}
.fs-dots i{height:2px;flex:1;background:#DADAD6;transition:background .3s}.fs-dots i[data-on=true]{background:#101010}
.fs-chat{font-size:15px}
}
@media(prefers-reduced-motion:reduce){.fs-serv *{transition-duration:.01s!important;animation:none!important}}
`

interface Service {
    title: string
    text: string
    motif: MotifName
}
interface Props {
    services: Service[]
    stepLength: number
    film: string
    poster: string
    strip: string
    product: string
    style?: React.CSSProperties
}

const DEFAULTS: Service[] = [
    { motif: "plan", title: "Social-Media-Betreuung", text: "Ziele, Themenplanung, Redaktionsplan, Produktion und Veröffentlichung aus einer Hand. Mit Auswertung im vereinbarten Rhythmus." },
    { motif: "reel", title: "Foto, Video & Reels", text: "Einzelne Produktionen oder Kampagnenmotive für deine Kanäle, geplant für das, was du erreichen willst." },
    { motif: "chat", title: "Community-Management", text: "Wir beantworten Kommentare und Nachrichten in deinem Ton und geben an dich weiter, was du selbst entscheiden willst." },
    { motif: "ads", title: "Google Ads & Meta Ads", text: "Anzeigen in der Google-Suche, auf Instagram und Facebook. Wir legen Ziel und Budget mit dir fest, gestalten die Anzeigen und werten sie laufend aus." },
    { motif: "brand", title: "Branding & Design", text: "Visuelle Identität, Farben, Typografie, Bildsprache und Vorlagen, damit dein Auftritt überall zusammenpasst." },
    { motif: "web", title: "Webdesign & Entwicklung", text: "Landingpages und Unternehmenswebsites in Framer, von der Seitenstruktur bis zum Launch und mobil geprüft." },
    { motif: "shop", title: "Shopify Onlineshop & POS", text: "Wir bauen deinen Onlineshop auf oder richten die Kasse an deinem Standort ein. Einrichtung und laufende Pflege gehören dazu." },
    { motif: "ki", title: "KI-Beratung", text: "Wir finden sinnvolle Einsätze für KI in deinem Alltag, richten Werkzeuge ein und weisen dein Team ein." },
]

/**
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight auto
 */
export default function ServiceStage({ services, stepLength, film, poster, strip, product, style }: Props) {
    const items = services?.length ? services : DEFAULTS
    const onCanvas = RenderTarget.current() === RenderTarget.canvas
    const reduced = useReducedMotion()
    const media: Media = { film, poster, strip, product }
    const root = React.useRef<HTMLDivElement>(null)
    const view = React.useRef<HTMLDivElement>(null)
    const [active, setActive] = React.useState(0)
    const [play, setPlay] = React.useState(false)
    const [space, setSpace] = React.useState({ w: 560, h: 560 })

    const { scrollYProgress } = useScroll({ target: root, offset: ["start start", "end end"] })
    useMotionValueEvent(scrollYProgress, "change", (v) => {
        setActive(Math.min(items.length - 1, Math.max(0, Math.floor(v * items.length))))
    })

    React.useEffect(() => {
        const el = view.current
        if (!el) return
        const ro = new ResizeObserver(() => setSpace({ w: el.clientWidth, h: el.clientHeight }))
        ro.observe(el)
        const io = new IntersectionObserver(([e]) => setPlay(e.isIntersecting), { threshold: 0.35 })
        io.observe(el)
        return () => {
            ro.disconnect()
            io.disconnect()
        }
    }, [])

    const go = (i: number) => {
        const el = root.current
        if (!el || onCanvas) return
        const travel = el.offsetHeight - window.innerHeight
        const top = el.getBoundingClientRect().top + window.scrollY
        window.scrollTo({ top: top + (travel * (i + 0.5)) / items.length, behavior: reduced ? "auto" : "smooth" })
    }

    const format = FORMAT[items[active]?.motif] ?? FORMAT.plan
    // Rahmen so groß wie möglich, Flächen der Formate optisch angeglichen
    const pad = 44
    const maxH = Math.min(space.h - 24, 640)
    let h = Math.min(maxH, Math.sqrt((space.w * maxH * 0.72) / format.ratio))
    let w = (h - pad) * format.ratio + pad
    if (w > space.w) {
        w = space.w
        h = (w - pad) / format.ratio + pad
    }
    const corner = (s: React.CSSProperties) => <span className="fs-corner" style={s} />

    return (
        <div
            ref={root}
            className={`fs-serv${play && !onCanvas ? " fs-play" : ""}`}
            style={{
                ...style,
                ["--n" as string]: items.length,
                position: "relative",
                width: "100%",
                height: onCanvas ? 800 : `calc(${items.length * stepLength}vh + 100svh)`,
            }}
        >
            <style dangerouslySetInnerHTML={{ __html: CSS }} />
            <div style={{ position: onCanvas ? "relative" : "sticky", top: 0, height: onCanvas ? 800 : "100svh", overflow: "hidden" }}>
                <div className="fs-stage">
                    <ul className="fs-list">
                        {items.map((s, i) => (
                            <li key={i} data-on={i === active}>
                                <h3>
                                    <button type="button" aria-current={i === active ? "true" : undefined} onClick={() => go(i)}>{s.title}</button>
                                </h3>
                                <div className="fs-more"><div><p>{s.text}</p></div></div>
                            </li>
                        ))}
                    </ul>
                    <div ref={view} className="fs-view" aria-hidden="true">
                        <div className="fs-box" style={{ width: w, height: h }}>
                            {corner({ left: 0, top: 0, borderLeftWidth: 2, borderTopWidth: 2 })}
                            {corner({ right: 0, top: 0, borderRightWidth: 2, borderTopWidth: 2 })}
                            {corner({ left: 0, bottom: 0, borderLeftWidth: 2, borderBottomWidth: 2 })}
                            {corner({ right: 0, bottom: 0, borderRightWidth: 2, borderBottomWidth: 2 })}
                            <div className="fs-pane">
                                {items.map((s, i) => {
                                    const M = MOTIF[s.motif] ?? Plan
                                    return (
                                        <div key={i} className="fs-m" data-on={i === active}>
                                            <M on={i === active && play && !onCanvas && !reduced} media={media} />
                                        </div>
                                    )
                                })}
                            </div>
                            <span className="fs-format">{format.label}</span>
                        </div>
                    </div>
                </div>
                <div className="fs-dots" aria-hidden="true">
                    {items.map((_, i) => <i key={i} data-on={i <= active} />)}
                </div>
            </div>
        </div>
    )
}

ServiceStage.defaultProps = { services: DEFAULTS, stepLength: 65, film: "", poster: "", strip: "", product: "" }

addPropertyControls(ServiceStage, {
    services: {
        type: ControlType.Array,
        title: "Leistungen",
        control: {
            type: ControlType.Object,
            controls: {
                title: { type: ControlType.String, title: "Titel", defaultValue: "Leistung" },
                text: { type: ControlType.String, title: "Text", displayTextArea: true, defaultValue: "" },
                motif: {
                    type: ControlType.Enum,
                    title: "Motiv",
                    options: ["plan", "reel", "chat", "ads", "brand", "web", "shop", "ki"],
                    optionTitles: ["Redaktionsplan 4:5", "Reel 9:16", "Chat 1:1", "Anzeigen 1:1", "Marke 3:2", "Website 16:10", "Shop und Kasse 5:4", "KI 4:3"],
                    defaultValue: "plan",
                },
            },
        },
        defaultValue: DEFAULTS,
    },
    stepLength: { type: ControlType.Number, title: "Scrollweg", min: 40, max: 150, step: 5, unit: "vh", defaultValue: 65 },
    film: { type: ControlType.File, title: "Reel Film", allowedFileTypes: ["mp4"] },
    poster: { type: ControlType.Image, title: "Reel Standbild" },
    strip: { type: ControlType.Image, title: "Reel Streifen" },
    product: { type: ControlType.Image, title: "Produktbild" },
})
