## 1. Workspace Header Actions

- [x] 1.1 Update `frontend/src/components/Sidebar/ActiveWorkspaces/index.jsx` to move thread creation into each workspace header as a right-side `+` action that reuses the existing new-thread behavior.
- [x] 1.2 Replace the inline workspace `upload` and `workspace settings` icons in `ActiveWorkspaces` with a `...` overflow trigger and menu that launches the same existing actions.
- [x] 1.3 Preserve current action visibility rules in the new header controls so only users with access to upload/settings can see those menu entries.

## 2. Thread List Cleanup

- [x] 2.1 Remove the footer-level `New Thread` row from `frontend/src/components/Sidebar/ActiveWorkspaces/ThreadContainer/index.jsx` without changing thread list rendering or delete flows.
- [x] 2.2 Ensure the new header-level thread creation flow still updates local thread state and navigates to the newly created thread route.

## 3. Verification

- [x] 3.1 Add or update regression coverage for workspace header actions if the sidebar test surface exists for this area.
- [x] 3.2 Manually verify that `+` creates a thread, `...` opens the correct menu items, `Upload documents` still opens the existing workspace document manager, and `Workspace settings` still routes correctly.
