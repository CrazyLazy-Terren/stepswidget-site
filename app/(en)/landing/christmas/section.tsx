import type { ReactNode } from 'react'

/**
 * The layout every section of the Christmas page shares: padding, then an
 * eyebrow, a heading and an intro, then the section's own content. Change the
 * look of all sections here.
 *
 * - `hero`: the page's h1, biggest type.
 * - `feature`: a section that leads (Walk with Me, the closing call to action).
 * - `default`: everything else.
 */
type Variant = 'hero' | 'feature' | 'default'

const variants: Record<Variant, { padding: string; eyebrowGap: string; title: string; intro: string }> = {
  hero: {
    padding: 'px-6 pt-10 pb-12',
    eyebrowGap: 'mt-5',
    title: 'text-[44px] leading-[1.02] tracking-[-0.03em]',
    intro: 'text-[17px] leading-[1.5]',
  },
  feature: {
    padding: 'px-6 py-12',
    eyebrowGap: 'mt-4',
    title: 'text-[34px] leading-[1.05] tracking-[-0.03em]',
    intro: 'text-[16px] leading-[1.55]',
  },
  default: {
    padding: 'px-6 py-12',
    eyebrowGap: 'mt-3',
    title: 'text-[30px] leading-[1.1] tracking-[-0.02em]',
    intro: 'text-[16px] leading-[1.55]',
  },
}

type SectionProps = {
  /** A plain label (string), or a badge or icon of the section's own. */
  eyebrow?: ReactNode
  title: ReactNode
  intro?: ReactNode
  variant?: Variant
  align?: 'start' | 'center'
  /** Overrides the variant's padding, e.g. extra room after the last section. */
  padding?: string
  /** Decoration behind the whole section, such as a glow. */
  backdrop?: ReactNode
  children?: ReactNode
}

export function Section({ eyebrow, title, intro, variant = 'default', align = 'start', padding, backdrop, children }: SectionProps) {
  const style = variants[variant]
  const Heading = variant === 'hero' ? 'h1' : 'h2'
  const centered = align === 'center'

  return (
    <section className={`relative ${padding ?? style.padding} ${centered ? 'text-center' : ''}`}>
      {backdrop}
      <div className={`relative ${centered ? 'flex flex-col items-center' : ''}`}>
        {typeof eyebrow === 'string' ? <SectionLabel>{eyebrow}</SectionLabel> : eyebrow}
        <Heading className={`${eyebrow ? style.eyebrowGap : ''} font-bold ${style.title}`}>{title}</Heading>
        {intro && <p className={`my-8 text-[var(--x-muted)] ${style.intro}`}>{intro}</p>}
        {children}
      </div>
    </section>
  )
}

function SectionLabel({ children }: { children: ReactNode }) {
  return <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-[var(--x-gold)]">{children}</p>
}
