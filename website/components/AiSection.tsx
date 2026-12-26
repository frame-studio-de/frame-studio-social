import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"
import { motion, useAnimationFrame, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "framer-motion"

/**
 * KI: Eine Flut an Neuigkeiten rauscht vorbei, dann schließt sich der Rahmen und es wird ruhig.
 * Danach zeigen fünf animierte Abläufe, was KI heute übernimmt, und was Frame Studio übernimmt.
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
.fs-ai .fs-two small{display:block;margin:clamp(20px,3.4vh,32px) auto 0;max-width:540px;font-family:var(--b);font-weight:400;font-size:clamp(16px,1.45vw,20px);line-height:1.55;letter-spacing:-.012em;color:#B9B9B5;text-wrap:balance}
.fs-ai .fs-ai-body{box-sizing:border-box;max-width:1200px;margin:0 auto;padding:72px 48px 160px}
.fs-ai .fs-head{display:grid;grid-template-columns:7fr 5fr;gap:48px;align-items:end}
.fs-ai .fs-head h3{font-size:clamp(46px,6vw,80px);line-height:.94;letter-spacing:-.035em;text-wrap:balance}
.fs-ai .fs-head p,.fs-ai .fs-help p{font-family:var(--b);font-size:clamp(16px,1.35vw,18px);line-height:1.6;letter-spacing:-.012em;color:#595959;text-wrap:pretty}
.fs-ai .fs-tabs{position:relative;display:grid;grid-template-columns:repeat(5,auto);justify-content:space-between;gap:8px 24px;margin:56px 0 0;border-bottom:1px solid #DADAD6}
.fs-ai .fs-tabs button{all:unset;box-sizing:border-box;position:relative;cursor:pointer;padding:14px 0 18px;min-height:44px;font-family:var(--d);font-weight:400;font-size:clamp(20px,2.1vw,28px);line-height:1.1;letter-spacing:-.015em;color:#6b6b68;transition:color .3s}
.fs-ai .fs-tabs button:after{content:"";position:absolute;left:0;right:0;bottom:-1px;height:2px;background:#101010;transform:scaleX(0);transform-origin:left;transition:transform .5s cubic-bezier(.22,1,.36,1)}
.fs-ai .fs-tabs button:hover,.fs-ai .fs-tabs button[aria-selected=true]{color:#101010}
.fs-ai .fs-tabs button[aria-selected=true]:after{transform:none}
.fs-ai .fs-tabs button:focus-visible,.fs-ai .fs-cta:focus-visible{outline:2px solid #101010;outline-offset:4px;border-radius:4px}
.fs-ai .fs-panels{display:grid;margin-top:40px}
.fs-ai .fs-panel{grid-area:1/1;position:relative;padding:22px;visibility:hidden;opacity:0;min-width:0}
.fs-ai .fs-panel[data-on=true]{visibility:visible;opacity:1}
.fs-ai .fs-sheet{box-sizing:border-box;height:100%;background:#101010;color:#fff;border-radius:12px;padding:clamp(28px,3.6vw,48px);display:grid;grid-template-columns:minmax(0,5fr) minmax(0,6fr);grid-template-rows:auto 1fr auto;column-gap:clamp(36px,5vw,72px);font-family:var(--b);letter-spacing:-.01em}
.fs-ai h4{font-size:clamp(34px,3.9vw,52px);line-height:.98;letter-spacing:-.03em;white-space:pre-line;text-wrap:balance}
.fs-ai .fs-art{grid-column:2;grid-row:1/3;min-height:452px;display:grid;font-size:15px;line-height:1.45}
.fs-ai .fs-art>div{min-width:0;display:flex;flex-direction:column;justify-content:center;gap:14px}
.fs-ai ol{list-style:none;margin:36px 0 0;padding:0;display:grid;gap:18px;align-content:start;font-size:clamp(16px,1.35vw,18px);line-height:1.4}
.fs-ai ol li{display:grid;grid-template-columns:20px 1fr;gap:12px}.fs-ai ol svg{margin-top:2px}
.fs-ai .fs-check{grid-column:1/-1;margin-top:36px!important;padding-top:24px!important;border-top:1px solid rgba(255,255,255,.18);display:flex;justify-content:space-between;align-items:baseline;gap:12px 32px;font-size:16px;line-height:1.5;color:#B9B9B5}
.fs-ai .fs-check b{font-weight:500;color:#fff}.fs-ai .fs-check small{flex:none;font-size:14px}
.fs-ai .fs-art p{margin:0}.fs-ai .fs-art small{font-size:13px;color:#B9B9B5}
.fs-ai .fs-bub{align-self:flex-start;max-width:86%;box-sizing:border-box;padding:12px 16px!important;border-radius:16px 16px 16px 5px;background:#292929;color:#fff}
.fs-ai .fs-bub small{display:block;margin-bottom:2px}.fs-ai .fs-bub b{font-weight:600}
.fs-ai .fs-me{align-self:flex-end;background:#EDEDEA;color:#101010;border-radius:16px 16px 5px 16px}
.fs-ai .fs-tag{align-self:flex-start;display:inline-flex;align-items:center;gap:8px;border:1px solid rgba(255,255,255,.4);border-radius:99px;padding:8px 14px!important;font-weight:500;line-height:1.3}
.fs-ai h5{margin:0;font-family:var(--d);font-weight:400;font-size:26px;line-height:1;letter-spacing:-.015em}
.fs-ai .fs-video{position:relative;height:150px;border-radius:10px;overflow:hidden;background:linear-gradient(#0b0b0b,#333 62%,#0d0d0d 62.4%,#1b1b1b)}
.fs-ai .fs-sun{position:absolute;left:50%;top:44%;width:92px;height:92px;margin:-46px;border-radius:50%;background:radial-gradient(circle at 34% 28%,#fff,#dcdcd8 18%,#7d7d7a 46%,#232323 76%,#0c0c0c)}
.fs-ai .fs-time{position:absolute;right:12px;top:10px;font-size:13px;font-weight:500}
.fs-ai .fs-video svg{position:absolute;left:0;bottom:6px;width:100%;height:46px}
.fs-ai .fs-cal{display:grid;grid-template-columns:repeat(7,1fr);gap:6px}
.fs-ai .fs-cal span{height:46px;border-radius:6px;box-shadow:inset 0 0 0 1px rgba(255,255,255,.14)}.fs-ai .fs-cal i{display:block;height:100%;border-radius:6px;box-sizing:border-box}
.fs-ai .fs-r{background:#fff}.fs-ai .fs-k{background:#8A8A86}.fs-ai .fs-s{background:#101010;border:2px solid #DADAD6}
.fs-ai .fs-key{display:flex;flex-wrap:wrap;gap:6px 22px}.fs-ai .fs-key span{display:inline-flex;align-items:center;gap:8px}.fs-ai .fs-key i{width:14px;height:14px;border-radius:3px;box-sizing:border-box}
.fs-ai .fs-art .fs-s-offer{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,6fr);gap:20px;align-items:center}
.fs-ai .fs-mail{display:grid;gap:12px;justify-items:start}.fs-ai .fs-mail .fs-bub{max-width:none}
.fs-ai .fs-rooms{display:grid;grid-template-columns:1fr 1fr;gap:8px;width:100%}
.fs-ai .fs-room{position:relative;aspect-ratio:1;border-radius:8px;overflow:hidden}.fs-ai .fs-room svg{display:block;width:100%;height:100%}
.fs-ai .fs-scan{position:absolute;inset:14%}.fs-ai .fs-scan i{position:absolute;width:14px;height:14px;border:0 solid #fff}
.fs-ai .fs-scan i:nth-child(1){left:0;top:0;border-width:2px 0 0 2px}.fs-ai .fs-scan i:nth-child(2){right:0;top:0;border-width:2px 2px 0 0}.fs-ai .fs-scan i:nth-child(3){right:0;bottom:0;border-width:0 2px 2px 0}.fs-ai .fs-scan i:nth-child(4){left:0;bottom:0;border-width:0 0 2px 2px}
.fs-ai .fs-paper{background:#fff;color:#101010;border-radius:8px;padding:24px 20px;display:grid;gap:12px;font-size:14px;line-height:1.4;font-variant-numeric:tabular-nums}
.fs-ai .fs-paper h5{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:8px}.fs-ai .fs-paper h5 small{font-family:var(--b);letter-spacing:0;color:#595959}
.fs-ai .fs-paper p{display:flex;justify-content:space-between;gap:10px}.fs-ai .fs-paper p span:last-child{white-space:nowrap}
.fs-ai .fs-paper .fs-sum{border-top:1px solid #101010;padding-top:12px!important;font-weight:600}.fs-ai .fs-paper .fs-date{color:#595959}
.fs-ai .fs-call{display:flex;align-items:center;justify-content:space-between;gap:20px;margin-bottom:6px;color:#B9B9B5;font-size:14px}
.fs-ai .fs-call div{display:flex;align-items:center;gap:3px;height:40px}.fs-ai .fs-call i{width:3px;border-radius:2px;background:#fff}
.fs-ai .fs-chart{width:100%;max-width:520px}.fs-ai .fs-chart svg{display:block;width:100%;height:auto;overflow:visible}
.fs-ai .fs-months{display:grid;grid-template-columns:repeat(8,1fr);margin-top:8px;font-size:13px;color:#B9B9B5;text-align:center}
.fs-ai .fs-build{display:grid;grid-template-columns:minmax(0,1fr) 196px;gap:28px;align-items:center}
.fs-ai .fs-code{display:grid;gap:11px;align-content:center}.fs-ai .fs-code i{height:7px;border-radius:4px;background:#5c5c59}.fs-ai .fs-code i:nth-child(3n+1){background:#DADAD6}
.fs-ai .fs-mobile{box-sizing:border-box;background:#fff;color:#101010;border-radius:26px;padding:24px 16px 18px;display:grid;gap:11px;font-size:14px}
.fs-ai .fs-mobile p{display:flex;gap:8px;align-items:center}.fs-ai .fs-mobile .fs-dish{justify-content:space-between;gap:6px;white-space:nowrap;letter-spacing:-.02em}.fs-ai .fs-plate{display:block;width:100%;height:auto;border-radius:10px}
.fs-ai .fs-mobile strong{margin-top:4px;background:#101010;color:#fff;border-radius:10px;padding:12px 8px;text-align:center;font-weight:500}
.fs-ai .fs-help{list-style:none;display:grid;grid-template-columns:repeat(3,1fr);gap:40px;margin:128px 0 0!important}
.fs-ai .fs-help li{border-top:1px solid #101010;padding-top:24px;display:grid;gap:14px;align-content:start}
.fs-ai .fs-help h3{font-size:clamp(32px,3.2vw,42px);line-height:1;letter-spacing:-.025em}
.fs-ai .fs-end{display:flex;align-items:center;justify-content:space-between;gap:32px;margin-top:88px}
.fs-ai .fs-end p{font-family:var(--d);font-weight:300;font-size:clamp(30px,3.2vw,42px);line-height:1.05;letter-spacing:-.025em;max-width:640px;text-wrap:balance}
.fs-ai .fs-cta{flex:none;display:inline-flex;align-items:center;justify-content:center;min-height:52px;box-sizing:border-box;padding:0 26px;border-radius:10px;background:#101010;color:#fff;font-family:var(--b);font-weight:500;font-size:16px;letter-spacing:-.01em;text-decoration:none;transition:background .2s}
.fs-ai .fs-cta:hover{background:#2c2c2c}
@media(prefers-reduced-motion:no-preference){
.fs-ai .fs-live .fs-panel[data-on=true] .fs-a{animation:fs-ai-in .6s cubic-bezier(.22,1,.36,1) var(--t) both}
.fs-ai .fs-live .fs-panel[data-on=true] .fs-pop{animation:fs-ai-pop .5s cubic-bezier(.22,1,.36,1) var(--t) both}
.fs-ai .fs-live .fs-panel[data-on=true] .fs-type{animation:fs-ai-type .5s ease-out var(--t) both;transform-origin:left}
.fs-ai .fs-live .fs-panel[data-on=true] .fs-line{stroke-dasharray:1;animation:fs-ai-line 1.5s cubic-bezier(.5,0,.2,1) .5s both}
.fs-ai .fs-live .fs-panel[data-on=true] ol li{animation:fs-ai-step .5s ease-out var(--t) both}
.fs-ai .fs-live .fs-panel[data-on=true] ol path{stroke-dasharray:22;animation:fs-ai-tick .5s ease-out calc(var(--t) + .5s) both}
.fs-ai .fs-live .fs-panel[data-on=true] .fs-call i{animation:fs-ai-wave .7s ease-in-out 8 alternate}
.fs-ai .fs-live .fs-panel[data-on=true]>.fs-c{animation:fs-ai-c .8s cubic-bezier(.22,1,.36,1) both}}
@keyframes fs-ai-in{from{opacity:0;transform:translateY(12px)}}
@keyframes fs-ai-pop{from{opacity:0;transform:scale(.6)}}
@keyframes fs-ai-type{from{transform:scaleX(0)}}
@keyframes fs-ai-line{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
@keyframes fs-ai-step{from{opacity:.38}}
@keyframes fs-ai-tick{from{stroke-dashoffset:22}to{stroke-dashoffset:0}}
@keyframes fs-ai-wave{from{transform:scaleY(.35)}}
@keyframes fs-ai-c{from{opacity:0;transform:translate(var(--cx),var(--cy))}}
.fs-ai .fs-c:nth-child(1){--cx:-18px;--cy:-18px}.fs-ai .fs-c:nth-child(2){--cx:18px;--cy:-18px}.fs-ai .fs-c:nth-child(3){--cx:18px;--cy:18px}.fs-ai .fs-c:nth-child(4){--cx:-18px;--cy:18px}
@media(max-width:1020px){.fs-ai .fs-sheet{grid-template-columns:minmax(0,1fr);grid-template-rows:auto auto auto 1fr}.fs-ai .fs-art{grid-column:1;grid-row:auto;min-height:0;margin-top:32px}.fs-ai .fs-check{align-self:end}}
@media(max-width:374px){.fs-ai .fs-two{font-size:45px}}
@media(max-width:809px){
.fs-ai .fs-ai-body{padding:48px 20px 104px}
.fs-ai .fs-head{grid-template-columns:minmax(0,1fr);gap:18px}
.fs-ai .fs-tabs{display:flex;gap:8px;margin:32px -20px 0;padding:4px 20px;border:0;overflow-x:auto;scrollbar-width:none;scroll-padding:20px}
.fs-ai .fs-tabs::-webkit-scrollbar{display:none}
.fs-ai .fs-tabs button{flex:none;padding:0 18px;min-height:48px;display:flex;align-items:center;border-radius:24px;background:#fff;font-size:21px;transition:background .3s,color .3s}
.fs-ai .fs-tabs button:after{display:none}
.fs-ai .fs-tabs button[aria-selected=true]{background:#101010;color:#fff}
.fs-ai .fs-panels{margin:20px -8px 0}.fs-ai .fs-panel{padding:14px}.fs-ai .fs-panel>.fs-c{width:24px;height:24px}
.fs-ai .fs-panel:not([data-on=true]){display:none}
.fs-ai .fs-sheet{padding:28px 20px 24px}.fs-ai h4{font-size:36px}.fs-ai ol{margin-top:32px;gap:12px}
.fs-ai .fs-check{flex-direction:column;margin-top:28px!important}
.fs-ai .fs-video{height:120px}.fs-ai .fs-cal{gap:5px}.fs-ai .fs-cal span{height:34px}
.fs-ai .fs-art .fs-s-offer{grid-template-columns:minmax(0,1fr)}.fs-ai .fs-room{aspect-ratio:4/3}
.fs-ai .fs-bub{max-width:92%}.fs-ai .fs-call div{gap:2px}.fs-ai .fs-call i:nth-child(n+17){display:none}
.fs-ai .fs-build{grid-template-columns:minmax(0,1fr) 176px;gap:16px}
.fs-ai .fs-help{grid-template-columns:minmax(0,1fr);gap:36px;margin-top:80px!important}
.fs-ai .fs-end{flex-direction:column;align-items:stretch;margin-top:64px;gap:24px}}
`

type Scene = "content" | "offer" | "phone" | "data" | "app"
interface Task { scene: Scene; title: string; headline: string; steps: string; check: string }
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
        scene: "content",
        title: "Content produzieren",
        headline: "Ein Video rein.\nEin Monat Content raus.",
        steps: "Sieht sich das ganze Video an\nFindet die stärksten Stellen\nSchneidet Reels mit Untertiteln\nSchreibt die Texte in deinem Ton\nFüllt den Redaktionsplan",
        check: "Du gibst jeden Beitrag frei, bevor er online geht.",
    },
    {
        scene: "offer",
        title: "Angebote erstellen",
        headline: "Abends angefragt. Morgens liegt das Angebot bereit.",
        steps: "Liest die Anfrage und die Fotos\nSchätzt Maße und notiert Rückfragen\nRechnet mit deiner Preisliste\nSucht einen freien Termin\nLegt Angebot und Antwort bereit",
        check: "Du prüfst Maße und Preise und schickst das Angebot ab.",
    },
    {
        scene: "phone",
        title: "Telefon annehmen",
        headline: "Dein Telefon geht ran, auch wenn du nicht kannst.",
        steps: "Nimmt den Anruf an\nStellt sich als KI vor\nVersteht, worum es geht\nPrüft deinen Kalender\nTrägt den Termin ein",
        check: "Du legst fest, was sie darf. Alles andere landet bei dir.",
    },
    {
        scene: "data",
        title: "Zahlen verstehen",
        headline: "Frag deine Zahlen, was los ist.",
        steps: "Verbindet Website, Kalender und Buchhaltung\nFindet die auffällige Stelle\nVergleicht mögliche Gründe\nSchlägt den nächsten Schritt vor",
        check: "Du entscheidest, was davon umgesetzt wird.",
    },
    {
        scene: "app",
        title: "Eigene Apps bauen",
        headline: "Du beschreibst die App.\nDie KI baut sie.",
        steps: "Versteht, was du vorhast\nEntwirft die Oberfläche\nSchreibt den Code\nTestet und bessert nach",
        check: "Du testest mit. Wir prüfen Sicherheit und Datenschutz, bevor die App startet.",
    },
]
const HELP: Help[] = [
    { title: "Wir behalten den Überblick", text: "Wir verfolgen, was sich bei KI verändert, und sagen dir, was davon zu deinem Unternehmen passt." },
    { title: "Wir richten es ein", text: "Wir schauen uns deine Abläufe an, wählen mit dir passende Werkzeuge aus und testen sie, bevor du damit arbeitest." },
    { title: "Wir nehmen dein Team mit", text: "Wir zeigen allen, wie es geht, und klären, was ein Mensch freigibt. Vertrauliche Daten kommen nur in Systeme, die dafür zugelassen sind." },
]

const lines = (s: string) => (s || "").split("\n").filter(Boolean)
const Corners = () => <><i className="fs-c" /><i className="fs-c" /><i className="fs-c" /><i className="fs-c" /></>
const Tick = () => <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="M4 10.5l4 4 8-9" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg>
/** Element erscheint nach t Sekunden, passend zu den Schritten links. */
const at = (t: number, more?: React.CSSProperties) => ({ ["--t" as any]: `${t}s`, ...more }) as React.CSSProperties

// 28 Tage: r = Reel, k = Karussell, s = Story
const PLAN = "r-s-k--s-r--r-k-s-r-k--s-r-s"
const WAVE = Array.from({ length: 64 }, (_, i) => 18 + Math.abs(Math.sin(i * 0.9) * 46 + Math.sin(i * 0.37) * 34))
const CUTS = [5, 14, 23, 34, 45, 55]

function Content() {
    return (
        <div className="fs-s-content">
            <div className="fs-video">
                <span className="fs-sun" />
                <span className="fs-time">18:24</span>
                <svg viewBox="0 0 64 100" preserveAspectRatio="none">
                    {WAVE.map((h, i) => <rect key={i} x={i + 0.2} width=".6" y={50 - h / 2} height={h} fill="rgba(255,255,255,.3)" />)}
                    {CUTS.map((c, n) => <g key={c} className="fs-a" style={at(1.7 + n * 0.14)}>{[0, 1, 2, 3].map((d) => <rect key={d} x={c + d + 0.2} width=".6" y={50 - WAVE[c + d] / 2} height={WAVE[c + d]} fill="#fff" />)}</g>)}
                </svg>
            </div>
            <div className="fs-cal">
                {PLAN.split("").map((c, i) => <span key={i}>{c !== "-" && <i className={`fs-pop fs-${c}`} style={at(2.8 + i * 0.075)} />}</span>)}
            </div>
            <p className="fs-key fs-a" style={at(5)}><span><i className="fs-r" />6 Reels</span><span><i className="fs-k" />3 Karussells</span><span><i className="fs-s" />5 Storys</span></p>
        </div>
    )
}

function Room({ t, flip }: { t: number; flip?: boolean }) {
    return (
        <div className="fs-room">
            <svg viewBox="0 0 120 90" preserveAspectRatio="xMidYMid slice" style={flip ? { transform: "scaleX(-1)" } : undefined}>
                <rect width="120" height="90" fill="#6d6d69" /><path d="M0 0L34 18V62L0 90Z" fill="#8c8c87" /><path d="M0 90L34 62H120V90Z" fill="#4a4a47" /><rect x="34" width="86" height="62" fill="#b3b3ae" />
                <path d="M34 32H120M34 47H120M55 18V62M76 18V62M97 18V62" stroke="#9a9a95" strokeWidth=".8" />
                <rect x="62" y="50" width="58" height="24" rx="6" fill="#efefec" /><rect x="44" y="22" width="15" height="19" rx="2" fill="#dcdcd8" />
            </svg>
            <b className="fs-scan fs-a" style={at(t)}><i /><i /><i /><i /></b>
        </div>
    )
}

function Offer() {
    const rows = [["Rückbau", "1.240 €"], ["Fliesen", "3.180 €"], ["Dusche, bodengleich", "2.460 €"]]
    return (
        <div className="fs-s-offer">
            <div className="fs-mail">
                <p className="fs-bub fs-a" style={at(0.4)}><small>21:43</small>Hallo, wir möchten unser Bad sanieren. Zwei Fotos sind dabei.</p>
                <div className="fs-rooms fs-a" style={at(0.8)}><Room t={1.7} /><Room t={1.9} flip /></div>
                <p className="fs-tag fs-a" style={at(2.1)}>ca. 8 m² erkannt</p>
            </div>
            <div className="fs-paper fs-a" style={at(2.6)}>
                <h5>Angebot <small>Entwurf</small></h5>
                {rows.map(([n, p], i) => <p key={n} className="fs-a" style={at(2.9 + i * 0.28)}><span>{n}</span><span>{p}</span></p>)}
                <p className="fs-sum fs-a" style={at(3.8)}><span>Summe netto</span><span>6.880 €</span></p>
                <p className="fs-date fs-a" style={at(4.2)}>Start möglich: Di, 9. März</p>
                <p className="fs-date fs-a" style={at(5)}>Rückfrage: Soll die Wanne raus?</p>
            </div>
        </div>
    )
}

function Phone() {
    return (
        <div className="fs-s-phone">
            <div className="fs-call"><span>Eingehender Anruf, 12:08 Uhr</span><div>{Array.from({ length: 26 }, (_, i) => <i key={i} style={{ height: `${26 + Math.abs(Math.sin(i * 1.3)) * 70}%`, animationDelay: `${-((i * 7) % 11) / 8}s` }} />)}</div></div>
            <p className="fs-bub fs-me fs-a" style={at(1.3)}>Hallo, hier ist der KI-Assistent vom Salon. Wie kann ich helfen?</p>
            <p className="fs-bub fs-a" style={at(2.4)}>Ich schaffe es am Donnerstag nicht. Geht auch Freitag?</p>
            <p className="fs-bub fs-me fs-a" style={at(3.7)}>Freitag ist um 10 oder um 14 Uhr frei.</p>
            <p className="fs-bub fs-a" style={at(4.5)}>14 Uhr passt super.</p>
            <p className="fs-tag fs-a" style={at(5.2)}><Tick />Freitag, 14 Uhr eingetragen</p>
        </div>
    )
}

function Data() {
    const v = [46, 52, 50, 61, 66, 72, 78, 41]
    const m = ["Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt"]
    const xy = v.map((n, i) => [25 + i * 50, 172 - n * 1.9])
    return (
        <div className="fs-s-data">
            <p className="fs-bub fs-a" style={at(0.3)}>Warum hatten wir im Oktober weniger Anfragen?</p>
            <div className="fs-chart">
                <small>Anfragen pro Monat</small>
                <svg viewBox="0 0 400 180">
                    <path d="M0 172H400M0 117H400M0 62H400" stroke="rgba(255,255,255,.12)" />
                    <path className="fs-line" pathLength={1} d={`M${xy.map((p) => p.join(" ")).join("L")}`} fill="none" stroke="#fff" strokeWidth="2.5" strokeLinejoin="round" />
                    <g className="fs-a" style={at(2)}><circle cx={xy[7][0]} cy={xy[7][1]} r="5" fill="#fff" /><path d={`M${xy[7][0] - 18} ${xy[7][1] - 8}v-10h10M${xy[7][0] + 8} ${xy[7][1] - 18}h10v10M${xy[7][0] + 18} ${xy[7][1] + 8}v10h-10M${xy[7][0] - 8} ${xy[7][1] + 18}h-10v-10`} fill="none" stroke="#fff" strokeWidth="1.6" /></g>
                </svg>
                <div className="fs-months">{m.map((x) => <span key={x}>{x}</span>)}</div>
            </div>
            <p className="fs-bub fs-me fs-a" style={at(3)}><b>Wahrscheinlicher Grund:</b> Ab dem 4. Oktober kam vom Handy fast keine Anfrage mehr. Am selben Tag wurde das Formular geändert.</p>
            <p className="fs-tag fs-a" style={at(4.1)}>Vorschlag: Formular am Handy testen</p>
        </div>
    )
}

function Plate() {
    return (
        <svg className="fs-plate" viewBox="0 0 164 110" aria-hidden="true">
            <rect width="164" height="110" fill="#cfcfca" /><ellipse cx="86" cy="62" rx="46" ry="45" fill="#a9a9a4" /><circle cx="82" cy="55" r="45" fill="#fff" /><circle cx="82" cy="55" r="33" fill="#e6e6e2" /><circle cx="82" cy="55" r="29" fill="#77777a" />
            <path d="M64 58c6-16 24-18 30-6 4 9-8 15-14 9-5-6 3-12 8-8" fill="none" stroke="#f4f4f1" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M94 67q8-1 9-9q-9 0-9 9zM68 41q2-7 9-7q-1 8-9 7z" fill="#2b2b2b" />
            <path d="M146 24v62M142 24v14q0 5 4 5t4-5V24M18 24q-6 8-5 24h5v38" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
    )
}

function App() {
    const code = [58, 82, 44, 70, 90, 36, 64, 78, 52, 86, 40, 68]
    return (
        <div className="fs-s-app">
            <p className="fs-bub fs-a" style={at(0.3)}>Unsere Gäste sollen ihr Mittagessen vorbestellen. Die Küche sieht jede Bestellung sofort.</p>
            <div className="fs-build">
                <div className="fs-code" aria-hidden="true">{code.map((w, i) => <i key={i} className="fs-type" style={at(1.5 + i * 0.22, { width: `${w * 0.8}%`, marginLeft: `${[0, 8, 16, 16, 8, 0][i % 6]}%` })} />)}</div>
                <div className="fs-mobile">
                    <h5 className="fs-a" style={at(1.7)}>Mittagstisch</h5>
                    <div className="fs-shot fs-a" style={at(2.1)}><Plate /></div>
                    <p className="fs-dish fs-a" style={at(2.7)}><span>Kürbissuppe</span><span>7,50 €</span></p>
                    <p className="fs-dish fs-a" style={at(3)}><span>Pasta mit Pesto</span><span>9,80 €</span></p>
                    <strong className="fs-a" style={at(3.5)}>Für 12:30 Uhr bestellen</strong>
                </div>
            </div>
            <p className="fs-tag fs-a" style={at(4.6)}><Tick />Getestet</p>
        </div>
    )
}

const SCENES: Record<Scene, () => JSX.Element> = { content: Content, offer: Offer, phone: Phone, data: Data, app: App }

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
    const pick = (i: number) => {
        setActive(i)
        // Am Handy die gewählte Aufgabe in der Leiste sichtbar halten
        const tab = tabs.current[i]
        const bar = tab?.parentElement
        if (tab && bar) bar.scrollTo({ left: tab.offsetLeft - (bar.clientWidth - tab.offsetWidth) / 2, behavior: "smooth" })
    }
    const onKey = (e: React.KeyboardEvent) => {
        const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0
        if (!step) return
        e.preventDefault()
        const next = (active + step + tasks.length) % tasks.length
        pick(next)
        tabs.current[next]?.focus({ preventScroll: true })
    }
    return (
        <>
            <div className="fs-tabs" role="tablist" aria-label="Beispiele für Aufgaben" onKeyDown={onKey}>
                {tasks.map((t, i) => (
                    <button key={i} ref={(el) => { tabs.current[i] = el }} type="button" role="tab" id={`${id}t${i}`} aria-controls={`${id}p${i}`} aria-selected={i === active} tabIndex={i === active ? 0 : -1} onClick={() => pick(i)}>{t.title}</button>
                ))}
            </div>
            <div ref={box} className={`fs-panels${live ? " fs-live" : ""}`}>
                {tasks.map((t, i) => (
                    <div key={i} className="fs-panel" data-on={i === active} role="tabpanel" id={`${id}p${i}`} aria-labelledby={`${id}t${i}`}>
                        <Corners />
                        <div className="fs-sheet">
                            <h4>{t.headline}</h4>
                            <div className="fs-art">{React.createElement(SCENES[t.scene] ?? Content)}</div>
                            <ol>{lines(t.steps).map((l, k) => <li key={k} style={at(0.5 + k * 1.1)}><Tick />{l}</li>)}</ol>
                            <p className="fs-check"><span><b>Du behältst die Kontrolle.</b> {t.check}</span><small>Ausgedachtes Beispiel</small></p>
                        </div>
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
    lineTwo: "Wir machen daraus deinen Vorsprung.",
    calm: "Du kümmerst dich um dein Geschäft. Wir behalten KI im Blick und richten ein, was dich wirklich weiterbringt.",
    heading: "KI übernimmt heute ganze Abläufe.",
    intro: "Sie wertet Videos aus, führt Telefonate, rechnet Angebote und baut eigene Apps. Fünf Beispiele, was heute schon möglich ist:",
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
        maxCount: 5,
        control: { type: ControlType.Object, controls: {
            scene: { type: ControlType.Enum, title: "Szene", options: ["content", "offer", "phone", "data", "app"], optionTitles: ["Content", "Angebot", "Telefon", "Zahlen", "App"], defaultValue: "content" },
            title: text("Titel"), headline: text("Überschrift", true), steps: text("Schritte", true), check: text("Kontrolle", true),
        } },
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
