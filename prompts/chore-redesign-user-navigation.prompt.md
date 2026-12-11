# Chore: redesign the authenticated header navigation

## Target task

- Redesign the top application navigation to remove the chaotic row of equally
  weighted buttons.
- Organize authenticated actions into library, account and account-tools groups.
- Preserve existing routes and accessible link/button names.
- Provide responsive layouts for desktop, tablet and mobile widths.

## Architectural and UI constraints

- Keep navigation behavior in `frontend/src/App.tsx`.
- Keep visual layout and breakpoints in `frontend/src/App.css`.
- Use existing theme variables and no new UI dependency.
- Preserve role-based navigation for existing React tests.
- Keep upload as the primary call to action.

## Expected acceptance criteria

- The brand remains linked to the catalog.
- Library links, account links and theme/session controls are visually grouped.
- The signed-in email and logout control remain visible.
- Theme switching and logout behavior remain unchanged.
- The visitor navigation remains usable and visually grouped.
- The header wraps or reflows without overlapping at tablet and mobile widths.
- Frontend lint, build and unit tests pass.
