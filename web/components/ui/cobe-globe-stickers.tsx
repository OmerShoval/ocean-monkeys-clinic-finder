"use client"

import { useEffect, useRef, useCallback } from "react"
import createGlobe from "cobe"

interface StickerMarker {
  id: string
  location: [number, number]
  sticker: string
  /** Small caption under the sticker, e.g. a country name. */
  label?: string
}

interface GlobeStickersProps {
  markers?: StickerMarker[]
  className?: string
  speed?: number
  onMarkerClick?: (id: string) => void
  frozen?: boolean
  onDragStart?: () => void
  /** Marker the globe turns to face. */
  focusId?: string | null
  /** Marker drawn larger and lifted. */
  activeId?: string | null
  /** How long the globe takes to fade in, in ms. */
  fadeMs?: number
}

const PI = Math.PI
/** Wrap an angle difference into -PI..PI so the globe turns the short way. */
const shortest = (d: number) => ((((d + PI) % (2 * PI)) + 2 * PI) % (2 * PI)) - PI

const defaultMarkers: StickerMarker[] = [
  { id: "paris",     location: [48.86,   2.35],  sticker: "🥐" },
  { id: "tokyo",     location: [35.68, 139.65],  sticker: "🗼" },
  { id: "nyc",       location: [40.71,  -74.01], sticker: "🍎" },
  { id: "rio",       location: [-22.91, -43.17], sticker: "🎭" },
  { id: "sydney",    location: [-33.87, 151.21], sticker: "🐨" },
  { id: "cairo",     location: [30.04,   31.24], sticker: "🐪" },
  { id: "rome",      location: [41.9,    12.5],  sticker: "🍕" },
  { id: "mexico",    location: [19.43,  -99.13], sticker: "🌮" },
  { id: "india",     location: [28.61,   77.21], sticker: "🐘" },
  { id: "iceland",   location: [64.15,  -21.94], sticker: "🧊" },
  { id: "london",    location: [51.51,   -0.13], sticker: "☕" },
  { id: "hawaii",    location: [21.31, -157.86], sticker: "🏄" },
  { id: "amsterdam", location: [52.37,    4.9],  sticker: "🚲" },
  { id: "beijing",   location: [39.9,  116.4],   sticker: "🐉" },
  { id: "moscow",    location: [55.75,  37.62],  sticker: "🪆" },
  { id: "seoul",     location: [37.57, 126.98],  sticker: "🎮" },
]

export function GlobeStickers({
  markers = defaultMarkers,
  className = "",
  speed = 0.003,
  onMarkerClick,
  frozen = false,
  onDragStart,
  focusId = null,
  activeId = null,
  fadeMs = 1200,
}: GlobeStickersProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pointerInteracting = useRef<{ x: number; y: number } | null>(null)
  const dragOffset = useRef({ phi: 0, theta: 0 })
  const phiOffsetRef = useRef(0)
  const thetaOffsetRef = useRef(0)
  const isPausedRef = useRef(false)
  const didDragRef = useRef(false)
  const frozenRef = useRef(frozen)
  // Kept in a ref so a new callback each render neither rebuilds the globe
  // nor goes stale inside the pointer listener.
  const onDragStartRef = useRef(onDragStart)
  useEffect(() => {
    frozenRef.current = frozen
    onDragStartRef.current = onDragStart
  }, [frozen, onDragStart])
  /** Where the globe should turn to, as cobe's phi/theta. */
  const targetRef = useRef<{ phi: number; theta: number } | null>(null)

  // phi/theta that put a location dead centre (cobe's own projection).
  useEffect(() => {
    const m = markers.find((x) => x.id === focusId)
    if (!m) return
    const [lat, lng] = m.location
    targetRef.current = {
      phi: 1.5 * PI - (lng * PI) / 180,
      theta: Math.max(-0.7, Math.min(0.7, (lat * PI) / 180)),
    }
  }, [focusId, markers])

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    pointerInteracting.current = { x: e.clientX, y: e.clientY }
    didDragRef.current = false
    if (canvasRef.current) canvasRef.current.style.cursor = "grabbing"
    isPausedRef.current = true
    targetRef.current = null
  }, [])

  const handlePointerUp = useCallback(() => {
    if (pointerInteracting.current !== null) {
      phiOffsetRef.current += dragOffset.current.phi
      thetaOffsetRef.current += dragOffset.current.theta
      dragOffset.current = { phi: 0, theta: 0 }
    }
    pointerInteracting.current = null
    if (canvasRef.current) canvasRef.current.style.cursor = "grab"
    isPausedRef.current = false
  }, [])

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      if (pointerInteracting.current !== null) {
        const dx = e.clientX - pointerInteracting.current.x
        const dy = e.clientY - pointerInteracting.current.y
        if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
          if (!didDragRef.current) onDragStartRef.current?.()
          didDragRef.current = true
        }
        dragOffset.current = {
          phi: dx / 300,
          theta: dy / 1000,
        }
      }
    }
    window.addEventListener("pointermove", handlePointerMove, { passive: true })
    window.addEventListener("pointerup", handlePointerUp, { passive: true })
    return () => {
      window.removeEventListener("pointermove", handlePointerMove)
      window.removeEventListener("pointerup", handlePointerUp)
    }
  }, [handlePointerUp])

  useEffect(() => {
    if (!canvasRef.current) return
    const canvas = canvasRef.current
    let globe: ReturnType<typeof createGlobe> | null = null
    let animationId: number
    let phi = 0

    function init() {
      const width = canvas.offsetWidth
      if (width === 0 || globe) return

      globe = createGlobe(canvas, {
        devicePixelRatio: Math.min(window.devicePixelRatio || 1, 2),
        width,
        height: width,
        phi: 0,
        theta: 0.25,
        dark: 1,
        diffuse: 1.2,
        mapSamples: 16000,
        mapBrightness: 8,
        baseColor: [0.05, 0.08, 0.18],
        markerColor: [1.0, 0.52, 0.06],
        glowColor: [0.12, 0.40, 0.95],
        markerElevation: 0,
        markers: markers.map((m) => ({ location: m.location, size: 0.07, id: m.id })),
        arcs: [],
        arcColor: [0.9, 0.4, 0.7],
        arcWidth: 0.5,
        arcHeight: 0.25,
        opacity: 0.9,
      })

      function animate() {
        const target = targetRef.current
        if (target) {
          const dp = shortest(target.phi - (phi + phiOffsetRef.current))
          const dt = target.theta - (0.25 + thetaOffsetRef.current)
          phi += dp * 0.08
          thetaOffsetRef.current += dt * 0.08
          if (Math.abs(dp) < 0.001 && Math.abs(dt) < 0.001) targetRef.current = null
        } else if (!isPausedRef.current && !frozenRef.current) phi += speed
        globe!.update({
          phi: phi + phiOffsetRef.current + dragOffset.current.phi,
          theta: 0.25 + thetaOffsetRef.current + dragOffset.current.theta,
        })
        animationId = requestAnimationFrame(animate)
      }
      animate()
      setTimeout(() => canvas && (canvas.style.opacity = "1"))
    }

    if (canvas.offsetWidth > 0) {
      init()
    } else {
      const ro = new ResizeObserver((entries) => {
        if (entries[0]?.contentRect.width > 0) {
          ro.disconnect()
          init()
        }
      })
      ro.observe(canvas)
    }

    return () => {
      if (animationId) cancelAnimationFrame(animationId)
      if (globe) globe.destroy()
    }
  }, [markers, speed])

  return (
    <div className={`relative aspect-square select-none ${className}`}>
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <defs>
          <filter id="sticker-outline">
            <feMorphology in="SourceAlpha" result="Dilated" operator="dilate" radius="2" />
            <feFlood floodColor="#ffffff" result="OutlineColor" />
            <feComposite in="OutlineColor" in2="Dilated" operator="in" result="Outline" />
            <feMerge>
              <feMergeNode in="Outline" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
      </svg>
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        style={{
          width: "100%",
          height: "100%",
          cursor: "grab",
          opacity: 0,
          transition: `opacity ${fadeMs}ms ease`,
          borderRadius: "50%",
          touchAction: "none",
        }}
      />
      {markers.map((m, i) => {
        const on = m.id === activeId
        return (
        <div
          key={m.id}
          onPointerDown={handlePointerDown}
          onClick={() => {
            if (!didDragRef.current) onMarkerClick?.(m.id)
          }}
          style={{
            position: "absolute",
            positionAnchor: `--cobe-${m.id}`,
            bottom: "anchor(top)",
            left: "anchor(center)",
            translate: "-50% 0",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 2,
            fontSize: on ? "2.4rem" : "1.75rem",
            lineHeight: 1,
            transform: `rotate(${[-8, 6, -4, 10][i % 4]}deg) translateY(${on ? -6 : 0}px)`,
            zIndex: on ? 2 : 1,
            pointerEvents: onMarkerClick ? "auto" : "none",
            cursor: onMarkerClick ? "pointer" : "default",
            opacity: `var(--cobe-visible-${m.id}, 0)`,
            transition: "opacity 0.2s, transform 0.25s, font-size 0.25s",
          }}
        >
          <span style={{ filter: "url(#sticker-outline) drop-shadow(0 3px 6px rgba(0,0,0,0.6))" }}>{m.sticker}</span>
          {m.label && on && (
            <span
              style={{
                fontSize: 10,
                fontWeight: 800,
                lineHeight: 1,
                padding: "3px 7px",
                borderRadius: 999,
                whiteSpace: "nowrap",
                background: on ? "#fff" : "rgba(10,10,9,0.72)",
                color: on ? "#0a0a09" : "#fff",
                boxShadow: "0 2px 8px rgba(0,0,0,0.35)",
              }}
            >
              {m.label}
            </span>
          )}
        </div>
        )
      })}
    </div>
  )
}
