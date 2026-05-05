## Context

The current workspace chat experience is split across a left sidebar and a route-driven chat pane, but the sidebar still behaves like a legacy accordion. Only the active workspace renders its thread list, and several navigation paths use raw browser navigation (`<a href>`, `window.location.href`, `window.location.replace`) instead of React Router transitions.

This creates two related issues. First, users cannot scan threads across workspaces the way they can in Gemini's notebook-style navigation. Second, clicking a thread performs a full document reload instead of a client-side route transition, which resets the whole screen and makes the right-hand chat pane feel heavier than necessary.

The change is frontend-only but touches multiple components that share route and chat state: the sidebar workspace list, per-workspace thread list, the workspace chat page loader, and chat-history actions that create or fork threads.

## Goals / Non-Goals

**Goals:**
- Present each workspace as a first-level sidebar group with its thread list visible beneath it by default.
- Switch workspace and thread routes through React Router so the document shell remains mounted.
- Reload workspace metadata and chat history when `slug` or `threadSlug` changes so the right-hand pane updates for the selected route.
- Preserve existing thread-management actions while aligning their post-action navigation with client-side routing.

**Non-Goals:**
- Redesigning the entire chat layout or introducing a brand-new navigation framework.
- Changing server APIs, thread data models, or chat persistence behavior.
- Reworking unrelated settings, search, or workspace creation flows beyond the navigation touchpoints required for this change.

## Decisions

### Render thread groups for every workspace

The sidebar will stop treating "active workspace" as the visibility toggle for threads. `ActiveWorkspaces` will render a `ThreadContainer` for each workspace, while active state will only affect visual highlighting and which thread is selected.

Rationale:
- This directly matches the requested Gemini-style grouped navigation.
- It keeps the data model unchanged because threads already exist per workspace and can be fetched independently.
- It minimizes behavioral ambiguity: selection and expansion become separate concerns.

Alternatives considered:
- Keep accordion behavior with a "remember expanded workspaces" state.
  Rejected because it still makes thread discovery conditional and does not match the target interaction.
- Add a manual expand/collapse control per workspace.
  Rejected for the initial change because the requirement is default-expanded visibility, not user-managed disclosure state.

### Replace browser-level navigation with React Router transitions

Sidebar workspace links, thread links, and thread actions that navigate after create/delete/fork will use `Link` or `navigate()` instead of `href`, `window.location.href`, or `window.location.replace`.

Rationale:
- The app already uses React Router for workspace and thread routes, so client-side navigation is the correct primitive.
- This preserves the overall application shell and avoids full-page refreshes.
- It makes route changes composable with async data loading in the chat pane.

Alternatives considered:
- Keep raw links and intercept clicks manually.
  Rejected because it duplicates router behavior and is harder to reason about.
- Force a full reload after thread actions to guarantee fresh state.
  Rejected because it preserves the current UX problem and is unnecessary if route-bound effects are corrected.

### Make chat data loading route-driven and reset local chat state on route changes

Workspace metadata loading will depend on `slug`, and chat history loading will depend on `workspace.slug` plus `threadSlug`. The chat container will explicitly reset route-scoped local state when the route target changes, either by keying the mounted chat subtree on `slug:threadSlug` or by synchronizing local state from refreshed history inputs.

Rationale:
- Today several effects only run on initial mount, so SPA navigation alone would leave stale workspace or thread content on screen.
- Route-driven loading is the minimum reliable model for asynchronous right-pane refreshes.
- An explicit reset boundary reduces the risk of leaking pending messages, input drafts, or previous thread history into the new thread view.

Alternatives considered:
- Depend on component remounts caused by full-page reloads.
  Rejected because it defeats the purpose of the navigation refactor.
- Try to patch each local state variable independently without a route reset boundary.
  Rejected because it is more fragile and easier to regress as chat UI state evolves.

## Risks / Trade-offs

- [Rendering all thread groups increases sidebar work] -> Mitigate by keeping the existing per-workspace fetch pattern and only optimizing further if sidebar performance becomes an observed issue.
- [Missed `window.location` or raw anchor usage leaves stray full reloads] -> Mitigate with a focused audit of sidebar and thread-related navigation paths before implementation is considered complete.
- [Route changes could show stale chat state during async reloads] -> Mitigate by adding a route-scoped reset boundary and re-fetch effects tied to `slug` and `threadSlug`.
- [Always-expanded lists may make the sidebar longer and noisier] -> Mitigate with visual hierarchy and scrolling; this is an intentional trade-off for discoverability.

## Migration Plan

1. Update sidebar workspace and thread components to render grouped thread lists for every workspace.
2. Replace browser-level navigation in sidebar and thread actions with React Router navigation.
3. Update workspace and thread data-loading effects so route changes fetch the appropriate workspace metadata and chat history.
4. Verify that create, delete, and fork thread flows land on the expected route without reloading the full page.
5. Roll back by reverting the frontend navigation and sidebar rendering changes if route-driven chat loading proves unstable.

## Open Questions

- Whether the final visual treatment should include a dedicated workspace heading style or icon treatment beyond the current selected-state styling.
- Whether thread lists should remain permanently expanded on mobile as well, or whether the initial implementation should keep the same grouped structure but rely on the existing mobile sidebar overlay and scrolling behavior.
