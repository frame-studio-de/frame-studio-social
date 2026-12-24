import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"
import { motion, useMotionValueEvent, useScroll, useSpring, useTransform } from "framer-motion"

/** Ablauf: Jeder Schritt zeichnet eine Ecke. Nach vier Schritten steht der Rahmen. */

const CSS = `
.fs-proc{color:#fff;--d:"Alumni Sans","Alumni Sans Placeholder",sans-serif;--b:Inter,"Inter Placeholder",sans-serif}
.fs-proc h3,.fs-proc p{margin:0}
.fs-proc .fs-area{position:absolute;left:50%;top:calc(50% + 28px);transform:translate(-50%,-50%);width:min(1104px,100% - 96px);height:min(620px,100% - 176px)}
.fs-proc .fs-area>svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.fs-proc .fs-step{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:22px;padding:0 9%;opacity:0;visibility:hidden;transform:translateY(26px);transition:opacity .28s,transform .28s,visibility 0s .28s}
.fs-proc .fs-step[data-pos=before]{transform:translateY(-26px)}
.fs-proc .fs-step[data-pos=on]{opacity:1;visibility:visible;transform:none;transition:opacity .5s .14s,transform .6s cubic-bezier(.22,1,.36,1) .14s}
.fs-proc h3{font-family:var(--d);font-weight:300;font-size:clamp(58px,min(10vw,19vh),156px);line-height:.88;letter-spacing:-.04em}
.fs-proc .fs-step p{font-family:var(--b);font-size:clamp(17px,1.45vw,20px);line-height:1.55;letter-spacing:-.012em;color:#B9B9B5;max-width:500px;text-wrap:balance}
.fs-proc .fs-n{font-family:var(--b);font-size:14px;font-weight:500;color:#B9B9B5;font-variant-numeric:tabular-nums}
@media(max-width:809px){.fs-proc .fs-area{width:calc(100% - 40px);height:min(600px,100% - 150px)}.fs-proc h3{font-size:64px}}
@media(prefers-reduced-motion:reduce){.fs-proc .fs-step{transition:none!important;transform:none!important}}
`

interface Step { title: string; text: string }
interface Props { steps: Step[]; stepLength: number; style?: React.CSSProperties }

const DEFAULTS: Step[] = [
    { title: "Ziel klären", text: "Wir klären, was dein Auftritt erreichen soll: Bekanntheit, Anfragen, Verkäufe oder Bewerbungen." },
    { title: "Konzept entwickeln", text: "Wir legen Themen, Formate und Kanäle fest und planen Inhalte mit klarer Aufgabe." },
    { title: "Umsetzen", text: "Wir produzieren, gestalten und setzen um. Du gibst frei, bevor etwas veröffentlicht wird." },
    { title: "Auswerten", text: "Wir werten verfügbare Daten im vereinbarten Rhythmus aus und entwickeln den Auftritt weiter." },
]

/**
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight auto
 */
export default function ProcessFrame({ steps, stepLength, style }: Props) {
    const items = steps?.length ? steps : DEFAULTS
    const onCanvas = RenderTarget.current() === RenderTarget.canvas
    const root = React.useRef<HTMLDivElement>(null)
    const area = React.useRef<HTMLDivElement>(null)
    const [active, setActive] = React.useState(0)
    const [size, setSize] = React.useState({ w: 1104, h: 620 })

    const { scrollYProgress } = useScroll({ target: root, offset: ["start start", "end end"] })
    const smooth = useSpring(scrollYProgress, { stiffness: 140, damping: 32, mass: 0.35 })
    // Die letzte Ecke ist kurz vor dem Ende geschlossen
    const drawn = useTransform(smooth, [0, 0.94], [0.06, 1])
    useMotionValueEvent(scrollYProgress, "change", (v) => {
        setActive(Math.min(items.length - 1, Math.max(0, Math.floor(v * items.length))))
    })
    React.useEffect(() => {
        const el = area.current
        if (!el) return
        const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }))
        ro.observe(el)
        return () => ro.disconnect()
    }, [])

    const { w, h } = size
    // Start Mitte links, im Uhrzeigersinn. So gehört jedem Viertel eine Ecke.
    const d = `M1 ${h / 2}V1H${w / 2}H${w - 1}V${h / 2}V${h - 1}H${w / 2}H1Z`

    return (
        <div
            ref={root}
            className="fs-proc"
            style={{
                ...style,
                position: "relative",
                width: "100%",
                background: "#101010",
                height: onCanvas ? 800 : `calc(${items.length * stepLength}vh + 100svh)`,
            }}
        >
            <style dangerouslySetInnerHTML={{ __html: CSS }} />
            <div style={{ position: onCanvas ? "relative" : "sticky", top: 0, height: onCanvas ? 800 : "100svh", overflow: "hidden" }}>
                <div ref={area} className="fs-area">
                    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" aria-hidden="true" fill="none">
                        <path d={d} stroke="rgba(255,255,255,.14)" strokeWidth="1" />
                        <motion.path d={d} stroke="#fff" strokeWidth="2" strokeLinejoin="miter" style={{ pathLength: onCanvas ? 0.25 : drawn }} />
                    </svg>
                    {items.map((s, i) => (
                        <div key={i} className="fs-step" data-pos={i === active ? "on" : i < active ? "before" : "after"}>
                            <span className="fs-n">Schritt {i + 1} von {items.length}</span>
                            <h3>{s.title}</h3>
                            <p>{s.text}</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}

ProcessFrame.defaultProps = { steps: DEFAULTS, stepLength: 80 }

addPropertyControls(ProcessFrame, {
    steps: {
        type: ControlType.Array,
        title: "Schritte",
        control: {
            type: ControlType.Object,
            controls: {
                title: { type: ControlType.String, title: "Titel", defaultValue: "Schritt" },
                text: { type: ControlType.String, title: "Text", displayTextArea: true, defaultValue: "" },
            },
        },
        defaultValue: DEFAULTS,
    },
    stepLength: { type: ControlType.Number, title: "Scrollweg", min: 40, max: 150, step: 5, unit: "vh", defaultValue: 80 },
})
