import type { Metadata, Viewport } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { headers } from 'next/headers'
import { userAgent } from 'next/server'
import QRCode from 'qrcode'
import frame from '../../../../public/assets/iPhone 18 Pro Max - Black - Portrait.webp'
import { AppStoreButton } from '../../../app-store-button'
import { StyleScreens } from '../../../style-screens'
import { defaultOgImages, siteName } from '../../../shared-metadata'
import { JsonLd, absoluteUrl, applicationSchema, breadcrumbSchema, organizationSchema, webPageSchema, websiteSchema } from '../../../structured-data'
import styles from './christmas.module.css'
import { Section } from './section'

/**
 * Christmas campaign landing page, `/landing/christmas`.
 *
 * Written for a phone first: most visitors arrive from a social post or an ad
 * on their iPhone. Phones get the page on its own (PhonePage); anything else
 * gets the same sections inside an iPhone frame (FramedPage), so it still
 * reads as a phone page.
 */

const path = '/landing/christmas'
const title = 'Christmas & New Year Step Counter Widget | Steps Widget'
const description =
  'Stay active this Christmas with a festive iPhone step counter widget. Share Apple Health steps with family, get gentle nudges & start a New Year walking plan.'
const shareTitle = 'Walk Off the Feast: Christmas Step Counter Widget for iPhone'

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    'Christmas step counter widget',
    'Christmas iPhone widget',
    'festive Home Screen widgets iPhone',
    'holiday walking challenge app',
    'stay active over Christmas',
    'walk off Christmas dinner',
    'share steps with family iPhone',
    'private step sharing app',
    'holiday step tracker iPhone',
    'New Year walking plan app',
    'New Year step goal tracker',
    'daily step goal resolution 2027',
    'Apple Health steps widget',
    'iPhone step counter widget',
    'Apple Watch step tracker',
    'Lock Screen steps widget',
    'gentle walk reminder iPhone',
  ],
  alternates: { canonical: path },
  openGraph: { title: shareTitle, description, url: path, siteName, type: 'website', locale: 'en_US', images: defaultOgImages },
  twitter: { card: 'summary_large_image', title: shareTitle, description, images: defaultOgImages },
}

export const viewport: Viewport = {
  // Safari on iOS 26 ignores this; Chrome on Android still tints its toolbar with it.
  themeColor: '#0b1915',
  // Draw under the status bar and Safari's toolbar on iPhone; the content pads
  // itself back by the safe-area insets (see .content).
  viewportFit: 'cover',
}

// Separate campaign token so installs from this page show up on their own in App Store Connect.
const christmasAppStoreUrl = 'https://apps.apple.com/app/apple-store/id6756297788?pt=120739140&ct=christmas-2026&mt=8'
// Its own token too, so scans from a desktop screen can be told apart from taps on a phone.
const christmasQrUrl = 'https://apps.apple.com/app/apple-store/id6756297788?pt=120739140&ct=christmas-2026-qr&mt=8'

const walkWithMeSteps = [
  { name: 'Make your card', body: 'Your name and a photo, an emoji or your initials. It’s how family recognise you.' },
  { name: 'Swap cards', body: 'Together at the table? Tap See Who’s Nearby. Miles apart? Send your card in Messages.' },
  { name: 'Add Side by Side', body: 'Put the two of you on your Home Screen, in colours you pick for each person.' },
]

const walkWithMeDetails = [
  { name: 'Across time zones', body: 'Each chart follows its owner’s own day, so family abroad lines up hour for hour.' },
  { name: 'Where you are', body: 'Set your state to Home, Park, or your own, like “At Grandma’s”. They see it by your name.' },
  { name: 'Only when you both say yes', body: 'Sealed on your iPhones. The server only delivers updates and never sees your steps.' },
]

/**
 * The green-and-red style on all six widgets, shown in Dark Mode in the hero.
 * Swap a widget by changing its `key`: any style in the
 * app's export (.widget-export/) works once its WebPs are in
 * public/assets/marketing/christmas/.
 *
 * Kept out of public/assets/widgets/ on purpose: the wall scripts
 * (`pnpm widgets:pick` / `widgets:auto`) delete anything there that isn't on
 * the home page wall.
 */
type Scheme = 'light' | 'dark'

const christmasWidgets: { key: string; name: string; heroScheme?: Scheme }[] = [
  { key: 'complete-14', name: 'Steps Ring' },
  { key: 'complete2-13', name: 'Steps Timeline' },
  { key: 'complete3-11', name: 'Goal Progress' },
  // The hero's bottom row is in Light Mode, the top row in Dark.
  { key: 'simple-14', name: 'Steps Minimal', heroScheme: 'light' },
  { key: 'simpletext-11', name: 'Steps Prompt', heroScheme: 'light' },
  { key: 'goalplan-11', name: 'Walking Plan', heroScheme: 'light' },
]

const widgetTile = (key: string, scheme: Scheme) => `/assets/marketing/christmas/${key}-${scheme}.webp`

const holidayWalks = [
  { name: 'After dinner', body: 'Fifteen minutes before dessert.' },
  { name: 'The lights tour', body: 'Go and see the decorations properly.' },
  { name: 'The early one', body: 'Out before anyone else is up.' },
  { name: 'The day after', body: 'Fresh air with whoever’s still around.' },
  { name: 'New Year’s Eve', body: 'One slow lap to close the year.' },
]

/**
 * The worked example from the Walking Plan doc (docs/getting-started/
 * walking-plan): 5,000 steps a day, aged 40, "Live a longer, healthier life"
 * sets 8,000. Five stages of 500, then the target; five hit days per stage.
 */
const planSteps = [5000, 5500, 6000, 6500, 7000, 7500, 8000]

export default async function ChristmasPage() {
  // Phones get the page itself; everything else (desktop, iPad) gets it drawn inside an iPhone frame.
  const { device } = userAgent({ headers: await headers() })
  const url = absoluteUrl(path)

  return (
    <>
      <JsonLd
        id="schema-landing-christmas"
        data={[
          organizationSchema(),
          websiteSchema(),
          applicationSchema(),
          webPageSchema({ url, name: title, description }),
          breadcrumbSchema(
            [
              { name: 'Home', path: '/' },
              { name: 'Christmas', path },
            ],
            `${url}#breadcrumb`
          ),
        ]}
      />
      {device.type === 'mobile' ? <PhonePage /> : <FramedPage />}
    </>
  )
}

/** The page on a phone: full screen, under the status bar and Safari's toolbar. */
function PhonePage() {
  return (
    <main className={`${styles.stage} ${styles.screen} ${styles.phone}`}>
      {/* Snow falls behind the whole page and stays put while it scrolls. */}
      <div className={styles.snow} aria-hidden="true" />
      <div className={styles.content}>
        <PageContent framed={false} />
      </div>
    </main>
  )
}

/** The page on a big screen: inside an iPhone frame, with a QR code beside it to send visitors to their phone. */
async function FramedPage() {
  const qrSvg = await QRCode.toString(christmasQrUrl, {
    type: 'svg',
    margin: 0,
    errorCorrectionLevel: 'M',
    color: { dark: '#0b1915', light: '#00000000' },
  })

  return (
    <main className={`${styles.stage} ${styles.desk}`}>
      <aside className={styles.aside}>
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--x-gold)]">Christmas 2026</p>
        <p className="text-[28px] font-semibold leading-tight tracking-tight xl:text-3xl">Made for the phone in your pocket.</p>
        <div className="flex items-center gap-4">
          <div
            className="size-[132px] shrink-0 rounded-md bg-[var(--x-text)] p-3 shadow-[0_18px_40px_-16px_rgb(0_0_0/0.7)] [&>svg]:size-full"
            role="img"
            aria-label="QR code to download Steps Widget on the App Store"
            dangerouslySetInnerHTML={{ __html: qrSvg }}
          />
          <p className="text-[15px] leading-6 text-[var(--x-muted)]">Point your iPhone camera here to get Steps Widget.</p>
        </div>
      </aside>

      <div className={styles.device}>
        <div className={`${styles.screen} ${styles.framedScreen}`}>
          <StatusBar />
          {/* Pinned between the status bar and the home bar; the page scrolls over it. */}
          <div className={`${styles.snow} ${styles.framedSnow}`} aria-hidden="true" />
          <div className={styles.framedContent}>
            <PageContent framed />
          </div>
          <div className={styles.homeBar} aria-hidden="true">
            <span className={styles.homeIndicator} />
          </div>
        </div>

        <Image src={frame} alt="" fill sizes="480px" draggable={false} className={styles.frame} />
      </div>
    </main>
  )
}

/** Every section of the page, shared by both layouts. `framed` only tunes image sizes. */
function PageContent({ framed }: { framed: boolean }) {
  return (
    <>
      <Section
        variant="hero"
        eyebrow={
          <p className="inline-flex items-center gap-2 rounded-full border border-[color:var(--x-card-border)] bg-[var(--x-card)] px-3 py-1 text-[13px] font-medium text-[var(--x-gold)]">
            <Star className="size-3.5" />
            Christmas 2026
          </p>
        }
        title={
          <>
            Walk off <span className="text-[var(--x-red)]">the feast.</span>
          </>
        }
        intro="The holidays scramble every routine. Steps Widget keeps today’s steps, straight from Apple Health, on your Home Screen, and nudges you only when your goal is about to slip.">
        <div className="mt-7 flex flex-col items-start gap-3">
          <AppStoreButton href={christmasAppStoreUrl} />
          <p className="text-[13px] text-[var(--x-subtle)]">Free on iPhone · No account needed</p>
        </div>

        <div className="mt-10 grid grid-cols-3 gap-2.5">
          {christmasWidgets.map((widget, index) => (
            <Image
              key={widget.key}
              src={widgetTile(widget.key, widget.heroScheme ?? 'dark')}
              alt={`Christmas ${widget.name} iPhone step counter widget in festive green and ${widget.heroScheme === 'light' ? 'red' : 'cream, Dark Mode'}: 8,072 steps`}
              width={504}
              height={504}
              sizes={framed ? '130px' : '32vw'}
              priority={index < 3}
              className={`aspect-square w-full ${index % 3 === 1 ? '-translate-y-3' : 'translate-y-1'}`}
            />
          ))}
        </div>
      </Section>

      <Section
        variant="feature"
        eyebrow={
          <p className="inline-flex items-center gap-2 rounded-full bg-[var(--x-red)] px-3 py-1 text-[12px] font-semibold uppercase tracking-[0.12em] text-white">
            New · Walk with me
          </p>
        }
        title="Far apart this Christmas? Walk together anyway."
        intro="Swap cards with the people you love and see each other’s day, hour by hour, right on your Home Screen. Mum’s after-lunch stroll, your brother’s walk to the station, all in one glance."
        backdrop={
          <div className="absolute inset-x-0 top-0 h-full bg-[radial-gradient(90%_55%_at_50%_30%,rgb(229_64_79/0.22),transparent_70%)]" aria-hidden="true" />
        }>
        <figure className="mt-7">
          <Image
            src="/assets/walk-with-me/side-by-side-card-light.webp"
            alt="Side by Side family step sharing widget on iPhone: you at 9,250 steps and a friend at 8,350, with both days charted hour by hour"
            width={1092}
            height={495}
            sizes={framed ? '360px' : '90vw'}
            className="w-full"
          />
          <figcaption className="mt-4 text-center text-[13px] text-[var(--x-subtle)]">The Side by Side step-sharing widget</figcaption>
        </figure>

        <ol className="mt-8 flex flex-col gap-5">
          {walkWithMeSteps.map((step, index) => (
            <li key={step.name} className="grid grid-cols-[auto_1fr] gap-x-4">
              <span className="flex size-8 items-center justify-center rounded-full border border-[color:var(--x-gold)] text-[14px] font-bold text-[var(--x-gold)]">
                {index + 1}
              </span>
              <div>
                <p className="text-[16px] font-semibold">{step.name}</p>
                <p className="mt-1 text-[14px] leading-[1.45] text-[var(--x-muted)]">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>

        <ul className="mt-8 flex flex-col gap-2">
          {walkWithMeDetails.map((detail) => (
            <li key={detail.name} className="rounded-2xl border border-[color:var(--x-card-border)] bg-[var(--x-card)] p-4">
              <p className="text-[15px] font-semibold">{detail.name}</p>
              <p className="mt-1 text-[14px] leading-[1.45] text-[var(--x-muted)]">{detail.body}</p>
            </li>
          ))}
        </ul>

        <p className="mt-6 text-[15px] font-medium">No leaderboard, no streak to protect. Just company.</p>
        <Link href="/docs/sharing/walk-with-a-friend" className="mt-3 inline-block text-[15px] font-medium text-[var(--x-gold)]">
          How Walk with Me works →
        </Link>
      </Section>

      <Section
        eyebrow="At a glance"
        title="Your steps, where you already look."
        intro="Your iPhone and Apple Watch are already counting. Steps Widget puts that number on your Home Screen, Lock Screen, Apple Watch and Mac, so one glance between courses tells you where the day stands. No app to open.">
        <ul className="mt-6 grid grid-cols-2 gap-2 text-[14px]">
          {['Home Screen', 'Lock Screen', 'Apple Watch', 'Mac'].map((surface) => (
            <li key={surface} className="flex items-center gap-2 rounded-2xl border border-[color:var(--x-card-border)] bg-[var(--x-card)] px-3.5 py-3">
              <span className="size-1.5 rounded-full bg-[var(--x-green)]" aria-hidden="true" />
              {surface}
            </li>
          ))}
        </ul>
      </Section>

      <Section
        eyebrow="Gentle nudges"
        title="A nudge only when today is slipping."
        intro="The app forecasts where your day will end up from how you usually move. If that falls short of your goal, you hear about it while there’s still time for a walk. On track? It stays quiet, even on Christmas Day.">
        <Notification title="Let’s walk" body="3,928 steps to go, 4h left — that’s a walk, not a workout." />
        <p className="mt-4 text-[13px] text-[var(--x-subtle)]">Reminders are free, and worked out on your device.</p>
      </Section>

      <Section
        eyebrow="Walking Plan"
        title="A New Year’s resolution that climbs gently."
        intro="Pick what you’re walking for and the app sets a target, then splits the climb into small stages. Hit a stage on five days, in a row or not, and your daily goal steps up.">
        <div className="mt-7 rounded-[24px] border border-[color:var(--x-card-border)] bg-[var(--x-card)] p-5">
          <div className="flex h-28 items-end gap-1.5" role="img" aria-label="Plan from 5,000 to 8,000 steps: five stages of 500, then the target">
            {planSteps.map((steps, index) => {
              const isBase = index === 0
              const isTarget = index === planSteps.length - 1
              return (
                <div
                  key={steps}
                  className={`flex-1 rounded-t-md ${isTarget ? 'bg-[var(--x-red)]' : isBase ? 'bg-white/15' : 'bg-[var(--x-green)]'}`}
                  style={{ height: `${((steps - 4000) / 4000) * 100}%` }}
                />
              )
            })}
          </div>
          <div className="mt-2 flex gap-1.5 text-center text-[11px] text-[var(--x-subtle)]" aria-hidden="true">
            {planSteps.map((steps) => (
              <span key={steps} className="flex-1">
                {steps / 1000}k
              </span>
            ))}
          </div>
          <p className="mt-4 text-[13px] leading-[1.45] text-[var(--x-muted)]">Walking 5,000 a day, aiming for 8,000: five stages, at least 25 days.</p>
        </div>

        <div className="mt-3 grid grid-cols-[auto_1fr] items-center gap-4 rounded-[24px] border border-[color:var(--x-card-border)] bg-[var(--x-card)] p-4">
          <Image
            src={widgetTile('goalplan-11', 'light')}
            alt="New Year Walking Plan iPhone step widget in Christmas green and red: 8,072 steps"
            width={504}
            height={504}
            sizes="96px"
            className="size-24"
          />
          <div>
            <p className="text-[16px] font-semibold">Christmas Day off? Use a skip day.</p>
            <p className="mt-1 text-[14px] leading-[1.45] text-[var(--x-muted)]">Every plan starts with two. Three hit days in a row earn one back.</p>
          </div>
        </div>

        <p className="mt-4 text-[14px] leading-[1.5] text-[var(--x-muted)]">
          Hold your target for 66 days and the plan marks it a habit.{' '}
          <Link href="/docs/getting-started/walking-plan" className="font-medium text-[var(--x-gold)]">
            How the plan works →
          </Link>
        </p>
      </Section>

      <Section eyebrow="Five easy walks" title="Little walks, all season.">
        <ol className="mt-5 divide-y divide-[color:var(--x-card-border)]">
          {holidayWalks.map((walk, index) => (
            <li key={walk.name} className="flex items-baseline gap-3 py-3 text-[15px] leading-[1.45]">
              <span className="w-4 shrink-0 font-semibold text-[var(--x-red)]">{index + 1}</span>
              <p className="text-[var(--x-muted)]">
                <span className="font-semibold text-[var(--x-text)]">{walk.name}.</span> {walk.body}
              </p>
            </li>
          ))}
        </ol>
      </Section>

      <Section
        eyebrow="Custom styles"
        title="Dress your Home Screen for the season."
        intro="Evergreen and cranberry is just one look. Every widget comes in dozens of styles, in Light and Dark Mode, or with a favourite photo behind your step count. A style you apply stays on your widget, even if you stop subscribing.">
        {/* The home page's screens; .siteTokens gives their captions this page's colours. */}
        <StyleScreens className={`${styles.siteTokens} mt-8 grid gap-12`} sizes={framed ? '320px' : '80vw'} />
      </Section>

      <Section
        variant="feature"
        align="center"
        padding="px-6 pt-12 pb-16"
        eyebrow={<Star className="size-7 text-[var(--x-gold)]" />}
        title="Start January already moving."
        intro="Free to download. Works with the steps your iPhone and Apple Watch already count.">
        <AppStoreButton href={christmasAppStoreUrl} className="mt-7" />
      </Section>

      <footer className="border-t border-[color:var(--x-card-border)] px-6 pb-10 pt-6 text-[13px] text-[var(--x-subtle)]">
        <nav className="flex flex-wrap gap-x-5 gap-y-2">
          <Link href="/" className="hover:text-[var(--x-text)]">
            Steps Widget
          </Link>
          <Link href="/tools/step-goal-calculator" className="hover:text-[var(--x-text)]">
            Step goal calculator
          </Link>
          <Link href="/blog" className="hover:text-[var(--x-text)]">
            Blog
          </Link>
          <Link href="/docs" className="hover:text-[var(--x-text)]">
            Help
          </Link>
          <Link href="/privacy" className="hover:text-[var(--x-text)]">
            Privacy
          </Link>
        </nav>
      </footer>
    </>
  )
}

/** A Lock Screen notification, drawn for this page's dark ground. */
function Notification({ title, body }: { title: string; body: string }) {
  return (
    <div className="relative mt-7 pb-3" role="img" aria-label={`Notification from Steps Widget, now: ${title}. ${body}`}>
      {/* The notification stacked behind: a full card the size of the front one, dropped down and narrower, as iOS stacks them. */}
      <div className={`${styles.glassEffect} absolute inset-x-4 bottom-0 top-3 rounded-[20px] opacity-60`} aria-hidden="true" />
      <div className={`${styles.glassEffect} relative flex items-center gap-3 rounded-[22px] p-3.5 text-[var(--x-text)]`} aria-hidden="true">
        <Image src="/assets/stepswidget-icon.png" alt="" width={80} height={80} className="size-10 shrink-0 rounded-[10px]" />
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-3">
            <p className="truncate text-[15px] font-semibold leading-5">{title}</p>
            <p className="shrink-0 text-[13px] leading-5 text-white/55">now</p>
          </div>
          <p className="mt-0.5 text-[15px] leading-5 text-white/85">{body}</p>
        </div>
      </div>
    </div>
  )
}

/** The iOS status bar drawn inside the frame. */
function StatusBar() {
  return (
    <div className={styles.statusBar} aria-hidden="true">
      <span>9:41</span>
      <span className="flex items-center gap-[1.2cqw]">
        <svg viewBox="0 0 18 12" className="h-[2.6cqw]" fill="currentColor">
          <rect x="0" y="8" width="3" height="4" rx="1" />
          <rect x="5" y="5.5" width="3" height="6.5" rx="1" />
          <rect x="10" y="3" width="3" height="9" rx="1" />
          <rect x="15" y="0" width="3" height="12" rx="1" />
        </svg>
        <svg viewBox="0 0 16 12" className="h-[2.6cqw]" fill="currentColor">
          <path d="M8 2.4c2.3 0 4.4.9 6 2.4l1.2-1.3A10.4 10.4 0 0 0 8 .6 10.4 10.4 0 0 0 .8 3.5L2 4.8a8.6 8.6 0 0 1 6-2.4Zm0 3.6c1.3 0 2.5.5 3.4 1.3l1.2-1.3A6.7 6.7 0 0 0 8 4.2c-1.8 0-3.4.7-4.6 1.8l1.2 1.3C5.5 6.5 6.7 6 8 6Zm0 3.6c.4 0 .8.2 1.1.4L8 11.4 6.9 10c.3-.2.7-.4 1.1-.4Z" />
        </svg>
        <svg viewBox="0 0 27 12" className="h-[2.6cqw]" fill="none">
          <rect x="0.5" y="0.5" width="23" height="11" rx="3.5" stroke="currentColor" opacity="0.4" />
          <rect x="2" y="2" width="20" height="8" rx="2" fill="currentColor" />
          <path d="M25 4v4c.8-.3 1.3-1.1 1.3-2s-.5-1.7-1.3-2Z" fill="currentColor" opacity="0.4" />
        </svg>
      </span>
    </div>
  )
}

function Star({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M12 2.5l2.6 6.3 6.8.5-5.2 4.4 1.6 6.6L12 16.8l-5.8 3.5 1.6-6.6-5.2-4.4 6.8-.5L12 2.5Z" />
    </svg>
  )
}
