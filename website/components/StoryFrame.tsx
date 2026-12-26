import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

/** Wer wir sind: Ein Rahmen wandert beim Scrollen von Station zu Station. */

const CSS = `
.fs-story{--d:"Alumni Sans","Alumni Sans Placeholder",sans-serif;--b:Inter,"Inter Placeholder",sans-serif;--ease:cubic-bezier(.22,1,.36,1);color:#101010;container-type:inline-size}
.fs-story h2,.fs-story h3,.fs-story p,.fs-story ol{margin:0;padding:0}
.fs-story h2,.fs-story h3,.fs-story .fs-close p{font-family:var(--d);font-weight:300}
.fs-story .fs-label{font-family:var(--b);font-weight:700;font-size:12px;line-height:1;letter-spacing:.16em;text-transform:uppercase;color:#595959}
.fs-story .fs-intro{display:grid;grid-template-columns:calc((100% - 176px)*.53488 + 48px) 1fr;gap:20px 80px;align-items:end}
.fs-story .fs-label{grid-column:1/-1}
.fs-story h2{font-size:72px;line-height:.95;letter-spacing:-.03em;text-wrap:balance}
.fs-story .fs-lead,.fs-story li p{font-family:var(--b);font-size:18px;line-height:1.6;letter-spacing:-.015em;color:#595959;text-wrap:pretty}
.fs-story .fs-track{position:relative;margin:88px 0 104px}
.fs-story ol{list-style:none}
.fs-story li{display:grid;grid-template-columns:1.15fr 1fr;gap:12px 80px;align-items:center;padding:44px 48px}
.fs-story h3{font-size:56px;line-height:.98;letter-spacing:-.03em;color:#767672;transition:color .4s;text-wrap:balance}
.fs-story li[data-on=true] h3{color:#101010}
.fs-story li p{max-width:440px}
.fs-story .fs-frame{position:absolute;left:0;right:0;top:0;pointer-events:none;transition:transform .7s var(--ease),height .7s var(--ease)}
.fs-story .fs-frame i{position:absolute;width:28px;height:28px;border:0 solid #101010}
.fs-story .fs-frame i:nth-child(1){left:0;top:0;border-width:2px 0 0 2px}
.fs-story .fs-frame i:nth-child(2){right:0;top:0;border-width:2px 2px 0 0}
.fs-story .fs-frame i:nth-child(3){left:0;bottom:0;border-width:0 0 2px 2px}
.fs-story .fs-frame i:nth-child(4){right:0;bottom:0;border-width:0 2px 2px 0}
.fs-story .fs-close{display:flex;justify-content:space-between;align-items:flex-end;gap:32px 80px}
.fs-story .fs-close p{font-size:56px;line-height:1;letter-spacing:-.03em;max-width:780px;text-wrap:balance}
.fs-story .fs-cta{flex:none;box-sizing:border-box;font-family:var(--b);font-size:17px;line-height:1.6;letter-spacing:-.02em;text-decoration:none;padding:14px 24px;border-radius:16px;border:1px solid #101010;background:#101010;color:#fff;text-align:center;transition:background .22s,color .22s}
.fs-story .fs-cta:hover{background:transparent;color:#101010}
.fs-story .fs-cta:focus-visible{outline:2px solid #101010;outline-offset:4px}
@container (max-width:1000px){
.fs-story h2{font-size:56px}.fs-story h3,.fs-story .fs-close p{font-size:44px}
.fs-story .fs-intro,.fs-story li{column-gap:48px}.fs-story .fs-intro{grid-template-columns:calc((100% - 120px)*.53488 + 36px) 1fr}.fs-story li{padding:36px}
.fs-story .fs-track{margin:64px 0 80px}
}
@container (max-width:680px){
.fs-story .fs-intro,.fs-story li{grid-template-columns:1fr}
.fs-story h2{font-size:42px}.fs-story h3{font-size:38px}.fs-story .fs-close p{font-size:38px}
.fs-story .fs-lead,.fs-story li p{font-size:16px}
.fs-story li{padding:28px 24px}
.fs-story .fs-track{margin:40px 0 56px}
.fs-story .fs-frame i{width:22px;height:22px}
.fs-story .fs-close{flex-direction:column;align-items:stretch}
}
@media(prefers-reduced-motion:reduce){.fs-story .fs-frame,.fs-story h3{transition:none}}
`

interface Station { title: string; text: string }
interface Props {
    label: string
    heading: string
    lead: string
    stations: Station[]
    closing: string
    ctaLabel: string
    ctaLink: string
    style?: React.CSSProperties
}

const DEFAULTS: Station[] = [
    { title: "Mit 14 die ersten Apps", text: "Angefangen hat es mit selbst programmierten Handy-Apps." },
    { title: "Dann Websites und eigene Systeme", text: "Daraus sind über 10 Jahre Erfahrung in Webdesign und Programmierung geworden." },
    { title: "Dazu ein BWL-Studium", text: "Deshalb schauen wir nicht nur auf Gestaltung und Technik, sondern auch darauf, ob sich etwas für dich rechnet." },
    { title: "Zwei Geschäfte und ein Onlineshop", text: "Seit über 5 Jahren sind wir selbst im Einzelhandel. Was wir dir empfehlen, muss auch in unserem Alltag bestehen." },
    { title: "ChatGPT seit der ersten Version", text: "Mit KI beschäftigen wir uns seit gut 5 Jahren. Unsere eigenen Abläufe verbessern wir laufend mit Automatisierungen und KI." },
]

/**
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight auto
 */
export default function StoryFrame({ label, heading, lead, stations, closing, ctaLabel, ctaLink, style }: Props) {
    const items = stations?.length ? stations : DEFAULTS
    const list = React.useRef<HTMLOListElement>(null)
    const [active, setActive] = React.useState(0)
    const [box, setBox] = React.useState({ y: 0, h: 0 })

    // Aktiv ist die Station, die der Bildschirmmitte am nächsten liegt
    React.useEffect(() => {
        const el = list.current
        if (!el || RenderTarget.current() === RenderTarget.canvas) return
        let frame = 0
        const pick = () => {
            frame = 0
            const mid = window.innerHeight * 0.52
            let best = 0
            let gap = Infinity
            Array.from(el.children).forEach((li, i) => {
                const r = li.getBoundingClientRect()
                const d = Math.abs(r.top + r.height / 2 - mid)
                if (d < gap) {
                    gap = d
                    best = i
                }
            })
            setActive(best)
        }
        const queue = () => {
            if (!frame) frame = requestAnimationFrame(pick)
        }
        pick()
        window.addEventListener("scroll", queue, { passive: true })
        window.addEventListener("resize", queue)
        return () => {
            cancelAnimationFrame(frame)
            window.removeEventListener("scroll", queue)
            window.removeEventListener("resize", queue)
        }
    }, [items.length])

    // Der Rahmen übernimmt Lage und Höhe der aktiven Station
    React.useEffect(() => {
        const el = list.current
        if (!el) return
        const measure = () => {
            const li = el.children[active] as HTMLElement | undefined
            if (li) setBox({ y: li.offsetTop, h: li.offsetHeight })
        }
        measure()
        const ro = new ResizeObserver(measure)
        ro.observe(el)
        return () => ro.disconnect()
    }, [active, items])

    return (
        <div className="fs-story" style={{ ...style, position: "relative", width: "100%" }}>
            <style dangerouslySetInnerHTML={{ __html: CSS }} />
            <div className="fs-intro">
                <p className="fs-label">{label}</p>
                <h2>{heading}</h2>
                <p className="fs-lead">{lead}</p>
            </div>
            <div className="fs-track">
                <div className="fs-frame" aria-hidden="true" style={{ height: box.h, transform: `translateY(${box.y}px)`, opacity: box.h ? 1 : 0 }}>
                    <i /><i /><i /><i />
                </div>
                <ol ref={list}>
                    {items.map((s, i) => (
                        <li key={i} data-on={i === active}>
                            <h3>{s.title}</h3>
                            <p>{s.text}</p>
                        </li>
                    ))}
                </ol>
            </div>
            <div className="fs-close">
                <p>{closing}</p>
                {ctaLabel ? <a className="fs-cta" href={ctaLink}>{ctaLabel}</a> : null}
            </div>
        </div>
    )
}

StoryFrame.defaultProps = {
    label: "Wer wir sind",
    heading: "Wir kennen beide Seiten.",
    lead: "Wir gestalten und programmieren. Und wir führen selbst zwei Geschäfte und einen Onlineshop.",
    stations: DEFAULTS,
    closing: "Du profitierst von unserer Erfahrung. Und von unseren Fehlern, ohne sie selbst machen zu müssen.",
    ctaLabel: "Kostenloses Erstgespräch",
    ctaLink: "/#kontakt",
}

addPropertyControls(StoryFrame, {
    label: { type: ControlType.String, title: "Label" },
    heading: { type: ControlType.String, title: "Überschrift", displayTextArea: true },
    lead: { type: ControlType.String, title: "Einleitung", displayTextArea: true },
    stations: {
        type: ControlType.Array,
        title: "Stationen",
        control: {
            type: ControlType.Object,
            controls: {
                title: { type: ControlType.String, title: "Titel", defaultValue: "Station" },
                text: { type: ControlType.String, title: "Text", displayTextArea: true, defaultValue: "" },
            },
        },
        defaultValue: DEFAULTS,
    },
    closing: { type: ControlType.String, title: "Abschluss", displayTextArea: true },
    ctaLabel: { type: ControlType.String, title: "Button" },
    ctaLink: { type: ControlType.Link, title: "Link" },
})
