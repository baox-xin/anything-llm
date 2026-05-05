## Why

The workspace sidebar currently splits workspace-level actions across two places: `New Thread` appears as a standalone row beneath each workspace, while document upload and workspace settings are exposed as separate icon buttons in the workspace header. This makes the action model feel inconsistent and visually noisy now that each workspace is always rendered as a first-level sidebar group.

## What Changes

- Move the `New Thread` action out of each workspace's thread list footer and into the workspace header as a compact right-side quick action.
- Replace the current inline `upload` and `workspace settings` header icons with a single overflow `...` menu in the workspace header.
- Add overflow menu entries for `Upload documents` and `Workspace settings` that preserve the existing behaviors behind those actions.
- Keep thread-level actions and route behavior unchanged; this change only reorganizes workspace-level sidebar controls.

## Capabilities

### New Capabilities
- `workspace-header-action-menu`: Workspace sidebar headers expose compact action controls for thread creation and overflow workspace actions.

### Modified Capabilities
- None.

## Impact

- Affected code: `frontend/src/components/Sidebar/ActiveWorkspaces/index.jsx` and `frontend/src/components/Sidebar/ActiveWorkspaces/ThreadContainer/index.jsx`.
- APIs: no server API changes; the existing workspace thread creation, upload modal, and workspace settings routes continue to be used.
- Dependencies/systems: frontend sidebar interaction state, hover/active affordances, and workspace-level action presentation.
