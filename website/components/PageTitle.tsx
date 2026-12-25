import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

/** Seitentitel für Unterseiten: Der Rahmen schließt sich beim Laden um die Überschrift. */

const CSS = `
.fs-title{position:relative;width:100%;background:#101010;overflow:hidden;container-type:inline-size}
.fs-title .fs-in{display:flex;justify-content:center;padding:clamp(132px,16cqw,212px) 20px clamp(64px,9cqw,120px)}
.fs-title .fs-box{position:relative;box-sizing:border-box;max-width:100%;padding:clamp(36px,5cqw,64px) clamp(28px,6cqw,88px);text-align:center}
.fs-title h1{margin:0;font-family:"Alumni Sans","Alumni Sans Placeholder",sans-serif;font-weight:300;font-size:clamp(42px,11cqw,132px);line-height:.92;letter-spacing:-.035em;color:#fff}
.fs-title p{margin:clamp(14px,2cqw,24px) 0 0;font-family:Inter,"Inter Placeholder",sans-serif;font-size:clamp(15px,1.5cqw,18px);line-height:1.55;letter-spacing:-.012em;color:#B9B9B5}
.fs-title i{position:absolute;width:clamp(22px,3.4cqw,44px);height:clamp(22px,3.4cqw,44px);border:0 solid #fff}
.fs-title i:nth-of-type(1){left:0;top:0;border-width:2px 0 0 2px;--x:-1;--y:-1}
.fs-title i:nth-of-type(2){right:0;top:0;border-width:2px 2px 0 0;--x:1;--y:-1}
.fs-title i:nth-of-type(3){right:0;bottom:0;border-width:0 2px 2px 0;--x:1;--y:1}
.fs-title i:nth-of-type(4){left:0;bottom:0;border-width:0 0 2px 2px;--x:-1;--y:1}
@media(prefers-reduced-motion:no-preference){
.fs-title .fs-play i{animation:fs-close 1.1s cubic-bezier(.22,1,.36,1) .1s both}
.fs-title .fs-play h1,.fs-title .fs-play p{animation:fs-show .8s cubic-bezier(.22,1,.36,1) .3s both}}
@keyframes fs-close{from{opacity:0;transform:translate(calc(var(--x)*9cqw),calc(var(--y)*52px))}}
@keyframes fs-show{from{opacity:0;transform:translateY(16px)}}
`

interface Props { title: string; subline: string; style?: React.CSSProperties }

/**
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight auto
 */
export default function PageTitle({ title, subline, style }: Props) {
    const still = RenderTarget.current() === RenderTarget.canvas
    return (
        <div className="fs-title" style={style}>
            <style dangerouslySetInnerHTML={{ __html: CSS }} />
            <div className="fs-in">
                <div className={still ? "fs-box" : "fs-box fs-play"}>
                    <i aria-hidden="true" /><i aria-hidden="true" /><i aria-hidden="true" /><i aria-hidden="true" />
                    <h1>{title}</h1>
                    {subline && <p>{subline}</p>}
                </div>
            </div>
        </div>
    )
}

PageTitle.defaultProps = { title: "Impressum", subline: "" }

addPropertyControls(PageTitle, {
    title: { type: ControlType.String, title: "Titel", defaultValue: "Impressum" },
    subline: { type: ControlType.String, title: "Unterzeile", defaultValue: "" },
})
