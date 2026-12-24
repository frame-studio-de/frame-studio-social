import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion"

/** Text, der beim Scrollen Wort für Wort aufleuchtet. */

function Word({ children, range, progress }: { children: string; range: [number, number]; progress: MotionValue<number> }) {
    const opacity = useTransform(progress, range, [0.13, 1])
    return <motion.span style={{ opacity }}>{children}</motion.span>
}

interface Props {
    text: string
    color: string
    style?: React.CSSProperties
}

/**
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight auto
 */
export default function ScrollText({ text, color, style }: Props) {
    const ref = React.useRef<HTMLParagraphElement>(null)
    const still = RenderTarget.current() === RenderTarget.canvas
    const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.82", "end 0.42"] })
    const words = text.split(/\s+/).filter(Boolean)
    return (
        <p
            ref={ref}
            style={{
                ...style,
                position: "relative",
                margin: 0,
                width: "100%",
                color,
                fontFamily: '"Alumni Sans", "Alumni Sans Placeholder", sans-serif',
                fontWeight: 300,
                fontSize: "clamp(44px, 7vw, 104px)",
                lineHeight: 0.98,
                letterSpacing: "-0.03em",
                ...({ textWrap: "balance" } as React.CSSProperties),
            }}
        >
            {words.map((w, i) => (
                <React.Fragment key={i}>
                    {still ? w : (
                        <Word progress={scrollYProgress} range={[i / words.length, Math.min(1, (i + 1.6) / words.length)]}>
                            {w}
                        </Word>
                    )}
                    {i < words.length - 1 ? " " : ""}
                </React.Fragment>
            ))}
        </p>
    )
}

ScrollText.defaultProps = {
    text: "Ob mehr Bekanntheit, mehr Anfragen oder passende Bewerbungen: Wir starten bei deinem Ziel.",
    color: "#101010",
}

addPropertyControls(ScrollText, {
    text: { type: ControlType.String, title: "Text", displayTextArea: true },
    color: { type: ControlType.Color, title: "Farbe" },
})
