# Browser tests

The Playwright suite runs Chromium against the app built with the Maven
`prod` profile and served by Spring Boot. Docker Compose starts a fresh
PostgreSQL database and media store for each run. The server binds to a
temporary loopback port and the runner removes the test containers and
volumes when it finishes.

With Docker Compose running, Node.js 22 or later, and FFmpeg on your PATH,
run these commands from the repository root:

```sh
npm --prefix e2e ci
npm --prefix e2e run install:browser
npm --prefix e2e test
```

On Linux, use `npx playwright install --with-deps chromium` from `e2e/`
if the browser's system libraries are missing. See the [Playwright browser
installation guide](https://playwright.dev/docs/browsers).

The tests cover registration, logout and login, uploading a generated MP4,
search results and empty searches, real playback, and a comment that remains
after a reload. They also cover analytics navigation from the menu, a direct
link and a reload, plus the login redirect for visitors.

Use `npm --prefix e2e test -- --headed` to watch the browser. The runner
prints Docker logs when a run fails. Playwright writes failure traces under
`e2e/test-results/`.
