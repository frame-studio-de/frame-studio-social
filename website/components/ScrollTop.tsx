import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"
import { motion, useReducedMotion, useScroll } from "framer-motion"

/**
 * Nach oben: runder Glasknopf, der nach dem ersten Bildschirm erscheint.
 * Der Ring zeigt, wie weit die Seite gelesen ist.
 */

const CSS = `
.fs-top{all:unset;box-sizing:border-box;position:relative;display:grid;place-items:center;width:52px;height:52px;border-radius:50%;cursor:pointer;color:#fff;background:rgba(22,22,22,.72);-webkit-backdrop-filter:blur(14px) saturate(1.5);backdrop-filter:blur(14px) saturate(1.5);box-shadow:inset 0 0 0 1px rgba(255,255,255,.2),inset 0 1px 1px rgba(255,255,255,.3),0 8px 24px rgba(0,0,0,.18);opacity:0;visibility:hidden;transform:translateY(12px);transition:opacity .3s,transform .45s cubic-bezier(.22,1,.36,1),visibility 0s .3s,background .25s;-webkit-tap-highlight-color:transparent}
.fs-top[data-on=true]{opacity:1;visibility:visible;transform:none;transition:opacity .3s,transform .45s cubic-bezier(.22,1,.36,1),background .25s}
.fs-top:hover{background:rgba(22,22,22,.9)}
.fs-top:active{transform:scale(.94)}
.fs-top:focus-visible{outline:2px solid #fff;outline-offset:2px;box-shadow:0 0 0 6px #101010}
.fs-top svg{position:absolute;inset:0;width:100%;height:100%}
.fs-top .fs-arrow{transition:transform .35s cubic-bezier(.22,1,.36,1)}
.fs-top:hover .fs-arrow{transform:translateY(-2px)}
@media(prefers-reduced-motion:reduce){.fs-top,.fs-top *{transition-duration:.01s!important}}
`

interface Props {
    label: string
    /** Erscheint nach so vielen Bildschirmhöhen */
    after: number
    style?: React.CSSProperties
}

/**
 * @framerSupportedLayoutWidth auto
 * @framerSupportedLayoutHeight auto
 */
export default function ScrollTop({ label, after, style }: Props) {
    const onCanvas = RenderTarget.current() === RenderTarget.canvas
    const reduced = useReducedMotion()
    const [on, setOn] = React.useState(false)
    const { scrollYProgress } = useScroll()

    React.useEffect(() => {
        const check = () => setOn(window.scrollY > window.innerHeight * after)
        check()
        window.addEventListener("scroll", check, { passive: true })
        window.addEventListener("resize", check)
        return () => {
            window.removeEventListener("scroll", check)
            window.removeEventListener("resize", check)
        }
    }, [after])

    return (
        <div style={{ ...style, width: 52, height: 52, pointerEvents: on || onCanvas ? "auto" : "none" }}>
            <style dangerouslySetInnerHTML={{ __html: CSS }} />
            <button
                type="button"
                className="fs-top"
                data-on={on || onCanvas}
                aria-label={label}
                onClick={() => window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" })}
            >
                <svg viewBox="0 0 52 52" fill="none" stroke="currentColor" aria-hidden="true">
                    <motion.circle cx="26" cy="26" r="24.5" strokeWidth="1.5" strokeLinecap="round" transform="rotate(-90 26 26)" style={{ pathLength: onCanvas ? 0.6 : scrollYProgress }} />
                    <path className="fs-arrow" d="M26 34V18.5M19.5 25l6.5-6.5 6.5 6.5" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
            </button>
        </div>
    )
}

ScrollTop.defaultProps = { label: "Nach oben", after: 0.9 }

addPropertyControls(ScrollTop, {
    label: { type: ControlType.String, title: "Beschriftung", defaultValue: "Nach oben" },
    after: { type: ControlType.Number, title: "Erscheint nach", min: 0.2, max: 3, step: 0.1, displayStepper: true, defaultValue: 0.9 },
})
