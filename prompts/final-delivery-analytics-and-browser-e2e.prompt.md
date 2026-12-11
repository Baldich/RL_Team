# Final delivery: analytics routing and browser E2E

The user asked to create `fix/final-delivery`, finish the corrections discussed
for the final delivery, and keep the branch local.

- **US-11**: Serve the SPA shell for direct navigation and refresh at
  `/analytics`. Reuse the frontend route and keep `/api/analytics` authenticated
  through the existing Spring Security configuration.
- **NFR-02**: Automate the required flows in Chromium against the production
  build and real PostgreSQL. Cover registration, sign-out and sign-in, video
  upload with a generated MP4, search, real playback, and posting a comment
  that survives reload. Check the analytics menu, deep link, and reload, as
  well as the behavior without a session.
- Use an isolated Compose project, dynamically allocated loopback port, and
  disposable database and media volumes. Run the same browser suite in CI
  that developers can run locally.
- Preserve the team information in `DELIVERY.md` and update its reported status
  according to the actual verification results.
