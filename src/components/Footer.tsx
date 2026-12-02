import { Link } from 'react-router-dom'

interface FooterProps {
  showDivider?: boolean
}

export function Footer({ showDivider = true }: FooterProps) {
  return (
    <footer className="w-full bg-white mt-20 md:mt-28">
      <div className="mx-auto flex w-full max-w-[1920px] flex-col items-center px-5 md:px-10 lg:px-[80px]">
        <div className="relative flex w-full flex-col items-center">
          {showDivider && (
            <div
              className="absolute left-0 top-0 w-full bg-chitkala-red"
              style={{ height: '3px' }}
              aria-hidden="true"
            />
          )}

          <Link to="/" className="inline-block transition-opacity hover:opacity-90">
            <img
              src={`/assets/${encodeURI('Studio Chitkala Wordmark with tagline(vermilion color).png')}`}
              alt="Studio Chitkala — Where Thought Finds Form"
              width={300}
              height={133}
              className="responsive-footer-logo object-contain"
            />
          </Link>

          <div className="w-full mt-8 pt-4 pb-12 flex flex-col md:flex-row items-center justify-between text-chitkala-red text-sm font-[family-name:var(--font-cabinet)] gap-4">
            <div className="flex items-center gap-6 font-medium">
              <Link to="/privacy" className="hover:underline transition-all">
                Privacy Policy
              </Link>
              <span className="opacity-40">•</span>
              <Link to="/terms" className="hover:underline transition-all">
                Terms of Service
              </Link>
            </div>

            <p className="font-normal font-[family-name:var(--font-inter)] text-sm">
              © 2026 Studio Chitkala All rights reserved
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}
