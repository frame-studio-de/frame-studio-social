import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"
import { motion, useAnimationFrame, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "framer-motion"

/**
 * KI: Eine Flut an Neuigkeiten rauscht vorbei, dann schließt sich der Rahmen und es wird ruhig.
 * Danach zeigen Beispiele, wie KI bei einer einzelnen Aufgabe hilft, und was Frame Studio übernimmt.
 */

const ROWS = [
    "Neues Modell · Prompts · Noch ein Update · Bildgenerator · KI-Suche · Agenten",
    "Chatbots · Automatisierung · Version 5 · Sprachmodell · Datenschutz · Plug-ins",
    "Assistenten · Videogenerator · Noch ein Tool · Workflows · KI-Verordnung · Abo",
    "Update · Stimmgenerator · Neues Modell · Schnittstellen · Prompts · Beta",
    "Agenten · Noch ein Update · Transkription · KI-Suche · Version 6 · Chatbots",
    "Bildgenerator · Datenschutz · Noch ein Tool · Assistenten · Automatisierung · Trends",
    "Sprachmodell · Plug-ins · Videogenerator · Neues Modell · Workflows · Prompts",
]
// Tempo in Prozent der Zeilenbreite pro Sekunde, Helligkeit der Zeile
const SPEED = [2.6, -3.8, 5.2, -2.9, 4.4, -5.6, 3.3]
const LIGHT = [0.34, 0.6, 0.28, 0.5, 0.36, 0.62, 0.3]

const CSS = `
.fs-ai{--d:"Alumni Sans","Alumni Sans Placeholder",sans-serif;--b:Inter,"Inter Placeholder",sans-serif;position:relative;width:100%;background:#F6F6F4;color:#101010}
.fs-ai h2,.fs-ai h3,.fs-ai h4,.fs-ai p,.fs-ai ul{margin:0;padding:0}
.fs-ai h2,.fs-ai h3,.fs-ai h4{font-family:var(--d);font-weight:300}
.fs-ai .fs-pin{top:0;overflow:hidden;--tx:max(38px,(100% - 1060px)/2);--ty:max(112px,(100% - 540px)/2)}
.fs-ai .fs-dark{position:absolute;inset:0;background:#101010;clip-path:inset(calc(var(--p)*(var(--ty) + 24px)) calc(var(--p)*var(--tx)) calc(var(--p)*(var(--ty) - 24px)) calc(var(--p)*var(--tx)) round calc(var(--p)*12px))}
.fs-ai .fs-edge{position:absolute;pointer-events:none;top:calc(var(--p)*(var(--ty) + 24px) - 22px);bottom:calc(var(--p)*(var(--ty) - 24px) - 22px);left:calc(var(--p)*var(--tx) - 22px);right:calc(var(--p)*var(--tx) - 22px)}
.fs-ai .fs-c{position:absolute;width:34px;height:34px;border:0 solid #101010}
.fs-ai .fs-c:nth-child(1){left:0;top:0;border-width:2px 0 0 2px}.fs-ai .fs-c:nth-child(2){right:0;top:0;border-width:2px 2px 0 0}
.fs-ai .fs-c:nth-child(3){right:0;bottom:0;border-width:0 2px 2px 0}.fs-ai .fs-c:nth-child(4){left:0;bottom:0;border-width:0 0 2px 2px}
.fs-ai .fs-flood{position:absolute;inset:-2% 0;display:flex;flex-direction:column;justify-content:space-around;-webkit-mask-image:radial-gradient(ellipse 62% 34% at 50% 51%,transparent 45%,#000 100%);mask-image:radial-gradient(ellipse 62% 34% at 50% 51%,transparent 45%,#000 100%)}
.fs-ai .fs-flood div{white-space:nowrap;width:max-content;font-family:var(--d);font-weight:300;font-size:clamp(54px,13.4vh,140px);line-height:1;letter-spacing:-.03em;color:#fff;will-change:transform}
.fs-ai h2{position:absolute;inset:0;color:#fff;text-align:center}
.fs-ai .fs-say{position:absolute;left:0;right:0;top:calc(50% + 24px);display:block}
.fs-ai .fs-say>span{display:block;transform:translateY(-50%);padding:0 24px;text-wrap:balance}
.fs-ai .fs-one{font-size:clamp(72px,13vw,200px);line-height:.86;letter-spacing:-.045em}
.fs-ai .fs-two>span{padding:0 calc(var(--tx) + clamp(20px,6vw,130px))}
.fs-ai .fs-two{font-size:clamp(50px,min(9.4vw,17vh),136px);line-height:.9;letter-spacing:-.04em}
.fs-ai .fs-two small{display:block;margin:clamp(20px,3.4vh,32px) auto 0;max-width:500px;font-family:var(--b);font-weight:400;font-size:clamp(16px,1.45vw,20px);line-height:1.55;letter-spacing:-.012em;color:#B9B9B5;text-wrap:balance}
.fs-ai .fs-ai-body{box-sizing:border-box;max-width:1200px;margin:0 auto;padding:72px 48px 160px}
.fs-ai .fs-head{display:grid;grid-template-columns:7fr 5fr;gap:48px;align-items:end}
.fs-ai .fs-head h3{font-size:clamp(46px,6vw,80px);line-height:.94;letter-spacing:-.035em;text-wrap:balance}
.fs-ai .fs-head p,.fs-ai .fs-help p{font-family:var(--b);font-size:clamp(16px,1.35vw,18px);line-height:1.6;letter-spacing:-.012em;color:#595959;text-wrap:pretty}
.fs-ai .fs-tabs{display:grid;grid-template-columns:repeat(4,auto);justify-content:space-between;gap:8px 24px;margin:56px 0 0;border-bottom:1px solid #DADAD6}
.fs-ai .fs-tabs button{all:unset;box-sizing:border-box;position:relative;cursor:pointer;padding:14px 0 18px;min-height:44px;font-family:var(--d);font-weight:400;font-size:clamp(22px,2.1vw,28px);line-height:1.1;letter-spacing:-.015em;color:#6b6b68;transition:color .3s}
.fs-ai .fs-tabs button:after{content:"";position:absolute;left:0;right:0;bottom:-1px;height:2px;background:#101010;transform:scaleX(0);transform-origin:left;transition:transform .5s cubic-bezier(.22,1,.36,1)}
.fs-ai .fs-tabs button:hover,.fs-ai .fs-tabs button[aria-selected=true]{color:#101010}
.fs-ai .fs-tabs button[aria-selected=true]:after{transform:none}
.fs-ai .fs-tabs button:focus-visible,.fs-ai .fs-cta:focus-visible{outline:2px solid #101010;outline-offset:4px;border-radius:4px}
.fs-ai .fs-panels{display:grid;margin-top:48px}
.fs-ai .fs-panel{grid-area:1/1;display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:clamp(48px,6vw,88px);visibility:hidden;opacity:0}
.fs-ai .fs-panel[data-on=true]{visibility:visible;opacity:1}
.fs-ai h4{font-size:clamp(26px,2.2vw,30px);line-height:1.1;letter-spacing:-.02em}
.fs-ai .fs-give{display:flex;flex-direction:column;justify-content:center;gap:20px}
.fs-ai .fs-give ul{list-style:none;display:grid;gap:10px;justify-items:start}
.fs-ai .fs-give li{background:#fff;border-radius:10px;padding:12px 16px;font-family:var(--b);font-size:16px;line-height:1.45;letter-spacing:-.01em;color:#101010}
.fs-ai .fs-check{display:grid;grid-template-columns:22px 1fr;gap:12px;margin-top:20px;padding-top:24px;border-top:1px solid #DADAD6;font-family:var(--b);font-size:16px;line-height:1.55;letter-spacing:-.01em;color:#595959}
.fs-ai .fs-check b{font-weight:600;color:#101010}.fs-ai .fs-check svg{margin-top:3px}
.fs-ai .fs-out{position:relative;padding:22px}
.fs-ai .fs-sheet{box-sizing:border-box;height:100%;min-height:380px;background:#101010;color:#fff;border-radius:12px;padding:clamp(28px,3.4vw,48px);display:flex;flex-direction:column;justify-content:space-between;gap:32px}
.fs-ai .fs-sheet ul{list-style:none;display:grid;gap:14px;font-family:var(--b);font-size:clamp(16px,1.45vw,19px);line-height:1.55;letter-spacing:-.012em;color:#EDEDEA}
.fs-ai .fs-sheet small{font-family:var(--b);font-size:14px;line-height:1.5;color:#B9B9B5}
.fs-ai .fs-help{list-style:none;display:grid;grid-template-columns:repeat(3,1fr);gap:40px;margin:128px 0 0!important}
.fs-ai .fs-help li{border-top:1px solid #101010;padding-top:24px;display:grid;gap:14px;align-content:start}
.fs-ai .fs-help h3{font-size:clamp(32px,3.2vw,42px);line-height:1;letter-spacing:-.025em}
.fs-ai .fs-end{display:flex;align-items:center;justify-content:space-between;gap:32px;margin-top:88px}
.fs-ai .fs-end p{font-family:var(--d);font-weight:300;font-size:clamp(30px,3.2vw,42px);line-height:1.05;letter-spacing:-.025em;max-width:640px;text-wrap:balance}
.fs-ai .fs-cta{flex:none;display:inline-flex;align-items:center;justify-content:center;min-height:52px;box-sizing:border-box;padding:0 26px;border-radius:10px;background:#101010;color:#fff;font-family:var(--b);font-weight:500;font-size:16px;letter-spacing:-.01em;text-decoration:none;transition:background .2s}
.fs-ai .fs-cta:hover{background:#2c2c2c}
@media(prefers-reduced-motion:no-preference){
.fs-ai .fs-live .fs-panel[data-on=true] li{animation:fs-ai-in .6s cubic-bezier(.22,1,.36,1) calc(var(--i)*.09s + var(--w,0s)) both}
.fs-ai .fs-live .fs-panel[data-on=true] .fs-sheet{--w:.5s}
.fs-ai .fs-live .fs-panel[data-on=true] .fs-check{animation:fs-ai-in .6s cubic-bezier(.22,1,.36,1) .85s both}
.fs-ai .fs-live .fs-panel[data-on=true] .fs-c{animation:fs-ai-c .8s cubic-bezier(.22,1,.36,1) .2s both}}
@keyframes fs-ai-in{from{opacity:0;transform:translateY(14px)}}
@keyframes fs-ai-c{from{opacity:0;transform:translate(var(--cx),var(--cy))}}
.fs-ai .fs-c:nth-child(1){--cx:-18px;--cy:-18px}.fs-ai .fs-c:nth-child(2){--cx:18px;--cy:-18px}.fs-ai .fs-c:nth-child(3){--cx:18px;--cy:18px}.fs-ai .fs-c:nth-child(4){--cx:-18px;--cy:18px}
@media(max-width:1020px){.fs-ai .fs-panel{grid-template-columns:minmax(0,1fr);gap:28px;align-content:start}.fs-ai .fs-give{justify-content:flex-start}.fs-ai .fs-give .fs-check{display:none}.fs-ai .fs-sheet{min-height:300px}}
.fs-ai .fs-check.fs-low{display:none}
@media(max-width:1020px){.fs-ai .fs-check.fs-low{display:grid;margin-top:0}}
@media(max-width:809px){
.fs-ai .fs-ai-body{padding:48px 20px 104px}
.fs-ai .fs-head{grid-template-columns:minmax(0,1fr);gap:18px}
.fs-ai .fs-tabs{grid-template-columns:1fr 1fr;margin-top:36px;border:0;gap:8px}
.fs-ai .fs-tabs button{display:flex;align-items:center;padding:12px 14px;min-height:60px;border-radius:10px;background:#fff;font-size:21px;transition:background .3s,color .3s}
.fs-ai .fs-tabs button:after{display:none}
.fs-ai .fs-tabs button[aria-selected=true]{background:#101010;color:#fff}
.fs-ai .fs-panels{margin-top:32px}
.fs-ai .fs-out{padding:14px;margin:0 -8px}.fs-ai .fs-c{width:24px;height:24px}
.fs-ai .fs-sheet{padding:26px 22px}
.fs-ai .fs-help{grid-template-columns:minmax(0,1fr);gap:36px;margin-top:80px!important}
.fs-ai .fs-end{flex-direction:column;align-items:stretch;margin-top:64px;gap:24px}}
`

interface Task { title: string; input: string; output: string; check: string }
interface Help { title: string; text: string }
interface Props {
    lineOne: string
    lineTwo: string
    calm: string
    heading: string
    intro: string
    tasks: Task[]
    help: Help[]
    closing: string
    ctaLabel: string
    ctaLink: string
    scrollLength: number
    style?: React.CSSProperties
}

const TASKS: Task[] = [
    {
        title: "E-Mails beantworten",
        input: "Anfrage: „Könnt ihr euch unser Dach ansehen?“\nDi oder Do, nachmittags\nFotos vorab wären gut",
        output: "Hallo und danke für deine Anfrage.\nGern schauen wir uns das Dach an. Nächste Woche passt es Dienstag oder Donnerstag am Nachmittag.\nSchick uns vorab ein paar Fotos, dann können wir uns gut vorbereiten.",
        check: "Stimmen Termin und Ton? Dann schickst du die Mail ab.",
    },
    {
        title: "Angebote vorbereiten",
        input: "Notiz vom Termin: Bad, 8 m²\nFliesen neu, Dusche bodengleich\nStart im März",
        output: "1. Alte Fliesen entfernen, 8 m²\n2. Bodengleiche Dusche einbauen\n3. Boden und Wände neu fliesen\nGeplanter Beginn: März\nPreise: noch offen",
        check: "Du ergänzt Preise und Maße und gibst das Angebot frei.",
    },
    {
        title: "Besprechungen festhalten",
        input: "Notizen aus der Montagsrunde\nMesse im Mai, Standplan fehlt\nNeue Flyer, Lena fragt Druckerei an",
        output: "Entschieden: Wir sind im Mai auf der Messe.\nLena fragt die Druckerei nach neuen Flyern.\nOffen: Wer kümmert sich um den Standplan?",
        check: "Sind alle Aufgaben richtig verteilt? Dann geht das Protokoll ans Team.",
    },
    {
        title: "Wissen wiederfinden",
        input: "Frage: „Wie läuft bei uns eine Reklamation ab?“\nGrundlage: eure eigenen Dokumente",
        output: "1. Reklamation mit Foto aufnehmen\n2. Innerhalb von zwei Werktagen zurückmelden\n3. Lösung mit der Werkstatt abstimmen\nQuelle: Ablauf Reklamation, Seite 2",
        check: "Die Quelle steht dabei. So kannst du die Antwort nachlesen.",
    },
]
const HELP: Help[] = [
    { title: "Wir behalten den Überblick", text: "Wir verfolgen, was sich bei KI verändert, und sagen dir, was davon zu deinem Unternehmen passt." },
    { title: "Wir richten es ein", text: "Wir schauen uns deine Abläufe an, wählen mit dir passende Werkzeuge aus und testen sie, bevor du damit arbeitest." },
    { title: "Wir nehmen dein Team mit", text: "Wir zeigen allen, wie es geht, und klären, was ein Mensch freigibt. Vertrauliche Daten kommen nur in Systeme, die dafür zugelassen sind." },
]

const lines = (s: string) => (s || "").split("\n").filter(Boolean)
const Corners = () => <><i className="fs-c" /><i className="fs-c" /><i className="fs-c" /><i className="fs-c" /></>
const Check = ({ text, low }: { text: string; low?: boolean }) => (
    <p className={`fs-check${low ? " fs-low" : ""}`}>
        <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="M3 10.5l4.5 4.5L17 5" fill="none" stroke="#101010" strokeWidth="1.8" /></svg>
        <span><b>Du prüfst.</b> {text}</span>
    </p>
)

function Focus({ lineOne, lineTwo, calm, scrollLength }: Pick<Props, "lineOne" | "lineTwo" | "calm" | "scrollLength">) {
    const still = RenderTarget.current() === RenderTarget.canvas
    const [reduced, setReduced] = React.useState(false)
    const prefers = useReducedMotion()
    React.useEffect(() => setReduced(!!prefers), [prefers])
    const flat = still || reduced
    const root = React.useRef<HTMLDivElement>(null)
    const rows = React.useRef<(HTMLDivElement | null)[]>([])
    const pos = React.useRef(ROWS.map((_, i) => -((i * 13) % 50)))
    const visible = React.useRef(false)
    const pace = React.useRef(1)
    const { scrollYProgress } = useScroll({ target: root, offset: ["start start", "end end"] })

    const ease = (v: number) => (v < 0.5 ? 4 * v ** 3 : 1 - (-2 * v + 2) ** 3 / 2)
    const p = useTransform(scrollYProgress, (v) => ease(Math.min(1, Math.max(0, (v - 0.26) / 0.38))))
    const flood = useTransform(scrollYProgress, [0.26, 0.5], [1, 0])
    const one = useTransform(scrollYProgress, [0.22, 0.34], [1, 0])
    const oneScale = useTransform(scrollYProgress, [0, 0.38], [1, 0.9])
    const two = useTransform(scrollYProgress, [0.36, 0.52], [0, 1])
    const twoY = useTransform(scrollYProgress, [0.36, 0.58], [36, 0])
    useMotionValueEvent(scrollYProgress, "change", (v) => {
        pace.current = Math.max(0, 1 - Math.max(0, v - 0.2) / 0.3)
    })
    React.useEffect(() => {
        const el = root.current
        if (!el) return
        const io = new IntersectionObserver(([e]) => { visible.current = e.isIntersecting })
        io.observe(el)
        return () => io.disconnect()
    }, [])
    useAnimationFrame((_, delta) => {
        if (flat || !visible.current || pace.current === 0) return
        rows.current.forEach((el, i) => {
            if (!el) return
            // Jede Zeile enthält ihren Text doppelt, nach 50 % beginnt sie nahtlos von vorn
            let x = pos.current[i] + (SPEED[i] * pace.current * Math.min(delta, 50)) / 1000
            if (x > 0) x -= 50
            if (x < -50) x += 50
            pos.current[i] = x
            el.style.transform = `translate3d(${x}%,0,0)`
        })
    })

    return (
        <div ref={root} style={{ position: "relative", height: still ? 800 : flat ? "100svh" : `calc(${scrollLength}vh + 100svh)` }}>
            <motion.div className="fs-pin" style={{ position: flat ? "relative" : "sticky", height: still ? 800 : "100svh", ["--p" as any]: flat ? 1 : p }}>
                <div className="fs-dark">
                    <motion.div className="fs-flood" aria-hidden="true" style={{ opacity: flat ? 0 : flood }}>
                        {ROWS.map((r, i) => (
                            <div key={i} ref={(el) => { rows.current[i] = el }} style={{ opacity: LIGHT[i], transform: `translate3d(${pos.current[i]}%,0,0)` }}>
                                {`${r} · ${r} · `}
                            </div>
                        ))}
                    </motion.div>
                    <h2>
                        <motion.span className="fs-say fs-one" style={{ opacity: flat ? 0 : one, scale: flat ? 1 : oneScale }}><span>{lineOne} </span></motion.span>
                        <motion.span className="fs-say fs-two" style={{ opacity: flat ? 1 : two, y: flat ? 0 : twoY }}><span>{lineTwo}<small>{calm}</small></span></motion.span>
                    </h2>
                </div>
                <div className="fs-edge" aria-hidden="true"><Corners /></div>
            </motion.div>
        </div>
    )
}

function Tasks({ tasks }: { tasks: Task[] }) {
    const id = React.useId()
    const box = React.useRef<HTMLDivElement>(null)
    const tabs = React.useRef<(HTMLButtonElement | null)[]>([])
    const [active, setActive] = React.useState(0)
    const [live, setLive] = React.useState(false)
    React.useEffect(() => {
        const el = box.current
        if (!el || RenderTarget.current() === RenderTarget.canvas) return
        const io = new IntersectionObserver(([e]) => e.isIntersecting && (setLive(true), io.disconnect()), { threshold: 0.2 })
        io.observe(el)
        return () => io.disconnect()
    }, [])
    const onKey = (e: React.KeyboardEvent) => {
        const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0
        if (!step) return
        e.preventDefault()
        const next = (active + step + tasks.length) % tasks.length
        setActive(next)
        tabs.current[next]?.focus()
    }
    return (
        <>
            <div className="fs-tabs" role="tablist" aria-label="Beispiele für Aufgaben" onKeyDown={onKey}>
                {tasks.map((t, i) => (
                    <button key={i} ref={(el) => { tabs.current[i] = el }} type="button" role="tab" id={`${id}t${i}`} aria-controls={`${id}p${i}`} aria-selected={i === active} tabIndex={i === active ? 0 : -1} onClick={() => setActive(i)}>{t.title}</button>
                ))}
            </div>
            <div ref={box} className={`fs-panels${live ? " fs-live" : ""}`}>
                {tasks.map((t, i) => (
                    <div key={i} className="fs-panel" data-on={i === active} role="tabpanel" id={`${id}p${i}`} aria-labelledby={`${id}t${i}`}>
                        <div className="fs-give">
                            <h4>Das gibst du hinein</h4>
                            <ul>{lines(t.input).map((l, k) => <li key={k} style={{ ["--i" as any]: k }}>{l}</li>)}</ul>
                            <Check text={t.check} />
                        </div>
                        <div className="fs-out">
                            <Corners />
                            <div className="fs-sheet">
                                <h4>Das entwirft die KI</h4>
                                <ul>{lines(t.output).map((l, k) => <li key={k} style={{ ["--i" as any]: k }}>{l}</li>)}</ul>
                                <small>Ausgedachtes Beispiel</small>
                            </div>
                        </div>
                        <Check text={t.check} low />
                    </div>
                ))}
            </div>
        </>
    )
}

/**
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight auto
 */
export default function AiSection(props: Props) {
    const { heading, intro, closing, ctaLabel, ctaLink, style } = props
    const tasks = props.tasks?.length ? props.tasks : TASKS
    const help = props.help?.length ? props.help : HELP
    return (
        <div className="fs-ai" style={style}>
            <style dangerouslySetInnerHTML={{ __html: CSS }} />
            <Focus lineOne={props.lineOne} lineTwo={props.lineTwo} calm={props.calm} scrollLength={props.scrollLength} />
            <div className="fs-ai-body">
                <div className="fs-head"><h3>{heading}</h3><p>{intro}</p></div>
                <Tasks tasks={tasks} />
                <ul className="fs-help">
                    {help.map((h, i) => <li key={i}><h3>{h.title}</h3><p>{h.text}</p></li>)}
                </ul>
                <div className="fs-end"><p>{closing}</p><a className="fs-cta" href={ctaLink}>{ctaLabel}</a></div>
            </div>
        </div>
    )
}

AiSection.defaultProps = {
    lineOne: "KI entwickelt sich rasant.",
    lineTwo: "Du musst nicht hinterherkommen.",
    calm: "Das übernehmen wir und holen für dich heraus, was dir im Alltag wirklich hilft.",
    heading: "Fang mit einer einzigen Aufgabe an.",
    intro: "Am besten mit einer, die dich jede Woche Zeit kostet. So kann das aussehen:",
    tasks: TASKS,
    help: HELP,
    closing: "Welche Aufgabe würdest du gern abgeben? Erzähl uns davon.",
    ctaLabel: "Kostenloses Erstgespräch",
    ctaLink: "/#kontakt",
    scrollLength: 170,
}

const text = (title: string, area = false) => ({ type: ControlType.String, title, displayTextArea: area }) as any
addPropertyControls(AiSection, {
    lineOne: text("Zeile 1"),
    lineTwo: text("Zeile 2"),
    calm: text("Unterzeile", true),
    heading: text("Überschrift"),
    intro: text("Einleitung", true),
    tasks: {
        type: ControlType.Array,
        title: "Aufgaben",
        maxCount: 4,
        control: { type: ControlType.Object, controls: { title: text("Titel"), input: text("Eingabe", true), output: text("Entwurf", true), check: text("Prüfung", true) } },
        defaultValue: TASKS,
    },
    help: {
        type: ControlType.Array,
        title: "Unterstützung",
        maxCount: 3,
        control: { type: ControlType.Object, controls: { title: text("Titel"), text: text("Text", true) } },
        defaultValue: HELP,
    },
    closing: text("Abschluss", true),
    ctaLabel: text("Button"),
    ctaLink: { type: ControlType.Link, title: "Link" },
    scrollLength: { type: ControlType.Number, title: "Scrollweg", min: 80, max: 300, step: 10, unit: "vh", defaultValue: 170 },
})
