## Why

The current workspace sidebar behaves like an accordion and relies on browser-level navigation for workspace and thread changes. That makes thread discovery slower than necessary and causes full-page refreshes when users switch conversations, which breaks the fluid chat experience expected from a modern UI.

## What Changes

- Refactor the workspace sidebar so each workspace is presented as a first-level group with its threads visible beneath it by default instead of only expanding the active workspace.
- Update workspace and thread navigation to use client-side routing so selecting a thread updates the current route without a full document reload.
- Update the workspace chat view to reload workspace and thread data when route parameters change, so the right-hand chat pane refreshes asynchronously for the selected thread.
- Preserve existing thread actions such as creating, renaming, deleting, and forking threads while aligning their navigation outcomes with the new client-side behavior.

## Capabilities

### New Capabilities
- `workspace-sidebar-navigation`: Gemini-style grouped workspace navigation with always-visible thread lists and client-side thread switching behavior.

### Modified Capabilities
- None.

## Impact

- Affected code: `frontend/src/components/Sidebar/ActiveWorkspaces/*`, `frontend/src/pages/WorkspaceChat/index.jsx`, `frontend/src/components/WorkspaceChat/index.jsx`, and chat-history navigation helpers that still use `window.location`.
- APIs: no server API contract changes expected; existing workspace and thread APIs continue to serve the UI.
- Dependencies/systems: frontend routing and chat data-loading lifecycle will be updated to support SPA-style navigation without full-page refreshes.
