# Browser tests

The Playwright suite runs Chromium against the app built with the Maven
`prod` profile and served by Spring Boot. Docker Compose starts a fresh
PostgreSQL database and media store for each run. The server binds to a
temporary loopback port and the runner removes the test containers and
volumes when it finishes.

With Docker Compose running and Node.js 22 or later, run these commands from
the repository root:

```sh
npm --prefix e2e ci
npm --prefix e2e run install:browser
npm --prefix e2e test
```

On Linux, use `npx playwright install --with-deps chromium` from `e2e/`
if the browser's system libraries are missing. See the [Playwright browser
installation guide](https://playwright.dev/docs/browsers).

The tests cover registration validation and duplicate emails, invalid login,
logout and login, private-route redirects, invalid uploads, and analytics
empty states. They verify profile editing and public-profile visibility,
owned-video metadata editing and non-owner restrictions, catalog search and
empty searches, real playback, comments, nested replies, likes and unlikes,
reload persistence, analytics with uploaded videos, and missing-video states.
The upload tests use the three-second H.264 clip in `fixtures/upload.mp4`.
The backend processes it and Chromium verifies playback.

Use `npm --prefix e2e test -- --headed` to watch the browser. The runner
prints Docker logs when a run fails. Playwright writes failure traces under
`e2e/test-results/`.
