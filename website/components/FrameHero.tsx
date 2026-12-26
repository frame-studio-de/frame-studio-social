import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"
import {
    motion,
    useMotionValue,
    useMotionValueEvent,
    useReducedMotion,
    useScroll,
    useSpring,
    useTransform,
} from "framer-motion"

/**
 * Einstieg: Ein Rahmen aus Licht. Beim Scrollen schließen sich die vier Ecken,
 * der Rahmen füllt sich mit Licht, zeigt den Claim und die Kamera fährt hindurch.
 */

const VERT = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`

const FRAG = `
precision highp float;
uniform vec2 uRes; uniform float uTime; uniform vec2 uRot; uniform vec2 uSize;
uniform float uDist; uniform float uGap; uniform float uLight; uniform float uIntro; uniform float uThin; uniform float uShift;
const float F=1.8;
const float TH=.030; const float DP=.11; const float RD=.012;
mat2 r2(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float box2(vec2 p,vec2 b){vec2 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,q.y),0.);}
float smax(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return max(a,b)+h*h*k*.25;}
float map(vec3 p){
  float o=abs(box2(p.xy,uSize));
  vec2 w=vec2(o,abs(p.z))-vec2(TH,DP)*uThin;
  float d=length(max(w,0.))+min(max(w.x,w.y),0.)-RD;
  vec2 g=uSize*uGap;
  float c=max(g.x-abs(p.x),g.y-abs(p.y));
  return uGap>.002?smax(d,c,.02):d;
}
vec3 nrm(vec3 p){vec2 e=vec2(.0012,0.);return normalize(vec3(map(p+e.xyy)-map(p-e.xyy),map(p+e.yxy)-map(p-e.yxy),map(p+e.yyx)-map(p-e.yyx)));}
float soft(vec3 r,vec3 d,float a,float b){return smoothstep(a,b,dot(r,normalize(d)));}
float env(vec3 r){
  float t=uTime*.22;
  float e=.018;
  e+=.95*soft(r,vec3(sin(t)*1.4,.9,.55),.80,.99);
  e+=.55*soft(r,vec3(-1.,.15+.3*cos(t*.8),.5),.86,.995);
  e+=.40*soft(r,vec3(1.,-.35,.35),.84,.99);
  e+=.10*smoothstep(-.1,1.,r.y);
  return e;
}
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*uRes)/(.5*uRes.y); uv.y+=uShift;
  float px=1./(uRes.y*.5*F);
  vec3 ro=vec3(0.,0.,uDist), rd=normalize(vec3(uv,-F));
  mat2 ry=r2(uRot.x), rx=r2(uRot.y);
  vec3 o=ro,d=rd;
  o.yz=rx*o.yz; d.yz=rx*d.yz; o.xz=ry*o.xz; d.xz=ry*d.xz;
  float col=.063-.020*dot(uv,uv)*.35;
  col+=.030*exp(-2.2*dot(uv*vec2(.55,1.),uv*vec2(.55,1.)))*uIntro;
  // Lichtfläche in der Rahmenöffnung
  float tz=-o.z/d.z;
  if(tz>0.){
    vec2 q=(o+d*tz).xy; float b=box2(q,uSize);
    float aa=max(px*tz,.0005);
    float inside=1.-smoothstep(-aa,aa,b);
    col+=uLight*.30*exp(-max(b,0.)*3.6)*(1.-inside);
    col=mix(col,1.,inside*uLight);
  } else { col=mix(col,1.,uLight); }
  // Rahmen, nur im Bereich seiner Tiefe marschieren
  float zb=DP*uThin+RD+.01;
  float ta=(zb-o.z)/d.z, tb=(-zb-o.z)/d.z; float t0=max(min(ta,tb),0.), t1=max(ta,tb);
  if(t1>0.){
    float t=t0,best=1e5,bt=t0; 
    for(int i=0;i<56;i++){
      float h=map(o+d*t); float k=h/max(t*px,1e-5);
      if(k<best){best=k;bt=t;}
      if(h<.0004||t>t1)break; t+=max(h,.0006);
    }
    float a=1.-clamp(best-.15,0.,1.);
    if(a>0.){
      vec3 p=o+d*bt,n=nrm(p),r=reflect(d,n);
      vec3 rw=r; rw.xz=rw.xz*ry; rw.yz=rw.yz*rx;
      float fr=pow(1.-max(dot(-d,n),0.),4.);
      // Wandernde Lichter legen Verläufe auf das Metall
      float t=uTime*.32; vec3 la=vec3(sin(t)*uSize.x*1.15,uSize.y*.9,.95), lb=vec3(-sin(t*.8)*uSize.x,-uSize.y*1.1,.8);
      vec3 va=la-p, vb=lb-p; float da=dot(va,va), db=dot(vb,vb);
      float dif=max(dot(n,normalize(va)),0.)*2.1/(1.+1.5*da)+max(dot(n,normalize(vb)),0.)*1.1/(1.+1.7*db);
      float sp=pow(max(dot(r,normalize(va)),0.),18.)*1.3/(1.+.5*da);
      float s=.07+(env(rw)*(.55+.7*fr)+dif+sp+.12*max(n.z,0.))*mix(.0,1.,uIntro)*(1.-.55*uLight);
      vec2 inn=-sign(p.xy)*step(uSize-vec2(TH+.03),abs(p.xy));
      s+=uLight*max(dot(n.xy,normalize(inn+1e-4)),0.)*mix(.42,1.25,smoothstep(DP*uThin,-DP*uThin,p.z));
      s=s/(1.+s*mix(.55,.2,uLight));
      col=mix(col,s,a);
    }
  }
  col+=(hash(gl_FragCoord.xy+fract(uTime))-.5)/255.*1.6;
  gl_FragColor=vec4(vec3(clamp(col,0.,1.)),1.);
}`

const clamp01 = (n: number) => Math.min(1, Math.max(0, n))
const ease = (a: number, b: number, x: number) => {
    const t = clamp01((x - a) / (b - a))
    return t * t * (3 - 2 * t)
}
const BASE = 4

/** Alle Bewegungen des Rahmens hängen nur vom Scrollfortschritt ab. */
function pose(p: number) {
    const front = ease(0.12, 0.46, p)
    const dolly = clamp01((p - 0.68) / 0.3)
    return {
        yaw: -0.2 * (1 - front),
        pitch: 0.1 * (1 - front),
        gap: 0.7 * (1 - ease(0.1, 0.42, p)),
        light: ease(0.34, 0.54, p),
        dist: BASE - (BASE + 0.05) * Math.pow(dolly, 0.85) * (0.35 + 0.65 * dolly),
    }
}

const SWAY = 0.035
const THIN = 0.62

/** Äußere Kanten des gedrehten Rahmens auf dem Bildschirm (halbe Höhe = 1). */
function extents(hx: number, hy: number, yaws: number[], pitch: number) {
    const e = { x: 0, top: -9, bottom: 9 }
    const cp = Math.cos(pitch), sp = Math.sin(pitch)
    for (const yaw of yaws) {
        const cy = Math.cos(yaw), sy = Math.sin(yaw)
        for (const i of [-1, 1]) for (const j of [-1, 1]) for (const k of [-1, 1]) {
            const a = i * (hx + 0.03), b = j * (hy + 0.03), c = k * (0.11 * THIN + 0.012)
            const x = cy * a - sy * c
            const z = sy * a + cy * c
            const y = cp * b - sp * z
            const f = 1.8 / (BASE - (sp * b + cp * z))
            e.x = Math.max(e.x, Math.abs(x * f))
            e.top = Math.max(e.top, y * f)
            e.bottom = Math.min(e.bottom, y * f)
        }
    }
    return e
}

/** Hochformat: Der Rahmen füllt genau die Fläche unter dem Header. */
function fitPortrait(w: number, h: number, yaw: number, pitch: number) {
    const top = 1 - (2 * (w < 810 ? 88 : 108)) / h
    const bottom = -1 + (2 * (w < 810 ? 22 : 40)) / h
    const side = (w * 0.91) / h
    const yaws = [yaw - SWAY, yaw + SWAY]
    let hx = (side * BASE) / 1.8
    let hy = ((top - bottom) / 2) * (BASE / 1.8)
    for (let i = 0; i < 6; i++) {
        const e = extents(hx, hy, yaws, pitch)
        hx *= side / e.x
        hy *= (top - bottom) / (e.top - e.bottom)
    }
    return { hx, hy, shift: extents(hx, hy, yaws, pitch).top - top }
}

function startFrame(
    canvas: HTMLCanvasElement,
    getProgress: () => number,
    isStatic: boolean,
    onShift: (px: number) => void,
    onFail: () => void
) {
    const gl = canvas.getContext("webgl", {
        antialias: false,
        alpha: false,
        powerPreference: "high-performance",
        preserveDrawingBuffer: isStatic,
    })
    if (!gl) {
        onFail()
        return () => {}
    }
    const make = (type: number, src: string) => {
        const s = gl.createShader(type)!
        gl.shaderSource(s, src)
        gl.compileShader(s)
        return s
    }
    const prog = gl.createProgram()!
    gl.attachShader(prog, make(gl.VERTEX_SHADER, VERT))
    gl.attachShader(prog, make(gl.FRAGMENT_SHADER, FRAG))
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        onFail()
        return () => {}
    }
    gl.useProgram(prog)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, "p")
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    const u = (n: string) => gl.getUniformLocation(prog, n)
    const U = {
        res: u("uRes"), time: u("uTime"), rot: u("uRot"), size: u("uSize"),
        dist: u("uDist"), gap: u("uGap"), light: u("uLight"), intro: u("uIntro"), thin: u("uThin"), shift: u("uShift"),
    }

    let quality = 1
    let raf = 0
    let visible = true
    let slow = 0
    let last = 0
    const t0 = performance.now()
    const target = { x: 0, y: 0 }
    const mouse = { x: 0, y: 0 }

    const resize = () => {
        const w = canvas.clientWidth || 1
        const h = canvas.clientHeight || 1
        const dpr = Math.min(window.devicePixelRatio || 1, 2)
        const scale = Math.min(dpr, 2200 / Math.max(w, h)) * quality
        canvas.width = Math.max(2, Math.round(w * scale))
        canvas.height = Math.max(2, Math.round(h * scale))
        gl.viewport(0, 0, canvas.width, canvas.height)
    }

    const draw = (now: number) => {
        const p = getProgress()
        const s = pose(p)
        const time = (now - t0) / 1000
        const aspect = canvas.width / canvas.height
        const portrait = aspect < 0.9
        mouse.x += (target.x - mouse.x) * 0.05
        mouse.y += (target.y - mouse.y) * 0.05
        const calm = 1 - ease(0.12, 0.42, p)
        const sway = isStatic ? 0 : Math.sin(time * 0.35) * SWAY
        const yaw = s.yaw * (portrait ? 0.8 : 1)
        // Platz für die Navigation: am Desktop, solange der Text zu sehen ist,
        // im Hochformat bis zum Flug durch den Rahmen
        let hx = (aspect * 0.77 * BASE) / 1.8
        let hy = (0.7 * BASE) / 1.8
        let shift = 0.09 * calm
        if (portrait) {
            const fit = fitPortrait(canvas.clientWidth, canvas.clientHeight, yaw, s.pitch)
            hx = fit.hx
            hy = fit.hy
            shift = fit.shift * (1 - ease(0.66, 0.86, p))
        }
        onShift(portrait ? (shift * canvas.clientHeight) / 2 : 0)
        gl.uniform2f(U.res, canvas.width, canvas.height)
        gl.uniform1f(U.time, isStatic ? 1.2 : time + 1.2)
        gl.uniform2f(
            U.rot,
            yaw + (sway + mouse.x * 0.16) * calm,
            s.pitch + mouse.y * 0.09 * calm
        )
        gl.uniform2f(U.size, hx, hy)
        gl.uniform1f(U.dist, s.dist)
        // Am Handy kürzere Ecken, damit Text und Knöpfe frei bleiben
        gl.uniform1f(U.gap, s.gap * (portrait ? 1.17 : 1))
        gl.uniform1f(U.shift, shift)
        gl.uniform1f(U.thin, portrait ? THIN : 1)
        gl.uniform1f(U.light, s.light)
        gl.uniform1f(U.intro, isStatic ? 1 : ease(0.1, 1.6, time))
        gl.drawArrays(gl.TRIANGLES, 0, 3)
    }

    const loop = (now: number) => {
        raf = 0
        if (!visible) return
        // Auflösung schrittweise senken, falls das Gerät nicht mitkommt
        if (last) {
            const dt = now - last
            slow = dt > 26 && dt < 200 ? slow + 1 : Math.max(0, slow - 1)
            if (slow > 24 && quality > 0.45) {
                quality *= 0.8
                slow = 0
                resize()
            }
        }
        last = now
        draw(now)
        raf = requestAnimationFrame(loop)
    }

    const ro = new ResizeObserver(() => {
        resize()
        draw(performance.now())
    })
    ro.observe(canvas)
    resize()
    draw(performance.now())
    if (isStatic) return () => ro.disconnect()

    const io = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting
        last = 0
        if (visible && !raf) raf = requestAnimationFrame(loop)
    })
    io.observe(canvas)
    const move = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return
        target.x = (e.clientX / window.innerWidth) * 2 - 1
        target.y = (e.clientY / window.innerHeight) * 2 - 1
    }
    const lost = (e: Event) => {
        e.preventDefault()
        visible = false
        onFail()
    }
    window.addEventListener("pointermove", move, { passive: true })
    canvas.addEventListener("webglcontextlost", lost)
    return () => {
        cancelAnimationFrame(raf)
        ro.disconnect()
        io.disconnect()
        window.removeEventListener("pointermove", move)
        canvas.removeEventListener("webglcontextlost", lost)
    }
}

function scrollToHash(e: React.MouseEvent<HTMLAnchorElement>) {
    const hash = e.currentTarget.hash
    const el = hash && document.getElementById(decodeURIComponent(hash.slice(1)))
    if (!el) return
    e.preventDefault()
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    el.scrollIntoView({ behavior: calm ? "auto" : "smooth" })
    history.replaceState(null, "", hash)
}

const CSS = `
.fs-hero h1{margin:0;font-family:"Alumni Sans","Alumni Sans Placeholder",sans-serif;font-weight:300;font-size:clamp(46px,min(7.3vw,14vh),132px);line-height:.88;letter-spacing:-.035em;color:#fff;text-wrap:balance}
.fs-hero .fs-sub{margin:0;font-family:Inter,"Inter Placeholder",sans-serif;font-size:clamp(16px,1.4vw,20px);line-height:1.55;letter-spacing:-.012em;color:#B9B9B5;max-width:580px;text-wrap:pretty}
.fs-hero .fs-eye{margin:0;font-family:Inter,"Inter Placeholder",sans-serif;font-weight:500;font-size:14px;line-height:1.4;color:#B9B9B5}
.fs-hero .fs-claim{margin:0;font-family:"Alumni Sans","Alumni Sans Placeholder",sans-serif;font-weight:300;font-size:clamp(58px,11vw,190px);line-height:.88;letter-spacing:-.04em;color:#101010;text-align:center;text-wrap:balance}
.fs-hero .fs-btns{display:flex;gap:12px;flex-wrap:wrap;justify-content:center}
.fs-hero a{font-family:Inter,"Inter Placeholder",sans-serif;font-size:17px;line-height:1.6;letter-spacing:-.02em;text-decoration:none;padding:14px 24px;border-radius:16px;border:1px solid transparent;transition:background .22s,color .22s,border-color .22s}
.fs-hero a.fs-1{background:#fff;color:#101010}.fs-hero a.fs-1:hover{background:transparent;color:#fff;border-color:rgba(255,255,255,.5)}
.fs-hero a.fs-2{color:#fff;border-color:rgba(255,255,255,.28)}.fs-hero a.fs-2:hover{background:#fff;color:#101010}
.fs-hero a:focus-visible{outline:2px solid #fff;outline-offset:4px}
@media(max-width:809px){.fs-hero .fs-btns{flex-direction:column;width:100%;max-width:280px}.fs-hero a{text-align:center}}
@media(max-width:809px) and (max-height:760px){.fs-hero h1{font-size:40px}.fs-hero .fs-text{gap:14px!important;padding:112px 40px 44px!important}.fs-hero .fs-sub{font-size:15px;line-height:1.5}.fs-hero .fs-btns{gap:10px;max-width:248px}.fs-hero a{font-size:16px;padding:10px 20px;border-radius:14px}}
@media(max-width:809px) and (max-height:620px){.fs-hero h1{font-size:36px}.fs-hero .fs-eye{display:none}.fs-hero .fs-text{padding:104px 34px 40px!important}.fs-hero a{padding:7px 18px}}
`

interface Props {
    eyebrow: string
    headline: string
    subline: string
    primaryLabel: string
    primaryLink: string
    secondaryLabel: string
    secondaryLink: string
    claim: string
    scrollLength: number
    style?: React.CSSProperties
}

/**
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight auto
 */
export default function FrameHero(props: Props) {
    const {
        eyebrow, headline, subline, primaryLabel, primaryLink,
        secondaryLabel, secondaryLink, claim, scrollLength, style,
    } = props
    const onCanvas = RenderTarget.current() === RenderTarget.canvas
    const reduced = useReducedMotion()
    const [calm, setCalm] = React.useState(false)
    React.useEffect(() => setCalm(!!reduced), [reduced])
    const still = onCanvas || calm

    const root = React.useRef<HTMLDivElement>(null)
    const canvas = React.useRef<HTMLCanvasElement>(null)
    const progress = React.useRef(0)
    const [failed, setFailed] = React.useState(false)
    const [past, setPast] = React.useState(false)
    const [bright, setBright] = React.useState(false)

    // Der Claim sitzt in der Mitte des Rahmens
    const claimY = useMotionValue(0)

    const { scrollYProgress } = useScroll({ target: root, offset: ["start start", "end end"] })
    const p = useSpring(scrollYProgress, { stiffness: 140, damping: 32, mass: 0.35 })
    useMotionValueEvent(p, "change", (v) => {
        progress.current = v
        setPast(v > 0.2)
        // Der Header liegt erst nach dem Flug durch den Rahmen auf Weiß
        setBright(v > 0.77)
    })

    React.useEffect(() => {
        if (!canvas.current) return
        return startFrame(
            canvas.current,
            () => (still ? 0 : progress.current),
            still,
            (px) => claimY.set(px),
            () => setFailed(true)
        )
    }, [still])

    const textOpacity = useTransform(p, [0.02, 0.2], [1, 0])
    const textY = useTransform(p, [0, 0.22], [0, -90])
    const textScale = useTransform(p, [0, 0.22], [1, 0.94])
    const claimOpacity = useTransform(p, [0.41, 0.51, 0.82, 0.92], [0, 1, 1, 0])
    const claimScale = useTransform(p, (v) => {
        const enter = 0.94 + 0.06 * ease(0.44, 0.6, v)
        return (enter * BASE) / Math.max(pose(v).dist, 0.35)
    })
    // Ohne WebGL übernimmt ein ruhiger Farbverlauf den Übergang nach Weiß
    const fallbackLight = useTransform(p, [0.34, 0.54], [0, 1])

    return (
        <div
            ref={root}
            className="fs-hero"
            data-header-tone={bright && !still ? "light" : "dark"}
            style={{
                ...style,
                position: "relative",
                width: "100%",
                height: onCanvas ? 800 : calm ? "100svh" : `${scrollLength}vh`,
                background: "#101010",
            }}
        >
            <style dangerouslySetInnerHTML={{ __html: CSS }} />
            <div
                style={{
                    position: onCanvas ? "relative" : "sticky",
                    top: 0,
                    height: onCanvas ? 800 : "100svh",
                    minHeight: 560,
                    overflow: "hidden",
                    background: "#101010",
                }}
            >
                {!failed && (
                    <canvas
                        ref={canvas}
                        aria-hidden="true"
                        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }}
                    />
                )}
                {failed && !still && (
                    <motion.div style={{ position: "absolute", inset: 0, background: "#fff", opacity: fallbackLight }} />
                )}
                <motion.div
                    className="fs-text"
                    style={{
                        position: "absolute",
                        inset: 0,
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "clamp(18px, 3vh, 30px)",
                        textAlign: "center",
                        padding: "88px clamp(36px, 11vw, 260px) 24px",
                        boxSizing: "border-box",
                        opacity: still ? 1 : textOpacity,
                        y: still ? 0 : textY,
                        scale: still ? 1 : textScale,
                        pointerEvents: past && !still ? "none" : "auto",
                        visibility: past && !still ? "hidden" : "visible",
                    }}
                >
                    {eyebrow && <p className="fs-eye">{eyebrow}</p>}
                    <h1>{headline}</h1>
                    <p className="fs-sub">{subline}</p>
                    <div className="fs-btns">
                        {primaryLabel && (
                            <a className="fs-1" href={primaryLink || "#kontakt"} onClick={scrollToHash}>
                                {primaryLabel}
                            </a>
                        )}
                        {secondaryLabel && (
                            <a className="fs-2" href={secondaryLink || "#leistungen"} onClick={scrollToHash}>
                                {secondaryLabel}
                            </a>
                        )}
                    </div>
                </motion.div>
                {!still && (
                    <motion.div
                        style={{
                            position: "absolute",
                            inset: 0,
                            display: "grid",
                            placeItems: "center",
                            padding: "0 12vw",
                            opacity: claimOpacity,
                            y: claimY,
                            scale: claimScale,
                            pointerEvents: "none",
                        }}
                    >
                        <p className="fs-claim" lang="en">{claim}</p>
                    </motion.div>
                )}
            </div>
        </div>
    )
}

FrameHero.defaultProps = {
    eyebrow: "Frame Studio · Lörrach und Umgebung",
    headline: "Social Media für Unternehmen, die professionell sichtbar werden wollen.",
    subline:
        "Wir planen und produzieren Inhalte und betreuen deinen Auftritt. Dazu gestalten wir Websites und richten passende KI‑Workflows ein.",
    primaryLabel: "Kostenloses Erstgespräch",
    primaryLink: "#kontakt",
    secondaryLabel: "Leistungen ansehen",
    secondaryLink: "#leistungen",
    claim: "We frame your brand.",
    scrollLength: 380,
}

addPropertyControls(FrameHero, {
    eyebrow: { type: ControlType.String, title: "Zeile oben" },
    headline: { type: ControlType.String, title: "Headline", displayTextArea: true },
    subline: { type: ControlType.String, title: "Text", displayTextArea: true },
    primaryLabel: { type: ControlType.String, title: "Button 1" },
    primaryLink: { type: ControlType.Link, title: "Link 1" },
    secondaryLabel: { type: ControlType.String, title: "Button 2" },
    secondaryLink: { type: ControlType.Link, title: "Link 2" },
    claim: { type: ControlType.String, title: "Claim" },
    scrollLength: { type: ControlType.Number, title: "Scrollweg", min: 200, max: 600, step: 10, unit: "vh", defaultValue: 380 },
})
