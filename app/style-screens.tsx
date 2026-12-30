import { ArrowLink } from './arrow'
import { IPhoneMockup } from './iphone-mockup'

// The two screens of the Custom Styles section: choosing a style, then making one from a photo.
const styleScreens = [
  {
    src: '/assets/style-picker.webp',
    alt: 'Style picker: a live 8,072-step widget preview above rows of solid, two-tone, ring and striped colour styles',
    title: 'See It Before It Hits Your Screen',
    description: 'Try different layouts and colors with a live preview, so you know it fits your Home Screen before you add it.',
    href: '/docs/widgets/widget-gallery',
    linkLabel: 'Every widget style',
  },
  {
    src: '/assets/style-editor-dark.webp',
    alt: 'Photo style editor: a mountain photo behind an 8,072-step widget, with Tone, Blur and Foreground controls',
    title: 'Start From Any Photo',
    description:
      'Put a favorite photo behind your steps, or lift its colors onto the widget — tuned so the numbers stay easy to read.',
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
