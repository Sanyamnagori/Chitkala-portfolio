import { useEffect, useRef } from 'react'

interface FounderTestimonialVideoProps {
  src?: string
  poster?: string
  className?: string
}

export function FounderTestimonialVideo({
  src,
  poster,
  className = '',
}: FounderTestimonialVideoProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    let wasIntersecting = false

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            if (!wasIntersecting) {
              wasIntersecting = true
              // Start from beginning and unmute when entering this section
              video.currentTime = 0
              video.muted = false

              const playPromise = video.play()
              if (playPromise !== undefined) {
                playPromise.catch(() => {
                  // Fallback if browser requires gesture before playing unmuted audio
                  video.muted = true
                  video.play().catch(() => {})

                  const handleInteraction = () => {
                    if (videoRef.current) {
                      videoRef.current.muted = false
                    }
                    window.removeEventListener('click', handleInteraction)
                    window.removeEventListener('touchstart', handleInteraction)
                  }
                  window.addEventListener('click', handleInteraction, { once: true })
                  window.addEventListener('touchstart', handleInteraction, { once: true })
                })
              }
            }
          } else {
            wasIntersecting = false
            video.pause()
          }
        })
      },
      {
        threshold: 0.3,
      }
    )

    observer.observe(video)

    return () => {
      observer.disconnect()
    }
  }, [src])

  const togglePlay = () => {
    if (videoRef.current) {
      if (videoRef.current.paused) {
        videoRef.current.play()
      } else {
        videoRef.current.pause()
      }
    }
  }

  if (!src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#F4F4F4] border border-[#E2E2E2] text-gray-500 ${className}`}
        style={{
          width: '363px',
          height: '455px',
          maxWidth: '100%',
          borderRadius: 0,
          boxShadow: 'none',
        }}
        aria-label="Founder testimonial video placeholder"
      >
        <div className="flex h-14 w-14 items-center justify-center rounded-full border border-gray-300 bg-white/80 text-chitkala-red">
          <svg className="h-6 w-6 translate-x-0.5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M8 5v14l11-7z" />
          </svg>
        </div>
        <span className="mt-4 font-[family-name:var(--font-cabinet)] text-sm font-medium tracking-wide text-gray-500">
          Video Placeholder
        </span>
      </div>
    )
  }

  return (
    <video
      ref={videoRef}
      src={src}
      poster={poster}
      loop
      playsInline
      preload="auto"
      onClick={togglePlay}
      className={`block object-cover cursor-pointer bg-black ${className}`}
      style={{
        width: '363px',
        height: '455px',
        maxWidth: '100%',
        borderRadius: 0,
        boxShadow: 'none',
      }}
    >
      Your browser does not support the video tag.
    </video>
  )
}
