# Kalimati 2

Kalimati is a mobile-first Progressive Web App that introduces Arabic through
short, joyful learning sessions. It combines native-device Arabic speech,
touch-friendly writing practice, quizzes, automatic homework, a personal
learning library, achievements, progress reports, and an optional teacher
session workflow.

## Product experience

- Eight structured modules: letters, numbers, vocabulary, verbs, sentences,
  conversations, stories, and games
- Three-part interactive lessons covering listening, meaning, and writing
- Arabic speech playback using the best Arabic voice available on the device
- Automatically generated Homework Notebook exercises after lesson completion
- Searchable My Library with favourites and revision markers
- Device-local progress, XP, streaks, homework, questions, and booking requests
- Responsive navigation for mobile, tablet, and desktop
- Installable PWA metadata, application icons, service worker, and offline page
- Keyboard focus states, semantic controls, reduced-motion support, and print
  styling for progress reports

## Local development

Requirements: Node.js 22.13 or newer.

Run npm install, then npm run dev. Open the local address shown in the terminal.

## Live app

Kalimati 2 is deployed as an installable PWA at
<https://minesabir.github.io/kalimati-2/>. The production-ready static build is
published from the repository's `gh-pages` branch.

## Validation

Run npm run build, then npm test.

The project uses vinext and produces Cloudflare Worker-compatible output in the
dist directory. Progress is intentionally stored in browser storage for this
first production surface; a future account system can replace the storage
adapter without changing the learning components.

## PWA notes

Install prompts vary by browser. When an automatic prompt is unavailable, the
in-app Install button explains how to use the browser’s Add to Home Screen
option. Offline mode restores the cached app shell and previously visited
assets.

## Repository

The source is organised for GitHub-based collaboration. Keep secrets in local
environment files (which are ignored), use pull requests for changes, and run
the production build before merging.
