import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import gsap from 'gsap'
import { CustomEase } from 'gsap/CustomEase'

gsap.registerPlugin(CustomEase)

const STACK_EASE = CustomEase.create('photoStackOut', 'M0,0 C0.22,1 0.36,1 1,1')

export interface PhotoStackItem {
  id?: string | number
  src: string
  alt: string
  caption: string
  isLogo?: boolean
}

export interface InteractivePhotoStackProps {
  items: PhotoStackItem[]
  className?: string
  aspectClassName?: string
  cardClassName?: string
  cardStyle?: CSSProperties
  captionClassName?: string
  captionStyle?: CSSProperties
  captionWrapperStyle?: CSSProperties
  ariaLabel?: string
}

interface SlotPose {
  rotation: number
  xPercent: number
  yPercent: number
}

// Natural physical deck angles (within [-7deg, +7deg]) and edge offsets
const BASE_POSES: readonly SlotPose[] = [
  { rotation: -4.8, xPercent: -2.4, yPercent: 0.8 },
  { rotation: 4.4, xPercent: 2.3, yPercent: -1.1 },
  { rotation: -6.1, xPercent: -1.6, yPercent: -2.0 },
  { rotation: 5.7, xPercent: 1.9, yPercent: 1.7 },
  { rotation: -3.2, xPercent: 2.6, yPercent: -0.6 },
  { rotation: 3.4, xPercent: -2.5, yPercent: 1.8 },
  { rotation: -5.4, xPercent: 1.1, yPercent: -2.3 },
  { rotation: 6.3, xPercent: -1.3, yPercent: 2.1 },
]

function getPoseForItem(itemIndex: number, depth: number, total: number): SlotPose & { scale: number; zIndex: number } {
  if (depth === 0) {
    return {
      rotation: 0,
      xPercent: 0,
      yPercent: 0,
      scale: 1,
      zIndex: total,
    }
  }

  const base = BASE_POSES[itemIndex % BASE_POSES.length]
  // Attenuate scale very subtly with stack depth so back edges stay visible and compact
  const scale = Math.max(0.91, 1 - depth * 0.012)
  return {
    rotation: base.rotation,
    xPercent: base.xPercent,
    yPercent: base.yPercent,
    scale,
    zIndex: total - depth,
  }
}

export function InteractivePhotoStack({
  items,
  className = '',
  aspectClassName = 'aspect-[4/5]',
  cardClassName = '',
  cardStyle,
  captionClassName = '',
  captionStyle,
  captionWrapperStyle,
  ariaLabel = 'Photo stack — click to view next photo',
}: InteractivePhotoStackProps) {
  const count = items.length
  const rootRef = useRef<HTMLDivElement>(null)
  const cardRefs = useRef<(HTMLDivElement | null)[]>([])
  const captionRef = useRef<HTMLParagraphElement>(null)

  // Order array stores indices into `items`; orderRef[0] is front card
  const orderRef = useRef<number[]>(items.map((_, i) => i))
  const isAnimatingRef = useRef(false)
  const timelineRef = useRef<gsap.core.Timeline | null>(null)
  const [activeIndex, setActiveIndex] = useState(0)

  const prefersReducedMotion = useMemo(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  }, [])

  // Preload all images up front to avoid transition flicker
  useEffect(() => {
    items.forEach((item) => {
      const img = new Image()
      img.src = item.src
      if (typeof img.decode === 'function') {
        img.decode().catch(() => {})
      }
    })
  }, [items])

  // Sync card transforms cleanly on mount or if items length changes
  useEffect(() => {
    orderRef.current = items.map((_, i) => i)
    isAnimatingRef.current = false
    setActiveIndex(0)

    const ctx = gsap.context(() => {
      orderRef.current.forEach((itemIdx, depth) => {
        const el = cardRefs.current[itemIdx]
        if (!el) return
        const pose = getPoseForItem(itemIdx, depth, count)
        gsap.set(el, {
          xPercent: pose.xPercent,
          yPercent: pose.yPercent,
          rotation: pose.rotation,
          scale: pose.scale,
          zIndex: pose.zIndex,
          force3D: true,
        })
      })
    }, rootRef)

    return () => {
      timelineRef.current?.kill()
      ctx.revert()
    }
  }, [items, count])

  const cycleNext = useCallback(() => {
    if (count <= 1 || isAnimatingRef.current) return

    const currentOrder = [...orderRef.current]
    const outgoingIdx = currentOrder[0]
    const incomingIdx = currentOrder[1]
    const nextOrder = [...currentOrder.slice(1), outgoingIdx]

    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

    if (reduceMotion) {
      orderRef.current = nextOrder
      nextOrder.forEach((itemIdx, depth) => {
        const el = cardRefs.current[itemIdx]
        if (!el) return
        const pose = getPoseForItem(itemIdx, depth, count)
        gsap.set(el, {
          xPercent: pose.xPercent,
          yPercent: pose.yPercent,
          rotation: pose.rotation,
          scale: pose.scale,
          zIndex: pose.zIndex,
        })
      })
      setActiveIndex(incomingIdx)
      return
    }

    isAnimatingRef.current = true
    timelineRef.current?.kill()

    const tl = gsap.timeline({
      onComplete: () => {
        orderRef.current = nextOrder
        isAnimatingRef.current = false
      },
    })
    timelineRef.current = tl

    const phase1Dur = 0.24
    const phase2Dur = 0.38 // Total ~620ms

    // Phase 1: Front card rises clearly above the stack while background cards tuck inward/downward
    const outgoingEl = cardRefs.current[outgoingIdx]
    if (outgoingEl) {
      tl.to(
        outgoingEl,
        {
          scale: 1.055,
          yPercent: -7.5,
          rotation: 0,
          duration: phase1Dur,
          ease: 'power2.out',
          force3D: true,
        },
        0
      )
    }

    currentOrder.slice(1).forEach((itemIdx, idx) => {
      const el = cardRefs.current[itemIdx]
      if (!el) return
      const depth = idx + 1
      const currentPose = getPoseForItem(itemIdx, depth, count)
      tl.to(
        el,
        {
          xPercent: currentPose.xPercent * 0.15,
          yPercent: 2.0,
          rotation: currentPose.rotation * 0.55,
          scale: Math.max(0.89, currentPose.scale - 0.035),
          duration: phase1Dur,
          ease: 'power2.out',
          force3D: true,
        },
        0
      )
    })

    if (captionRef.current) {
      tl.to(
        captionRef.current,
        {
          opacity: 0,
          y: 3,
          duration: 0.16,
          ease: 'power2.out',
        },
        0
      )
    }

    // Midpoint swap: send outgoing card cleanly behind the entire stack, elevate incoming card
    tl.add(() => {
      nextOrder.forEach((itemIdx, newDepth) => {
        const el = cardRefs.current[itemIdx]
        if (!el) return
        gsap.set(el, { zIndex: count - newDepth })
      })
      setActiveIndex(incomingIdx)
    }, phase1Dur)

    // Phase 2: Incoming card settles straight at 0deg, outgoing card swings smoothly into the back,
    // and all remaining stack cards fan back out with custom cubic-bezier easing.
    nextOrder.forEach((itemIdx, newDepth) => {
      const el = cardRefs.current[itemIdx]
      if (!el) return
      const targetPose = getPoseForItem(itemIdx, newDepth, count)
      tl.to(
        el,
        {
          xPercent: targetPose.xPercent,
          yPercent: targetPose.yPercent,
          rotation: targetPose.rotation,
          scale: targetPose.scale,
          duration: phase2Dur,
          ease: STACK_EASE,
          force3D: true,
        },
        phase1Dur
      )
    })

    if (captionRef.current) {
      tl.fromTo(
        captionRef.current,
        { opacity: 0, y: -3 },
        {
          opacity: 1,
          y: 0,
          duration: 0.28,
          ease: STACK_EASE,
        },
        phase1Dur + 0.04
      )
    }
  }, [count])

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLDivElement>) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        cycleNext()
      }
    },
    [cycleNext]
  )

  if (count === 0) return null

  const activeItem = items[activeIndex] ?? items[0]

  return (
    <div
      ref={rootRef}
      className={`flex flex-col items-center justify-center select-none ${className}`}
    >
      {/* Relative stack container */}
      <div
        role="button"
        tabIndex={0}
        aria-label={`${ariaLabel}. Currently showing: ${activeItem.caption}`}
        onClick={cycleNext}
        onKeyDown={handleKeyDown}
        className={`relative ${aspectClassName} w-[220px] sm:w-[270px] md:w-[320px] cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#E34234]/60 focus-visible:ring-offset-4 rounded-[10px] ${cardClassName}`}
        style={cardStyle}
      >
        {items.map((item, idx) => (
          <div
            key={item.id ?? `${item.src}-${idx}`}
            ref={(el) => {
              cardRefs.current[idx] = el
            }}
            className="absolute inset-0 rounded-[9px] bg-white p-[3px] shadow-[0_6px_22px_rgba(0,0,0,0.14),0_1px_4px_rgba(0,0,0,0.08)] ring-1 ring-black/15 will-change-transform"
            style={{
              transformOrigin: 'center center',
            }}
          >
            <div className="relative h-full w-full overflow-hidden rounded-[6px] bg-white">
              <img
                src={item.src}
                alt={item.alt}
                draggable={false}
                decoding="async"
                className={
                  item.isLogo
                    ? 'h-full w-full object-contain p-[10%] pointer-events-none select-none'
                    : 'h-full w-full object-cover pointer-events-none select-none'
                }
              />
            </div>
          </div>
        ))}
      </div>

      {/* Fixed-height minimal centered caption */}
      <div
        className="mt-3.5 flex min-h-[26px] w-full items-center justify-center px-2"
        style={captionWrapperStyle}
      >
        <p
          ref={captionRef}
          className={`text-center font-[family-name:var(--font-cabinet)] text-xs sm:text-sm font-medium tracking-[0.01em] text-[#4A4A4A] leading-snug ${
            prefersReducedMotion ? '' : 'will-change-[opacity,transform]'
          } ${captionClassName}`}
          style={captionStyle}
        >
          {activeItem.caption}
        </p>
      </div>
    </div>
  )
}
