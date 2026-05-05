## Context

The sidebar already renders each workspace as a top-level group with a visible `ThreadContainer`, but workspace-level actions are still split between the thread list footer and the workspace header. `New Thread` is implemented as a standalone row at the bottom of each thread list, while `upload` and `workspace settings` are exposed as separate icon buttons in `ActiveWorkspaces`.

This creates an uneven interaction model: the most common action for a workspace lives away from the workspace label, and secondary actions compete for space in the header. The requested change is frontend-only and confined to sidebar presentation and interaction state. Existing thread creation, upload modal, and workspace settings navigation behaviors should remain intact.

## Goals / Non-Goals

**Goals:**
- Consolidate workspace-level sidebar actions into the workspace header.
- Expose `New Thread` as a compact quick action beside each workspace name.
- Replace inline `upload` and `workspace settings` buttons with a single overflow menu.
- Reuse the existing thread creation flow, upload modal, and workspace settings route.

**Non-Goals:**
- Adding new workspace actions such as rename, transfer, or delete.
- Changing thread-level action menus or thread row interactions.
- Changing backend APIs, workspace permissions, or chat routing behavior.

## Decisions

### Move `New Thread` into the workspace header

`ThreadContainer` will stop rendering a footer-level `New Thread` row. Instead, `ActiveWorkspaces` will own the new-thread trigger for each workspace header and invoke the same `Workspace.threads.new()` flow that currently backs the footer button.

Rationale:
- It aligns thread creation with the workspace it belongs to.
- It removes redundant visual weight from every thread list.
- It keeps the behavior identical while changing only the entry point.

Alternatives considered:
- Keep the footer button and add a second header shortcut.
  Rejected because it duplicates the action and keeps the current clutter.
- Move `New Thread` into the overflow menu.
  Rejected because thread creation is the primary action and should remain one click away.

### Collapse secondary workspace actions into a single overflow menu

The current inline `upload` and `workspace settings` icon buttons will be replaced with a `...` trigger that opens a small workspace-scoped menu. The menu will initially contain only `Upload documents` and `Workspace settings`, and each item will call the same existing behavior as today.

Rationale:
- It matches the requested interaction model.
- It reduces header noise while keeping secondary actions discoverable.
- It creates one extensible place for future workspace-level actions without adding them now.

Alternatives considered:
- Keep both icons visible and add `...` only for future items.
  Rejected because it does not meet the desired condensed layout.
- Replace the icons with text links.
  Rejected because it increases width pressure in the sidebar header.

### Preserve current permission gating inside the new menu

The overflow menu will only render actions that the current user can already access today. No permission model changes are introduced; the menu is only a presentation change.

Rationale:
- This keeps the change low-risk and avoids accidental privilege expansion.
- It preserves the current role-based visibility semantics already enforced in the sidebar.

Alternatives considered:
- Always show the menu trigger even when it contains no items.
  Rejected because an empty menu is confusing.
- Change role gating while touching the menu.
  Rejected because permissions are outside this change's scope.

## Risks / Trade-offs

- [Header interaction density increases] → Mitigate by keeping only one primary `+` action and one overflow trigger.
- [Moving thread creation could briefly disrupt user muscle memory] → Mitigate by placing `+` adjacent to the workspace label so the new location stays obvious.
- [Menu state could conflict with row navigation clicks] → Mitigate by isolating trigger click handling and outside-click dismissal at the workspace action level.
- [Role-based visibility could produce inconsistent menus across users] → Mitigate by treating this as preserved existing behavior and documenting it in the spec.

## Migration Plan

1. Move thread creation ownership from `ThreadContainer` to `ActiveWorkspaces`.
2. Replace header-level `upload` and `settings` icon buttons with an overflow menu trigger.
3. Wire menu items to the existing upload modal and workspace settings navigation logic.
4. Verify that thread creation, upload, and workspace settings still work without changing routes or permissions.
5. Roll back by restoring the old footer button and inline header icons if the consolidated controls prove unstable.

## Open Questions

- Whether the `+` and `...` triggers should always be visible or follow the current active/hover visibility pattern for desktop rows.
- Whether mobile should keep the same compact control layout or force the actions visible regardless of hover state.
