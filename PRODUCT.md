# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary: students and self-learners** who know the statistics vocabulary (sample, interval, distribution) but have never seen the idea move. They usually find a tool themselves, by search or a link, while studying at a laptop; a phone is a secondary but fully supported scene. Their job: make one idea click.
- **Secondary: recruiters and employers** reading the site as the maker's portfolio. Their job: judge, quickly, whether the maker can build working software and explain statistics clearly. They follow the footer's "Created by Dhruv Tantia" to the maker's personal site (About, Projects, the resume), and often open one tool to see it work.

## Product Purpose

Stats Playground is a set of interactive statistics and probability tools. Each tool lets the visitor change a number and watch the picture respond, then explains what they just saw. Success for a learner: they can state the correct reading of the idea (for example, what "95% confidence" promises) and recognise the common misreading. Success for a hiring reader: within a minute they have seen a tool work and reached the maker's personal site.

## Positioning

- Every tool names the common misconception next to the correct reading, rather than only giving a definition.
- Live simulated numbers sit beside the theoretical value, so the visitor sees the promise being kept or missed.
- Show, then say: the figure comes before the definition.
- Runs are reproducible from a seed, and the statistics code is tested against independently computed reference values.

## Operating Context

- Used during self-study, alongside a textbook, course notes or lecture videos.
- One tool per page; a visitor may change controls dozens of times and add thousands of samples in one visit.
- Hiring readers skim on a laptop between other tabs and decide fast.

## Capabilities and Constraints

- v1 tools: confidence intervals and the central limit theorem. Later: hypothesis tests, gradient descent, a Papers section.
- Pages: Home (Galton board hero and tool directory), Lab (tool index and one page per tool). About and Projects live on the maker's personal site (phase M); `/about`, `/projects` and `/resume.pdf` redirect there permanently.
- Static site: no backend, no accounts, no database. Next.js on Vercel; every page pre-rendered.
- Statistics logic lives in tested pure TypeScript (`lib/stats`), separate from the UI.
- Terminology is fixed: a sample is a sample, an interval is an interval, used the same way everywhere.
- Out of scope for v1: URL-shared state, analytics, custom domain, a light theme (the site is dark only), accounts.
- Undecided: domain name (Q11; the `vercel.app` URL is used until then).

## Brand Commitments

- Name: Stats Playground.
- Voice: plain and specific. Buttons say what they do ("Add 1,000 samples", "Reset"). No marketing words ("Elevate", "Seamless", "Unleash"). Sentence case. No emoji.
- The footer credits the maker by name, "Created by Dhruv Tantia", linking to the personal site.

## Evidence on Hand

- The maker's About text, projects, courses, reading, resume and links are in the personal site's repo (github.com/dhruvtantia/personal-site), not here.
- No testimonials, usage numbers, press or photos exist. Do not invent any.

## Product Principles

1. Show, then say: the interactive figure comes before the explanation.
2. Name the misreading: every tool states the common misconception and the correct reading.
3. Theory beside simulation: live numbers always sit next to the value theory predicts.
4. Correct before clever: statistics are tested against independent reference values; nothing is approximated silently.
5. Respect the reader: plain copy, no filler, nothing claimed that is not true.

## Accessibility & Inclusion

- Target: WCAG 2.2 AA.
- Colour is never the only signal (missed intervals also differ by stroke weight and an end cap).
- Visible keyboard focus, labelled controls, 44px touch targets, and `prefers-reduced-motion` honoured (end state plus a Play button).
