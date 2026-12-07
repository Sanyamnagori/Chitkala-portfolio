import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type SyntheticEvent } from 'react'
import { Link } from 'react-router-dom'
import { Footer } from '../components/Footer'
import { ProjectNavbar } from '../components/project-detail/ProjectNavbar'
import { FounderTestimonialVideo } from '../components/project-detail/FounderTestimonialVideo'
import { ProjectCard } from '../components/ProjectCard'
import { projects } from '../data/projects'

const a = '/assets/projects/vatsalya'
const u = (n: number) => `calc(${n} / 1920 * 100cqw)`
const shadow = '4px 4px 10px 0px rgba(167, 23, 20, 0.5)'
const red = '#E34234'
const darkRed = '#A71714'
const ink = '#2D2D2D'
const USE_DEMO_GIF = false

function Pos({
  l,
  t,
  w,
  h,
  className,
  style,
  children,
}: {
  l: number
  t: number
  w?: number
  h?: number
  className?: string
  style?: CSSProperties
  children?: ReactNode
}) {
  return (
    <div
      className={`absolute ${className ?? ''}`}
      style={{
        left: u(l),
        top: u(t),
        width: w != null ? u(w) : undefined,
        height: h != null ? u(h) : undefined,
        ...style,
      }}
    >
      {children}
    </div>
  )
}

function Rot({
  l,
  t,
  w,
  h,
  deg,
  flipY,
  className = '',
  children,
}: {
  l: number
  t: number
  w: number
  h: number
  deg: number
  flipY?: boolean
  className?: string
  children: ReactNode
}) {
  return (
    <Pos l={l} t={t} w={w} h={h} className={`flex items-center justify-center ${className}`}>
      <div
        className="flex-none"
        style={{
          transform: flipY ? `rotate(${deg}deg) scaleY(-1)` : `rotate(${deg}deg)`,
        }}
      >
        {children}
      </div>
    </Pos>
  )
}

function FillImg({ src, alt }: { src: string; alt: string }) {
  return (
    <img src={src} alt={alt} className="absolute inset-0 size-full object-cover" />
  )
}

function Mock({
  l,
  t,
  w,
  h,
  iw,
  ih,
  deg,
  src,
  alt,
  flipY,
  opacity,
}: {
  l: number
  t: number
  w: number
  h: number
  iw: number
  ih: number
  deg: number
  src: string
  alt: string
  flipY?: boolean
  opacity?: number
}) {
  return (
    <Rot l={l} t={t} w={w} h={h} deg={deg} flipY={flipY}>
      <div
        className="relative"
        style={{
          width: u(iw),
          height: u(ih),
          opacity,
          boxShadow: opacity ? undefined : shadow,
        }}
      >
        <FillImg src={src} alt={alt} />
      </div>
    </Rot>
  )
}

function HoverGifMock({
  l,
  t,
  w,
  h,
  iw,
  ih,
  deg,
  pngSrc,
  gifSrc,
  gifScale = 1,
  gifDeg = 0,
  gifDx = 0,
  gifDy = 0,
  alt,
}: {
  l: number
  t: number
  w: number
  h: number
  iw: number
  ih: number
  deg: number
  pngSrc: string
  gifSrc: string
  gifScale?: number
  gifDeg?: number
  gifDx?: number
  gifDy?: number
  alt: string
}) {
  const [hovered, setHovered] = useState(false)
  const [gifReady, setGifReady] = useState(false)
  const [activeGifUrl, setActiveGifUrl] = useState<string>(gifSrc)
  const blobRef = useRef<Blob | null>(null)
  const hoveredRef = useRef(false)

  // Preload GIF into memory so hover always restarts cleanly from Frame 0 without network lag
  useEffect(() => {
    let cancelled = false
    fetch(gifSrc)
      .then((res) => (res.ok ? res.blob() : null))
      .then((blob) => {
        if (!cancelled && blob) {
          blobRef.current = blob
        }
      })
      .catch(() => { })
    return () => {
      cancelled = true
    }
  }, [gifSrc])

  // Revoke previous object URL on change/unmount
  useEffect(() => {
    return () => {
      if (activeGifUrl.startsWith('blob:')) {
        URL.revokeObjectURL(activeGifUrl)
      }
    }
  }, [activeGifUrl])

  const handleMouseEnter = () => {
    hoveredRef.current = true
    setHovered(true)
    if (blobRef.current) {
      // Wait for decoded onLoad before hiding PNG so the background never flashes through
      setGifReady(false)
      setActiveGifUrl(URL.createObjectURL(blobRef.current))
    } else {
      setGifReady(true)
    }
  }

  const handleMouseLeave = () => {
    hoveredRef.current = false
    setHovered(false)
    setGifReady(false)
  }

  const handleGifLoad = (e: SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget
    const finalize = () => {
      requestAnimationFrame(() => {
        if (hoveredRef.current) {
          setGifReady(true)
        }
      })
    }

    if (typeof img.decode === 'function') {
      img.decode().then(finalize).catch(finalize)
    } else {
      finalize()
    }
  }

  const showGif = hovered && gifReady

  return (
    <Pos
      l={l}
      t={t}
      w={w}
      h={h}
      className="z-10 flex items-center justify-center cursor-pointer"
    >
      <div
        className="relative flex size-full items-center justify-center"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        {/* Default rotated PNG — remains solid until GIF is decoded & painted on top */}
        <div
          className={`relative flex-none ${showGif ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
          style={{
            width: u(iw),
            height: u(ih),
            transform: `rotate(${deg}deg)`,
            filter: 'drop-shadow(4px 4px 10px rgba(167, 23, 20, 0.5))',
          }}
        >
          <FillImg src={pngSrc} alt={alt} />
        </div>

        {/* Hover GIF aligned pixel-for-pixel with default PNG */}
        <img
          src={activeGifUrl}
          alt={alt}
          onLoad={handleGifLoad}
          className={`pointer-events-none absolute z-10 h-auto max-w-none shrink-0 ${showGif ? 'opacity-100' : 'opacity-0'
            }`}
          style={{
            width: `${gifScale * 100}%`,
            transform: `translate(${gifDx}%, ${gifDy}%) rotate(${gifDeg}deg)`,
            filter: 'drop-shadow(4px 4px 10px rgba(167, 23, 20, 0.5))',
          }}
        />
      </div>
    </Pos>
  )
}

function Label({
  l,
  t,
  w,
  h,
  deg,
  tw,
  children,
}: {
  l: number
  t: number
  w: number
  h: number
  deg: number
  tw: number
  children: ReactNode
}) {
  return (
    <Rot l={l} t={t} w={w} h={h} deg={deg} className="z-20 pointer-events-none">
      <p
        className="relative font-[family-name:var(--font-cabinet)] font-medium leading-normal text-chitkala-red"
        style={{ width: u(tw), fontSize: u(39.56) }}
      >
        <span
          aria-hidden="true"
          className="absolute inset-0 select-none text-white"
          style={{
            WebkitTextStroke: `${u(22)} #FFFFFF`,
            paintOrder: 'stroke fill',
          }}
        >
          {children}
        </span>
        <span className="relative">{children}</span>
      </p>
    </Rot>
  )
}

function T({
  l,
  t,
  w,
  h,
  size = 39.56,
  color,
  bold,
  justify,
  nowrap,
  children,
}: {
  l: number
  t: number
  w?: number
  h?: number
  size?: number
  color: string
  bold?: boolean
  justify?: boolean
  nowrap?: boolean
  children: ReactNode
}) {
  return (
    <p
      className={`absolute font-[family-name:var(--font-cabinet)] leading-normal ${bold ? 'font-bold' : 'font-medium'}`}
      style={{
        left: u(l),
        top: u(t),
        width: w != null ? u(w) : undefined,
        height: h != null ? u(h) : undefined,
        fontSize: u(size),
        color,
        textAlign: justify ? 'justify' : undefined,
        whiteSpace: nowrap ? 'nowrap' : undefined,
        overflow: 'visible',
      }}
    >
      {children}
    </p>
  )
}

export function VatsalyaPage() {
  const [activeNextCard, setActiveNextCard] = useState<string | null>(null)
  const currentSlug = 'vatsalya'
  const currentIndex = projects.findIndex((p) => p.id === currentSlug)
  const otherProjects = projects.filter((p) => p.id !== currentSlug)
  const nextProjectsList = [
    projects[(currentIndex + 1) % projects.length] ?? otherProjects[0],
    projects[(currentIndex + 2) % projects.length] ?? otherProjects[1],
  ].filter((p): p is (typeof projects)[0] => Boolean(p && p.id !== currentSlug))

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-white">
      <ProjectNavbar />

      <div className="vi-page mx-auto w-full max-w-[1920px] bg-white">
        <div
          className="relative w-full"
          style={{ height: u(USE_DEMO_GIF ? 3200 : 5740) }}
        >
          {!USE_DEMO_GIF && (
            <>
              <Pos l={109} t={2189} w={1708} h={1721}>
                <img src={`${a}/grid.svg`} alt="" width={1708} height={1721} className="block w-full" />
              </Pos>
              <Pos l={109} t={3910} w={1708} h={1721}>
                <img src={`${a}/grid.svg`} alt="" width={1708} height={1721} className="block w-full" />
              </Pos>
            </>
          )}

          <div
            className="absolute top-0"
            style={{
              left: '50%',
              width: '100vw',
              transform: 'translateX(-50%)',
              height: u(720),
            }}
          >
            <FillImg src={`${a}/hero.png`} alt="Vatsalya International Pre school" />
          </div>



          <T l={80} t={622} size={64} color="#FFFFFF" bold nowrap>
            Vatsalya International Pre school
          </T>
          <T l={80} t={789} w={699} h={48} color={darkRed} nowrap>
            Complete Branding & Creative Services
          </T>
          <T l={80} t={897} w={367} h={48} color={red}>
            PROJECT ESSENCE
          </T>
          <T l={80} t={965} w={540} h={332} size={24.45} color={ink} justify>
            Vatsalya International Pre-School is a joyful learning space where
            children explore, learn and grow through meaningful experiences. The
            creative communication was developed to reflect the school’s playful,
            nurturing and child-friendly approach, while maintaining a consistent
            and engaging visual identity across platforms.
          </T>
          <T l={1065} t={897} w={367} h={48} color={red}>
            INDUSTRY
          </T>
          <T l={1065} t={965} w={273} h={59} size={24.45} color={ink}>
            Early Childhood Education & Preschool
          </T>
          <T l={1065} t={1100} w={367} h={48} color={red}>
            SCOPE
          </T>
          <T l={1065} t={1168} w={451} h={129} size={24.45} color={ink}>
            Social Media & Digital Content, Event Creatives, Print & Promotional
            Collateral, Campaign Design, School Communication Materials & Creative
            Support
          </T>

          <div
            className="absolute font-[family-name:var(--font-cabinet)] font-medium text-[#2D2D2D] text-justify"
            style={{ left: u(80), top: u(1440), width: u(1380), fontSize: u(24.45), lineHeight: 1.4 }}
          >
            <p className="font-bold text-left">
              A Little Bit of Everything, A Whole Lot of Creativity!
            </p>
            <p style={{ marginTop: u(24) }}>
              Our association with Vatsalya has been a journey of bringing little ideas to life
              through thoughtful design and playful storytelling. From banners, stationery and
              social media creatives to children&apos;s learning books and other brand collaterals,
              we&apos;ve worked across different touchpoints to build a consistent visual world for
              the preschool.
            </p>
            <p style={{ marginTop: u(24) }}>
              And, of course, Roary the tiger has been a special part of this journey! From
              appearing across creatives to adding his charm to the brand&apos;s communication, he
              helps bring everything together. Our approach has been to keep the designs colourful,
              engaging and full of personality, while making sure every piece feels unmistakably
              Vatsalya.
            </p>
          </div>

          {USE_DEMO_GIF ? (
            <Pos l={0} t={2050} w={1920} h={1080}>
              <img
                src={`${a}/${encodeURI('Vatsalya DEMO.gif')}`}
                alt="Vatsalya International Pre-School brand collateral demo"
                className="block h-full w-full object-contain"
              />
            </Pos>
          ) : (
            <>
              <Label l={1255.858} t={3305} w={242.085} h={67.054} deg={4.61} tw={239}>
                Visiting Card
              </Label>
              <HoverGifMock
                l={1071.837}
                t={2848}
                w={735.559}
                h={476.221}
                iw={704}
                ih={421}
                deg={4.61}
                pngSrc={`${a}/visiting-card.png`}
                gifSrc={`${a}/VC.gif`}
                gifScale={0.95}
                gifDeg={4.5}
                gifDy={1.68}
                alt="Visiting Card"
              />
              <Label l={628} t={2820} w={242.085} h={67.054} deg={-4.61} tw={239}>
                Envelope
              </Label>
              <HoverGifMock
                l={184}
                t={4283.499}
                w={822.354}
                h={627.14}
                iw={779.358}
                ih={566.333}
                deg={-4.61}
                pngSrc={`${a}/space-certificate.png`}
                gifSrc={`${a}/Space-theme-certificate.gif`}
                gifScale={1}
                gifDeg={-4.61}
                alt="Space Theme Certificate"
              />
              <Label l={422} t={4890.963} w={437.451} h={82.807} deg={-4.61} tw={435}>
                Space Theme Certificate
              </Label>
              <HoverGifMock
                l={365.536}
                t={3267.67}
                w={670.464}
                h={551.946}
                iw={670.464}
                ih={518.74}
                deg={0}
                pngSrc={`${a}/${encodeURI('Trifold Brochure.png')}`}
                gifSrc={`${a}/open-Trifold.gif`}
                gifScale={1.07}
                gifDeg={0}
                gifDx={-0.45}
                gifDy={0}
                alt="Trifold brochure"
              />
              <HoverGifMock
                l={178}
                t={2310.73}
                w={1024.798}
                h={526.281}
                iw={992}
                ih={448}
                deg={-4.61}
                pngSrc={`${a}/envelope.png`}
                gifSrc={`${a}/Envolope.gif`}
                gifScale={1.06}
                gifDeg={0.5}
                alt="Envelope"
              />

              <Label l={595} t={3825} w={299.7} h={69.418} deg={-4.16} tw={297}>
                Trifold brochure
              </Label>
              <HoverGifMock
                l={1002.945}
                t={3750}
                w={826.874}
                h={647.458}
                iw={786}
                ih={592}
                deg={4.16}
                pngSrc={`${a}/birthday-card.png`}
                gifSrc={`${a}/Birthday-Theme-Card.gif`}
                gifScale={0.98}
                alt="Birthday Card"
              />
              <Label l={1259.919} t={4412} w={299.7} h={69.418} deg={4.16} tw={297}>
                Birthday Card
              </Label>
              <HoverGifMock
                l={871.22}
                t={4851}
                w={855.072}
                h={639.588}
                iw={815}
                ih={582}
                deg={4.16}
                pngSrc={`${a}/house-certificate.png`}
                gifSrc={`${a}/House-Theme-Certificate.gif`}
                gifScale={1.01}
                gifDeg={4}
                gifDy={2.5}
                alt="House Theme Certificate"
              />

              <Pos l={178} t={5064} w={358} h={607} className="opacity-30">
                <FillImg src={`${a}/tree.png`} alt="" />
              </Pos>
              <Pos l={1338} t={1974} w={450} h={384} className="opacity-30">
                <FillImg src={`${a}/sun-cloud.png`} alt="" />
              </Pos>
              <Mock
                l={1240.609}
                t={4437}
                w={484.008}
                h={302.788}
                iw={459.881}
                ih={256.457}
                deg={5.96}
                src={`${a}/star.png`}
                alt=""
                opacity={0.3}
              />
              <Pos l={783} t={2950} w={223} h={149} className="opacity-30">
                <FillImg src={`${a}/butterfly.png`} alt="" />
              </Pos>
              <Mock
                l={1296}
                t={3315}
                w={588.648}
                h={528.611}
                iw={484.566}
                ih={380.153}
                deg={158.99}
                src={`${a}/dragon.png`}
                alt=""
                flipY
                opacity={0.3}
              />
              <Pos l={575} t={5404} w={237} h={173} className="opacity-30">
                <FillImg src={`${a}/car.png`} alt="" />
              </Pos>
              <Pos l={1086} t={4740} w={234} h={140} className="opacity-30">
                <FillImg src={`${a}/cloud.png`} alt="" />
              </Pos>
              <Mock
                l={144.049}
                t={3907}
                w={204.404}
                h={244.779}
                iw={134.599}
                ih={209.196}
                deg={22.5}
                src={`${a}/strawberry.png`}
                alt=""
                opacity={0.3}
              />
              <Mock
                l={1533}
                t={2720}
                w={283.903}
                h={212.958}
                iw={262}
                ih={179}
                deg={-172.19}
                src={`${a}/rabbit.png`}
                alt=""
                flipY
                opacity={0.3}
              />
              <Mock
                l={538.843}
                t={2881.919}
                w={270.843}
                h={235.425}
                iw={228}
                ih={150}
                deg={-153.73}
                src={`${a}/flower.png`}
                alt=""
                flipY
                opacity={0.3}
              />
              <Mock
                l={484.27}
                t={4146.133}
                w={278.487}
                h={210.941}
                iw={253.97}
                ih={172.079}
                deg={-9.32}
                src={`${a}/crab.png`}
                alt=""
                opacity={0.3}
              />
              <Mock
                l={1640}
                t={5512}
                w={219}
                h={157}
                iw={219}
                ih={157}
                deg={180}
                src={`${a}/dog.png`}
                alt=""
                flipY
                opacity={0.3}
              />

              <Label l={998.519} t={5469.794} w={437.336} h={79.429} deg={4.16} tw={435}>
                House Theme Certificate
              </Label>
            </>
          )}
        </div>
      </div>

      {/* Vatsalya Banners */}
      <section
        className="mx-auto w-full max-w-[1920px] py-12 md:py-16"
        style={{
          paddingLeft: 'calc(80 / 1920 * 100%)',
          paddingRight: 'calc(80 / 1920 * 100%)',
        }}
      >
        <h2
          className="font-[family-name:var(--font-cabinet)] font-medium leading-normal"
          style={{ color: red, fontSize: 'clamp(28px, 2.06vw, 39.56px)' }}
        >
          Vatsalya Banners
        </h2>
        <p
          className="mt-4 font-[family-name:var(--font-cabinet)] font-medium leading-normal text-justify"
          style={{
            maxWidth: 'calc(1200 / 1920 * 100%)',
            fontSize: 'clamp(16px, 1.27vw, 24.45px)',
            color: ink,
            wordSpacing: '0.08em',
          }}
        >
          From Quiz Kids and Sports Day to Roary&apos;s Lab, we designed banners that turn school
          announcements into little celebrations. With playful illustrations, bold typography and
          Roary leading the way, every banner gets its own personality while staying true to
          Vatsalya&apos;s visual world.
        </p>
        <div className="mt-8 w-full">
          <video
            src={`${a}/${encodeURI('Vatsalya Banner-720p.mp4')}`}
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            className="block h-[calc(100svh-70px)] w-full bg-black object-contain"
          />
        </div>
      </section>

      {/* Social Media Posts */}
      <section
        className="mx-auto w-full max-w-[1920px] py-12 md:py-16"
        style={{
          paddingLeft: 'calc(80 / 1920 * 100%)',
          paddingRight: 'calc(80 / 1920 * 100%)',
        }}
      >
        <h2
          className="font-[family-name:var(--font-cabinet)] font-medium leading-normal"
          style={{ color: red, fontSize: 'clamp(28px, 2.06vw, 39.56px)' }}
        >
          Social Media Posts
        </h2>
        <p
          className="mt-4 font-[family-name:var(--font-cabinet)] font-medium leading-normal text-justify"
          style={{
            maxWidth: 'calc(1200 / 1920 * 100%)',
            fontSize: 'clamp(16px, 1.27vw, 24.45px)',
            color: ink,
            wordSpacing: '0.08em',
          }}
        >
          We brought Vatsalya&apos;s everyday moments, festivals and celebrations to life through
          social media creatives. Keeping Roary at the heart of the designs, we played with
          colours, illustrations and layouts to make every post feel like a part of the same happy
          little world.
        </p>
        <div className="mt-8 w-full">
          <video
            src={`${a}/${encodeURI('Instagram post.mp4')}`}
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            className="block h-[calc(100svh-70px)] w-full bg-black object-contain"
          />
        </div>
      </section>

      {/* Founder Testimonial Section */}
      <section
        className="mx-auto w-full max-w-[1920px] min-h-screen flex flex-col justify-center items-center py-28 md:py-36 lg:py-48"
        style={{
          paddingLeft: 'calc(80 / 1920 * 100%)',
          paddingRight: 'calc(80 / 1920 * 100%)',
        }}
      >
        <div className="w-full flex flex-col md:flex-row justify-center items-center gap-10 md:gap-14 lg:gap-20">
          {/* Left: Testimonial Video */}
          <div className="shrink-0 flex justify-center" style={{ width: '363px', maxWidth: '100%' }}>
            <FounderTestimonialVideo
              src="/assets/projects/vatsalya/Vatsalya_testimonial_Compressed.mp4"
            />
          </div>

          {/* Right: Founder Profile Details */}
          <div className="w-full md:flex-1 flex flex-col items-center text-center justify-center max-w-[860px]">
            <h3
              className="font-[family-name:var(--font-cabinet)] font-bold text-chitkala-red text-center"
              style={{ fontSize: '43.56px' }}
            >
              Dipali Gadhiya
            </h3>

            <div className="mt-6 space-y-5 font-[family-name:var(--font-cabinet)] font-medium text-[#2D2D2D] leading-relaxed text-lg text-center w-full max-w-[860px]">
              <p>
                Introducing Dipali Ma’am, founder of Vatsalya International Preschool, driven by a
                <br className="hidden lg:inline" /> passion for nurturing young minds through joyful, activity-based learning. With over a
                <br className="hidden lg:inline" /> decade of experience, she believes in making early learning meaningful &amp; engaging.
              </p>
              <p>
                Working with her over the years has been a wonderful journey. From brand
                <br className="hidden lg:inline" /> creatives and stationery to designing children&apos;s learning books, it has been a pleasure
                <br className="hidden lg:inline" /> bringing her vision to life through thoughtful design.
              </p>
            </div>

            {/* Social / Website Links */}
            <div className="mt-10 flex flex-wrap items-center justify-center gap-20 md:gap-28 font-[family-name:var(--font-cabinet)] font-medium text-lg md:text-xl text-[#2D2D2D]">
              <a
                href="https://www.instagram.com/dipali_vatsalya"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 hover:text-chitkala-red transition-colors"
              >
                <svg className="w-7 h-7 text-gray-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" strokeWidth="2" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" strokeWidth="2" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" strokeWidth="2" strokeLinecap="round" />
                </svg>
                <span>dipali_vatsalya</span>
              </a>

              <a
                href="https://www.vatsalyapreschool.in"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 hover:text-chitkala-red transition-colors"
              >
                <svg className="w-7 h-7 text-gray-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="10" strokeWidth="2" />
                  <line x1="2" y1="12" x2="22" y2="12" strokeWidth="2" />
                  <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" strokeWidth="2" />
                </svg>
                <span>www.vatsalyapreschool.in</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {nextProjectsList.length > 0 && (
        <section className="mx-auto mt-24 mb-16 max-w-[1400px] px-8">
          <div className="mb-8 flex w-full items-center justify-between border-t-2 border-chitkala-red pt-6">
            <h4
              className="font-[family-name:var(--font-cabinet)] font-bold uppercase tracking-wider text-chitkala-red"
              style={{ fontSize: '29.04px' }}
            >
              NEXT PROJECT
            </h4>
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-full border border-chitkala-red bg-white px-5 py-2 font-[family-name:var(--font-cabinet)] text-sm font-bold uppercase tracking-wider text-chitkala-red shadow-xs transition-all duration-200 hover:bg-chitkala-red hover:text-white md:text-base"
            >
              <span>VIEW ALL</span>
              <span className="text-lg leading-none">+</span>
            </Link>
          </div>
          <div className="flex w-full flex-col items-stretch gap-5 md:flex-row">
            {nextProjectsList.map((project) => {
              const isHovered = activeNextCard === project.id
              const isSiblingHovered =
                activeNextCard !== null &&
                activeNextCard !== project.id &&
                nextProjectsList.some((p) => p.id === activeNextCard)
              let flexClass = 'flex-1'
              if (isHovered) flexClass = 'md:flex-[1.35] flex-1'
              else if (isSiblingHovered) flexClass = 'md:flex-[0.65] flex-1'
              return (
                <div
                  key={project.id}
                  className={`w-full transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${flexClass}`}
                >
                  <ProjectCard
                    project={project}
                    isHovered={isHovered}
                    onMouseEnter={() => setActiveNextCard(project.id)}
                    onMouseLeave={() => setActiveNextCard(null)}
                  />
                </div>
              )
            })}
          </div>
        </section>
      )}

      <Footer />
    </div>
  )
}
