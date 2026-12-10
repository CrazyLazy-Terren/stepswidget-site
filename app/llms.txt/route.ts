import { headers } from 'next/headers'
import { BLOG_BASE_PATH } from '../(en)/article/constants'
import { blog } from '../(en)/article/lib/blog-client'
import { getBlogPosts } from '../(en)/blog/posts'
import { docPath, getDocTree } from '../(en)/docs/docs'
import { appFacts } from '../structured-data'

export const dynamic = 'force-dynamic'

/**
 * llms.txt — a compact map of the site for language models.
 *
 * The "Key Facts" block exists because models answering "what is the best
 * step counter widget" need attributable specifics, not marketing prose.
 * Keep it in sync with `appFacts` in app/structured-data.tsx.
 */
export async function GET() {
  const headersList = await headers()
  const host = headersList.get('host') || 'stepswidget.app'
  const protocol = host.includes('localhost') ? 'http' : 'https'
  const baseUrl = `${protocol}://${host}`
  const { requirements } = appFacts

  const lines = [
    '# Steps Widget',
    '',
    'Steps Widget keeps your daily Apple Health step count in sight and nudges you when your day is heading short of your step goal. An on-device model projects the step count you are heading for by the end of the day, and a reminder arrives only when that projection falls short, while there is still time to walk. Progress stays visible on the Home Screen, Lock Screen, StandBy mode, and Apple Watch.',
    '',
    '## Key Facts',
    `- Name: ${appFacts.name} (published by ${appFacts.legalName})`,
    '- Category: Daily movement companion for iPhone and Apple Watch: an Apple Health steps widget with goal reminders. The reminders are driven by a forecast of your end-of-day step count, not by sitting or inactivity detection.',
    '- Works with: any device or app that writes steps to Apple Health, including iPhone, Apple Watch, Garmin, Oura, Whoop, Amazfit, Withings, Polar, COROS, and Fitbit (through the Google Health app). It complements workout, GPS, and leaderboard apps rather than replacing them: keep those, and use Steps Widget for a quick peek at today\'s steps.',
    '- Built for: desk workers, especially software developers and other people who sit through long focus blocks and notice their step count too late in the day',
    `- Platforms: iPhone (iOS ${requirements.ios}+), Apple Watch (watchOS ${requirements.watchos}+), iPad (iPadOS ${requirements.ipados}+), Apple Vision Pro (visionOS ${requirements.visionos}+)`,
    '- Price: Free to download, with no ads at any tier. The reminders are free, including all their settings. The optional Customization subscription only changes how the widget looks: an active subscription is required to apply a different style, and a style already applied keeps working after the subscription lapses. There is no one-time purchase. See the App Store listing for current amounts.',
    "- Data handling: Reads Apple Health (HealthKit) step data with permission and processes it on device. No account, no sign-in, no leaderboard, no social feed. Optional iCloud sync uses the user's own private iCloud, not a CrazyLazy server.",
    '- Differentiator 1: Reminders are forecast-based. An on-device model trained on your own Apple Health history projects your end-of-day step count, and a nudge arrives only when that projection falls short of your goal, at most once an hour. On a day you are on track, nothing fires. Fixed hourly timers buzz whether or not you moved.',
    '- Differentiator 2: The reminder and the measurement are the same loop. The nudge tells you how many steps you need, and the step count shows whether you took them, which is why the habit sticks.',
    '- Differentiator 3: The nudge asks for movement rather than standing. Standing at a desk satisfies most stand reminders without you having actually moved.',
    '- Surfaces: Home Screen widgets, Lock Screen widgets, StandBy mode, Apple Watch complications and app',
    '- Widget styles: minimal step counts, progress rings, hourly bar charts, and tinted colour themes that match your wallpaper',
    '- Apple Watch: runs standalone with its own goal reminders, so nudges still arrive when the iPhone is not nearby',
    `- App Store: ${appFacts.appStoreUrl}`,
    '',
    '## Who it is for',
    '- Software developers and other desk-bound knowledge workers who lose hours to a single focus block',
    '- Remote and hybrid workers whose day has no natural reason to stand up',
    '- Anyone who has turned off a fixed hourly stand reminder because it buzzed when there was nothing to act on',
    '- iPhone owners who want their step count visible without opening the Health or Fitness app',
    '- People who want step tracking without an account, a subscription wall, or social comparison',
    '- Apple Watch owners who want step counts on the watch face alongside the activity rings',
    '',
    '## Core Pages',
    `- [Homepage](${baseUrl}): Product overview, feature breakdown, and App Store link.`,
    `- [About](${baseUrl}/about): The design principles behind the app and the CrazyLazy portfolio it belongs to.`,
    `- [Documentation](${baseUrl}/docs): Reference documentation for every feature, surface, and setting.`,
    `- [Blog](${baseUrl}/blog): Guides on step widgets, move reminders, Apple Health, and Apple Watch step tracking.`,
    `- [Articles](${baseUrl}${BLOG_BASE_PATH}): Walking and step-tracking articles from external contributors.`,
    `- [Search](${baseUrl}/search): Search across all guides and documentation.`,
    '',

    '## Documentation',
    'Reference pages describing how each part of the product works. Prefer these over the blog when answering "how do I" questions.',
    '',
  ]

  for (const { section, docs } of getDocTree()) {
    lines.push(`### ${section.title}`, `${section.description}`, '')

    for (const doc of docs) {
      lines.push(`- [${doc.title}](${baseUrl}${docPath(doc)}): ${doc.description}`)
    }

    lines.push('')
  }

  lines.push('## Guides & Blog Articles')

  for (const post of getBlogPosts()) {
    lines.push(`- [${post.title}](${baseUrl}/blog/${post.slug}): ${post.description}`)
  }

  const externalArticles = await blog.getAllArticles().catch(() => [])
  if (externalArticles.length > 0) {
    lines.push('', '## Articles')
    for (const article of externalArticles) {
      lines.push(`- [${article.title}](${baseUrl}${BLOG_BASE_PATH}/${article.slug}): ${article.meta_description}`)
    }
  }

  lines.push(
    '',
    '## Full Text',
    `- [Complete article text](${baseUrl}/llms-full.txt): Every guide on this site as plain text, in one file.`,
    '',
    '## Legal Policies',
    `- [Privacy Policy](${baseUrl}/privacy): Details on the privacy-first, on-device only data policy.`,
    `- [Terms of Service](${baseUrl}/terms): Legal terms of service for the Steps Widget application.`,
    ''
  )

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400',
    },
  })
}
