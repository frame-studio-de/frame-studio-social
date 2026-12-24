import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"
import { motion, useScroll, useSpring, useTransform } from "framer-motion"

/** Abschluss: Die vier Ecken fahren zusammen und rahmen den Claim. */

const CSS = `
.fs-fin p{margin:0;font-family:"Alumni Sans","Alumni Sans Placeholder",sans-serif;font-weight:300;font-size:clamp(64px,12.4vw,210px);line-height:.88;letter-spacing:-.04em;color:#fff;text-align:center;text-wrap:balance}
.fs-fin i{position:absolute;width:clamp(28px,4vw,56px);height:clamp(28px,4vw,56px);border:0 solid #fff}
`

interface Props { claim: string; style?: React.CSSProperties }

/**
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight auto
 */
export default function ClaimFinale({ claim, style }: Props) {
    const ref = React.useRef<HTMLDivElement>(null)
    const still = RenderTarget.current() === RenderTarget.canvas
    const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] })
    const p = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 })
    const inset = useTransform(p, [0.25, 1], [-34, 0])
    const box = useTransform(inset, (v) => `${v}% ${v / 2.6}%`)
    const opacity = useTransform(p, [0.35, 0.9], [0, 1])
    const scale = useTransform(p, [0.25, 1], [0.86, 1])
    return (
        <div
            ref={ref}
            className="fs-fin"
            style={{ ...style, position: "relative", width: "100%", background: "#101010", overflow: "hidden", padding: "clamp(110px,17vw,230px) 0", boxSizing: "border-box" }}
        >
            <style dangerouslySetInnerHTML={{ __html: CSS }} />
            <div style={{ position: "relative", width: "min(88%, 1296px)", margin: "0 auto", padding: "clamp(48px,6.5vw,96px) 0" }}>
                <motion.div aria-hidden="true" style={{ position: "absolute", inset: still ? 0 : box }}>
                    <i style={{ left: 0, top: 0, borderLeftWidth: 2, borderTopWidth: 2 }} />
                    <i style={{ right: 0, top: 0, borderRightWidth: 2, borderTopWidth: 2 }} />
                    <i style={{ left: 0, bottom: 0, borderLeftWidth: 2, borderBottomWidth: 2 }} />
                    <i style={{ right: 0, bottom: 0, borderRightWidth: 2, borderBottomWidth: 2 }} />
                </motion.div>
                <motion.p lang="en" style={still ? undefined : { opacity, scale }}>{claim}</motion.p>
            </div>
        </div>
    )
}

ClaimFinale.defaultProps = { claim: "We frame your brand." }

addPropertyControls(ClaimFinale, { claim: { type: ControlType.String, title: "Claim" } })
