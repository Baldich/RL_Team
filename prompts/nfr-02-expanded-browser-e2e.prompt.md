# NFR-02: Expanded browser end-to-end coverage

## Target requirement

- Requirement: NFR-02 - automated end-to-end tests for the MVP golden paths.
- Task: Expand the Playwright Chromium suite to cover authentication, private
  routes, upload validation, profile management, video metadata ownership,
  catalog search, playback, comments, replies, likes, analytics and not-found
  states.

## Architectural and security constraints

- Run against the production frontend served by Spring Boot and PostgreSQL via
  the isolated Docker Compose environment.
- Use real sessions, real CSRF-protected mutations and real media processing.
- Keep tests independent and create unique users, titles and comments.
- Prefer role-based Playwright queries and exact accessible labels.
- Do not call real external services; the suite uses the local app only.
- Preserve store and database isolation by using disposable Compose volumes.
- Use a small, checked-in H.264 MP4 fixture to exercise production media
  processing and playback with predictable upload times.

## Expected acceptance criteria

- Invalid registration and login inputs show errors.
- Duplicate registration is rejected.
- Assertions remain unambiguous when validation text is rendered both as a
  field error and a form-level alert, or when edited text appears in both an
  input and the read-only video details.
- Unauthenticated private routes redirect to login.
- Unsupported or missing upload files show a clear error.
- An owner can upload, edit profile and video metadata.
- A non-owner cannot see the metadata editor.
- Search supports no-result states and opens a playable video.
- Authenticated users can comment, reply, like and unlike.
- Wait for the UI to confirm the final like before reloading. The persisted
  comment, reply and like are visible after reload.
- Public profiles hide edit controls.
- Analytics includes uploaded video metrics or an empty state.
- Missing video IDs show a not-found state.
- The suite is runnable with `npm --prefix e2e test` and in CI.
- Validate repeatability with `npm --prefix e2e test -- --repeat-each=3`.
