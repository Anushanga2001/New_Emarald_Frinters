/**
 * Everything you would want to change on the swinging hero lives in this one file:
 * the words, the logo, the colours and the font.
 */
import { Ship } from 'lucide-react'
import type { ComponentType } from 'react'

export interface SwingItem {
  /** Shown on the side of the cord the tile has not swept yet. */
  question: string
  /** Revealed on the side the cord has already passed. */
  answer: string
  /** Optional page this question links to. */
  href?: string
  /** Label for the link (used by assistive tech). */
  cta?: string
}

export interface SwingTheme {
  /** CSS background of the hero. */
  background: string
  /** Colour of the question text. */
  question: string
  /** Colour of the answer text. */
  answer: string
  /** Cord colour. */
  cord: string
  /** Glossy tile: top and bottom colour of the gradient. */
  tileFrom: string
  tileTo: string
  /** Colour of the logo on the tile. */
  logo: string
  /** Soft glow / shadow colour under the tile. */
  glow: string
  /** Colour of the small label above the headline. */
  eyebrow: string
  /** Font stack for the headline. */
  font: string
}

const HEADING_FONT = '"Plus Jakarta Sans", Inter, ui-sans-serif, system-ui, sans-serif'

export const SWING_THEMES = {
  /** Deep navy harbour at night, emerald tile. Default, matches the brand. */
  harbour: {
    background:
      'radial-gradient(120% 80% at 50% 0%, hsl(220 55% 20%) 0%, hsl(220 60% 12%) 60%, hsl(220 65% 8%) 100%)',
    question: 'rgba(255,255,255,0.92)',
    answer: 'hsl(160 80% 58%)',
    cord: 'rgba(255,255,255,0.75)',
    tileFrom: 'hsl(160 80% 42%)',
    tileTo: 'hsl(165 90% 20%)',
    logo: '#ffffff',
    glow: 'hsl(160 84% 40% / 0.55)',
    eyebrow: 'rgba(255,255,255,0.7)',
    font: HEADING_FONT,
  },
  /** Light, paper-white, navy tile. */
  daylight: {
    background:
      'radial-gradient(120% 80% at 50% 0%, hsl(210 60% 97%) 0%, hsl(210 40% 94%) 100%)',
    question: 'hsl(222 47% 14%)',
    answer: 'hsl(160 84% 27%)',
    cord: 'hsl(222 30% 30%)',
    tileFrom: 'hsl(222 70% 34%)',
    tileTo: 'hsl(222 70% 14%)',
    logo: '#ffffff',
    glow: 'hsl(222 70% 30% / 0.4)',
    eyebrow: 'hsl(215 16% 38%)',
    font: HEADING_FONT,
  },
  /** Warm amber dusk over the port, for a friendlier feel. */
  sunset: {
    background:
      'radial-gradient(120% 80% at 50% 0%, hsl(24 90% 62%) 0%, hsl(8 70% 40%) 55%, hsl(260 45% 18%) 100%)',
    question: 'rgba(255,255,255,0.95)',
    answer: 'hsl(48 100% 75%)',
    cord: 'rgba(255,255,255,0.8)',
    tileFrom: 'hsl(48 100% 60%)',
    tileTo: 'hsl(28 95% 42%)',
    logo: 'hsl(222 47% 12%)',
    glow: 'hsl(40 100% 55% / 0.55)',
    eyebrow: 'rgba(255,255,255,0.8)',
    font: HEADING_FONT,
  },
} satisfies Record<string, SwingTheme>

export type SwingThemeName = keyof typeof SWING_THEMES

/** The logo drawn on the tile. Any component that accepts a className works. */
export const SWING_LOGO: ComponentType<{ className?: string }> = Ship

/** Which theme the home page uses. */
export const ACTIVE_SWING_THEME: SwingThemeName = 'harbour'

export const SWING_EYEBROW = 'Freight forwarding · Colombo, Sri Lanka'

/** Each swing of the tile brings the next question. */
export const SWING_ITEMS: SwingItem[] = [
  { question: 'Need to ship a container?', answer: 'We got you.', href: '/quote', cta: 'Get a quote' },
  { question: 'Stuck in customs?', answer: 'Cleared.', href: '/services', cta: 'See customs clearance' },
  { question: 'Cargo in a hurry?', answer: 'Fly it.', href: '/services', cta: 'See air freight' },
  { question: 'Where is my shipment?', answer: 'Right here.', href: '/customer/dashboard', cta: 'Track your shipments' },
  { question: 'Need somewhere to store it?', answer: 'Stored safe.', href: '/services', cta: 'See warehousing' },
  { question: 'Door to door in Sri Lanka?', answer: 'Delivered.', href: '/contact', cta: 'Talk to us' },
]

/** Questions for the About Us page. */
export const ABOUT_SWING_ITEMS: SwingItem[] = [
  { question: 'Who moves your cargo?', answer: 'We do.', href: '/contact', cta: 'Talk to us' },
  { question: 'Shipping since when?', answer: '2009.', href: '/services', cta: 'See our services' },
  { question: 'Who can you count on?', answer: 'Us. Always.', href: '/contact', cta: 'Talk to us' },
  { question: 'Ready to ship with us?', answer: "Let's go.", href: '/quote', cta: 'Get a quote' },
]
