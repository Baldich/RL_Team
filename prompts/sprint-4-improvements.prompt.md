# Sprint 4 — Product improvements

The user requested a review of the completed sprint 3 and a fresh feature branch
for playlists, light and dark themes, video search filters, and channel
subscriptions. Deliver through a PR to develop and promote through a separate PR
to main after review.

## Implementation constraints

- Extend the existing ProTube design, browser routing, search, and public profiles.
- Apply NFR-01 and NFR-07. Use PostgreSQL, Spring Security sessions and CSRF,
  Controller → Service → Repository, and DTOs at HTTP boundaries.
- Keep playlist ownership and subscription identity bound to the authenticated
  session. Imported videos without an owner remain available in search and
  playlists. Existing public profiles represent channels.
- Reuse the repository’s REST endpoint skill, the US-08 search prompt, and the
  session and CSRF conventions used in US-10.

## Acceptance criteria and validation

- Create an empty private playlist or create one with the current video. Add
  videos without duplicates, open them in the order saved, remove them, and
  delete the playlist. Other accounts cannot read or modify it.
- Toggle between light and dark across the app. Preserve the choice on reload.
- Combine case-insensitive category and tag filters with full-text search.
  Sort by relevance, latest catalog addition, or views and paginate the
  filtered result set. Give title matches more weight in relevance ranking.
  Clearing the search resets the page and filters.
- Follow or unfollow a channel from its public profile and find followed
  channels through Subscriptions. Show only that channel’s catalog uploads on
  its profile. Repeated subscription requests must be safe.
- Check the UI with React Testing Library, the APIs against PostgreSQL with
  MockMvc, and run the project’s build, lint, and coverage checks.
- Verify that the existing analytics endpoint reports views, comments, and
  likes for the creator’s videos only, alongside the search tests for view counts.
