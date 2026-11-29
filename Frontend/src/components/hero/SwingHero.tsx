import { useCallback, useRef, useState, useSyncExternalStore, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Hand } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { usePendulum } from './usePendulum'
import {
  ACTIVE_SWING_THEME,
  SWING_EYEBROW,
  SWING_ITEMS,
  SWING_LOGO,
  SWING_THEMES,
  type SwingItem,
  type SwingTheme,
  type SwingThemeName,
} from './swing-hero.config'

function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (notify) => {
      const mq = window.matchMedia(query)
      mq.addEventListener('change', notify)
      return () => mq.removeEventListener('change', notify)
    },
    () => window.matchMedia(query).matches,
    () => false,
  )
}

interface Props {
  items?: SwingItem[]
  theme?: SwingThemeName | SwingTheme
  eyebrow?: string
}

const headlineClass =
  'font-extrabold leading-[1.02] tracking-tight text-[clamp(2.1rem,8.5vw,4.6rem)] max-w-[12ch] md:max-w-[14ch] text-balance'

/**
 * Hero where a glossy logo tile hangs on a cord and swings like a pendulum. The cord is a
 * wiper: the side it has already passed shows the answer, the other side the question.
 * Every swing brings the next question. Drag the tile and let go to throw it.
 */
export function SwingHero({ items = SWING_ITEMS, theme = ACTIVE_SWING_THEME, eyebrow = SWING_EYEBROW }: Props) {
  const t: SwingTheme = typeof theme === 'string' ? SWING_THEMES[theme] : theme
  const Logo = SWING_LOGO

  const [index, setIndex] = useState(0)
  const item = items[index % items.length]

  const container = useRef<HTMLElement>(null)
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const isDesktop = useMediaQuery('(min-width: 768px)')
  const tileSize = isDesktop ? 132 : 104

  const onTurn = useCallback(() => setIndex((i) => (i + 1) % items.length), [items.length])
  const { cord, tile, wipe, onPointerDown, onPointerMove, onPointerUp } = usePendulum({
    container,
    onTurn,
    reducedMotion,
    pivotOffset: isDesktop ? 260 : 130,
    tileSize,
  })

  const layer = 'absolute inset-0 flex flex-col items-center px-4 pt-36 md:pt-40 text-center pointer-events-none'

  return (
    <section
      ref={container}
      aria-label="Introduction"
      className="relative overflow-hidden h-[640px] md:h-[720px] select-none"
      style={{ background: t.background, fontFamily: t.font } as CSSProperties}
    >
      {/* Screen readers get the current question and answer once, in plain text. */}
      <h1 className="sr-only">
        {item.question} {item.answer}
      </h1>

      {/* Question layer */}
      <div className={layer} aria-hidden="true" style={{ zIndex: 1 }}>
        <p key={`q${index}`} className={`${headlineClass} swing-fade`} style={{ color: t.question }}>
          {item.question}
        </p>
      </div>

      {/* Answer layer: the cord wipes this one in (clip-path set every frame). */}
      <div
        ref={wipe}
        className={layer}
        aria-hidden="true"
        style={{ zIndex: 2, background: t.background, clipPath: 'polygon(0 0, 0 0, 0 0)' }}
      >
        <p key={`a${index}`} className={`${headlineClass} swing-fade`} style={{ color: t.answer }}>
          {item.answer}
        </p>
      </div>

      {/* Eyebrow */}
      <p
        className="absolute inset-x-0 top-20 md:top-24 z-[3] px-4 text-center text-xs md:text-sm font-medium uppercase tracking-[0.18em] pointer-events-none"
        style={{ color: t.eyebrow }}
      >
        {eyebrow}
      </p>

      {/* Cord */}
      <div
        ref={cord}
        aria-hidden="true"
        className="absolute left-0 top-0 w-[3px] -ml-[1.5px] origin-top pointer-events-none"
        style={{
          zIndex: 3,
          background: `linear-gradient(90deg, transparent, ${t.cord} 40%, ${t.cord} 60%, transparent)`,
          boxShadow: `0 0 12px ${t.glow}`,
        }}
      />

      {/* The question links to its own page. */}
      {item.href && (
        <Link
          to={item.href}
          aria-label={item.cta ?? item.question}
          className="absolute left-1/2 top-32 md:top-36 z-[4] h-44 md:h-56 w-[min(92%,640px)] -translate-x-1/2 rounded-3xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
        />
      )}

      {/* Persistent calls to action */}
      <div className="absolute inset-x-0 top-[318px] md:top-[372px] z-[5] flex flex-col items-center gap-3 px-4 pointer-events-none">
        <div className="flex flex-col sm:flex-row gap-3 pointer-events-auto">
          <Button asChild size="lg" variant="cta" className="w-full sm:w-auto">
            <Link to="/quote">
              Get a Quote <ArrowRight className="h-5 w-5" />
            </Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="w-full sm:w-auto bg-transparent border-white/60 text-white hover:bg-white/10 hover:text-white"
          >
            <Link to="/services">Our Services</Link>
          </Button>
        </div>
      </div>

      {/* The glossy tile. Grab it and throw it. */}
      <div
        ref={tile}
        role="img"
        aria-label="Logo tile hanging from a cord. Drag it to make it swing."
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className="absolute left-0 top-0 z-[6] cursor-grab active:cursor-grabbing touch-none will-change-transform"
        style={{ width: tileSize, height: tileSize, transformOrigin: '50% 0%' }}
      >
        {/* Hook where the cord ties on */}
        <div
          className="absolute left-1/2 -top-2 h-4 w-4 -translate-x-1/2 rounded-full"
          style={{ background: t.cord, boxShadow: `0 0 0 3px ${t.tileTo}` }}
        />
        {/* Thickness: a darker slab offset behind the face */}
        <div
          className="absolute inset-0 translate-y-2 rounded-[28%]"
          style={{ background: t.tileTo, filter: 'brightness(0.6)' }}
        />
        {/* Face */}
        <div
          className="absolute inset-0 grid place-items-center overflow-hidden rounded-[28%]"
          style={{
            background: `linear-gradient(150deg, ${t.tileFrom}, ${t.tileTo})`,
            color: t.logo,
            boxShadow: [
              'inset 0 3px 0 rgba(255,255,255,0.55)',
              'inset 0 -14px 24px rgba(0,0,0,0.28)',
              `0 36px 56px -12px ${t.glow}`,
              '0 14px 22px rgba(0,0,0,0.35)',
            ].join(', '),
          }}
        >
          {/* Gloss */}
          <div
            className="absolute inset-x-0 top-0 h-1/2 rounded-b-[60%]"
            style={{ background: 'linear-gradient(180deg, rgba(255,255,255,0.45), rgba(255,255,255,0.04))' }}
          />
          <Logo className="relative h-1/2 w-1/2 drop-shadow-[0_4px_6px_rgba(0,0,0,0.35)]" />
        </div>
      </div>

      {/* Hint */}
      <p
        className="absolute bottom-24 md:bottom-6 right-4 z-[5] hidden md:flex items-center gap-1.5 text-xs pointer-events-none"
        style={{ color: t.eyebrow }}
      >
        <Hand className="h-3.5 w-3.5" /> Grab the tile and throw it
      </p>
    </section>
  )
}
