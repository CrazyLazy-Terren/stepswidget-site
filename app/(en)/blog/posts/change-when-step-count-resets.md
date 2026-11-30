---
image: /assets/blog-change-when-step-count-resets.webp
slug: change-when-step-count-resets
category: Behind the App
title: 'Can I Change When My Step Count Resets on iPhone?'
metaTitle: 'Change When Your iPhone Step Count Resets | Steps Widget'
description: iPhone and Apple Watch reset your step count at midnight, and Apple Health has no setting to change it. Here's how Start of Day mode move the reset.
date: '2026-11-30'
updated: '2026-11-30'
keywords:
  - change when step count resets iphone
  - what time do steps reset on iphone
  - when does apple health reset steps
  - when do apple watch steps reset
  - steps reset at midnight
  - change start of day apple health
  - do steps after midnight count for the next day
  - rolling 24 hour step count
  - night shift step tracking iphone
---

Not in Apple Health. Your iPhone and Apple Watch always count steps from midnight to midnight, local time, and Health has no setting to move that. Steps Widget has two: **Start of Day** moves the reset up to eight hours past midnight, and **Last 24-Hour** replaces the calendar day with a rolling window that always ends now. Neither one touches Health data. They only change which slice of it the app reads.

Both settings came from the same complaint. People who go to bed at 1 AM were watching their evening walk land in the wrong day. This post covers how each setting works, and what I had to decide about the forecast that drives the app's reminders, because a forecast needs to know where the day ends.

**At a glance**

|                    | Default              | Start of Day                                    | Last 24-Hour             |
| :----------------- | :------------------- | :---------------------------------------------- | :----------------------- |
| Window             | Midnight to midnight | Your chosen hour to the same hour tomorrow      | The 24 hours ending now  |
| Resets             | At midnight          | At 12:00–8:00 AM, your pick                     | Never. It rolls.         |
| Compared against   | Yesterday            | Yesterday, on the same boundary                 | The 24 hours before that |
| Forecast reminders | Yes                  | Yes, and the reminder hours slide with your day | No                       |

## When does my step count reset on iPhone and Apple Watch?

At midnight, local time. Apple Health groups steps by calendar day, and a calendar day starts at midnight. For most people that is fine, because they are asleep at midnight and nothing gets split.

It goes wrong if you are often up late. Say you walk home from a friend's place at 12:40 AM. To Health, that walk belongs to a brand-new day. Your ring for the day you were actually living closes one walk short, and the next day starts with steps you took before you slept. Nothing is wrong with the count. The boundary just sits in the middle of your evening.

## How does Start of Day work?

**Settings › Start of Day** moves the boundary to any hour from 12:00 AM to 8:00 AM. The picker shows real times in your locale, and one line under it explains the trade: _"Steps before this time count toward yesterday."_

Pick 3:00 AM and the 12:40 AM walk counts toward the day that began the previous morning. Your count resets at 3 AM instead of midnight.

The new boundary applies everywhere the app has a "today":

- **Widgets and the goal ring** fill up and reset on your boundary.
- **The comparison to yesterday** uses the same boundary, so you compare like with like.
- **Goal reminders** slide their hours along with your day (more on that below).

I capped it at eight hours because past that point the setting stops describing a late night and starts describing a different schedule. That schedule is what Last 24-Hour is for.

## What happens to the step forecast when my day starts at 3 AM?

The forecast still learns your habits in clock hours. The only thing Start of Day moves is where the forecast stops adding.

Some background first. The app's goal reminders don't fire on a timer. A small model on your iPhone learns how your steps usually spread across the hours, then projects your end-of-day total: the steps you have now, plus what it expects from each hour that is left. If that projection falls short of your goal, you get a nudge. [How goal reminders work](https://stepswidget.app/docs/goal-reminders/how-goal-reminders-work) covers the details.

When I added Start of Day, I had two options:

1. **Re-index everything to "hours into your day."** Hour 0 would be your Start of Day, and the model would learn from that.
2. **Keep the model on the clock and move only the finish line.**

I went with the second option. Your habits are tied to the clock and the week, not to an arbitrary boundary you picked in Settings. Your 1 AM walk home is a 1 AM thing whether you call it "late tonight" or "early tomorrow." Keeping the model on clock time means changing the setting doesn't throw away anything it has learned. With a 3 AM start, the projection sums the expected steps for every hour until 3 AM, not until midnight, so the 12:40 AM walk is counted where you'd expect.

Two other things slide with your day:

- **The reminder hours.** Reminders can only arrive between the 11th and 23rd hour of your day. Starting the day at 3:00 AM moves that window from 11:00–23:00 to 14:00–02:00. That sounds late until you remember that for you, 1 AM is still evening.
- **"Evening."** With **Local Sunset** on, the "falling behind" bar drops a little after sunset. The app checks this inside your day, so the hours past midnight count as the end of the evening, not the start of the morning.

## What is Last 24-Hour mode?

**Last 24-Hour** drops the calendar day entirely and gives you a rolling 24-hour step count. The widget shows your steps over the previous 24 hours, always ending at the current moment. There is no reset. Steps from yesterday afternoon drop off as the same time today goes by.

Turn it on and Start of Day hides from Settings. The "previous window" becomes the 24 hours before the current one, from 48 to 24 hours ago, so you still have something to compare against.

It suits schedules that don't line up with a calendar at all:

- **Shift work**, especially rotating shifts, where your "day" might start at 6 PM one week and 6 AM the next.
- **Frequent long-haul travel**, where midnight keeps jumping around.
- **Anyone who wants a steady number** instead of one that climbs from zero every morning.

Your goal reads differently in this mode. It is a level to stay near, not a line to cross by bedtime. If your goal is 8,000, you're doing well whenever your last 24 hours add up to about 8,000.

## Why don't forecast reminders fire in Last 24-Hour mode?

A forecast needs a finish line, and a rolling window doesn't have one. "How many steps will you have by the end of the day?" has no answer when the day never ends.

I could have made one up, for example by projecting 24 hours ahead. But the result would be a number nobody can act on. A reminder is useful because it says "there are four hours left and you're 2,000 short." Without an end, there is no "left."

So in Last 24-Hour mode, the app sets the projection equal to your goal. That always reads as _on track_, which means the **Falling behind** and **Ahead of pace** reminders stay quiet. The app says so in its reminder explainer in Settings: _"Last 24-Hour mode uses a rolling 24-hour window, and your total steps are expected to align with your goal."_

That is the real trade-off between the two settings. If you want the nudges, use Start of Day, even if a late boundary isn't a perfect fit. Use Last 24-Hour if you want a rolling number and don't need the reminders.

## Which setting should I use?

Leave both off unless your schedule matches one of these. They fix specific problems. They aren't general tuning.

| Your schedule                             | Setting                        |
| :---------------------------------------- | :----------------------------- |
| Usually asleep before midnight            | Leave both off                 |
| Often up past midnight                    | **Start of Day**, 2:00–4:00 AM |
| Late nights _and_ you want goal reminders | **Start of Day**               |
| Night shifts or rotating shifts           | **Last 24-Hour**               |
| Frequent long-haul travel                 | **Last 24-Hour**               |

Not sure? Try Start of Day at 3:00 AM for a week. If your late walks keep landing in the day you expect and the reminders feel right, keep it.

## Does changing either setting change my Apple Health data?

No. Your steps stay in Apple Health exactly as they were recorded. Both settings change only which window the app reads and draws. Switch back and the old view returns exactly. Widgets reload right away, so you see the change on your Home Screen at once.

This is the app's whole approach: Health keeps the record, and the app makes that record useful for how you actually live. [Your Apple Health steps on a widget](https://stepswidget.app/blog/apple-health-steps-widget) explains more.

## Frequently asked questions

**Can I change when steps reset in the Apple Health app?** No. Apple Health always uses midnight-to-midnight days, with no option to change it. Apps that read Health, like Steps Widget, can show a different window without changing the stored data.

**What is the latest Start of Day I can pick?** 8:00 AM. Anything later than eight hours past midnight is better handled by Last 24-Hour mode.

**Do steps after midnight count for the next day?** In Apple Health, yes. A step at 12:01 AM belongs to the new day. With Start of Day set later than that, Steps Widget counts it toward the day before.

**Do these settings apply on Apple Watch too?** Yes. Both sync through iCloud, and your iPhone also sends them straight to the Watch over the direct connection, which is faster. You can change either one from the Watch.

**Will I lose steps if I switch modes mid-day?** No. Nothing is deleted or moved. The app redraws the same Apple Health data in the new window.

**Does Start of Day change my goal?** No. Your goal stays the same. Start of Day changes when you start counting toward it.

## Related reading

- [The step window](https://stepswidget.app/docs/steps-and-data/step-window): the reference page for both settings.
- [Reminder timing and devices](https://stepswidget.app/docs/goal-reminders/reminder-timing-and-devices): when reminders can arrive, and which device sends them.
- [Will I hit my step goal today?](https://stepswidget.app/blog/will-i-hit-my-step-goal-today): the thinking behind the forecast, and how to run it by hand.
- [How iPhone and Apple Watch count and sync steps](https://stepswidget.app/blog/how-iphone-apple-watch-count-and-sync-steps): where the numbers come from before any window is applied.
