import { ArrowLink } from './arrow'
import { IPhoneMockup } from './iphone-mockup'

// The two screens of the Custom Styles section: choosing a style, then making one from a photo.
const styleScreens = [
  {
    src: '/assets/style-picker.webp',
    alt: 'Style picker: a live 8,072-step widget preview above rows of solid, two-tone, ring and striped colour styles',
    title: 'Pick a style',
    description: 'Swipe through the widget layouts and tap a colour. The preview updates live, so you see the widget before it lands on your Home Screen.',
    href: '/docs/widgets/widget-gallery',
    linkLabel: 'Every widget style',
  },
  {
    src: '/assets/style-editor-dark.webp',
    alt: 'Photo style editor: a mountain photo behind an 8,072-step widget, with Tone, Blur and Foreground controls',
    title: 'Make one from a photo',
    description:
      'Put the picture itself behind your step count, or lift its colours onto the widget. Then set tone, blur and foreground until the numbers read clearly.',
    href: '/docs/widgets/photo-styles',
    linkLabel: 'Styles from a photo',
  },
]

/**
 * The Custom Styles screens, each in an iPhone with a caption. Shared by the
 * home page and the Christmas landing page; the caller sets the grid with
 * `className`. Text takes the site tokens (--text-strong, --text-muted,
 * --accent-color), so a page with its own palette sets those around it.
 */
export function StyleScreens({ className = '', sizes = '(max-width: 640px) 80vw, 320px' }: { className?: string; sizes?: string }) {
  return (
    <div className={className}>
      {styleScreens.map((screen) => (
        <figure key={screen.src} className="flex flex-col items-center">
          <IPhoneMockup src={screen.src} alt={screen.alt} className="w-full max-w-80" sizes={sizes} />
          <figcaption className="mt-8 max-w-80">
            <p className="font-semibold text-[var(--text-strong)]">{screen.title}</p>
            <p className="mt-2 leading-7 text-[var(--text-muted)]">{screen.description}</p>
            <ArrowLink href={screen.href} className="mt-4 text-sm font-medium text-[var(--accent-color)] transition hover:opacity-80">
              {screen.linkLabel}
            </ArrowLink>
          </figcaption>
        </figure>
      ))}
    </div>
  )
}
