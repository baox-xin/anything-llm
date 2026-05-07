## Context

The current workspace sidebar spans several frontend modules: the top-level sidebar shell, search box, workspace list, nested thread items, footer actions, and theme tokens shared by dark and light modes. The existing UI uses multiple card-like surfaces, high-contrast hover fills, thread connector lines, and a floating footer treatment. The requested change is to simplify that presentation while keeping all existing navigation behavior intact and preserving footer-based access to global settings.

This is a cross-cutting frontend change because the visual treatment is split across multiple components and shared theme variables. The safest approach is to keep the information architecture and route behavior unchanged while narrowing the styling and structural changes to the sidebar-specific components and tokens already in use.

## Goals / Non-Goals

**Goals:**
- Present the sidebar as a flatter, lower-noise navigation surface in both dark and light themes.
- Keep workspace and thread navigation behavior unchanged while simplifying visual states.
- Replace thread connector-line hierarchy with indentation-based hierarchy.
- Remove workspace sorting semantics from the sidebar and use the workspace caret exclusively for expand/collapse.
- Consolidate workspace actions behind a single always-visible overflow trigger so workspace rows read more cleanly.
- Preserve footer actions, including the existing `settings/interface` entry, as a persistent bottom action area.
- Centralize theme adjustments in sidebar-related tokens where possible to keep the implementation maintainable.

**Non-Goals:**
- Reworking workspace/thread information architecture beyond lightweight per-workspace expand/collapse.
- Changing backend APIs, data loading, or route semantics.
- Redesigning the settings sidebar or unrelated application navigation surfaces.
- Introducing a new global settings entry outside the sidebar footer.

## Decisions

### Decision: Keep navigation stable while replacing sidebar-only ordering with expand/collapse
The implementation will preserve workspace grouping, thread loading, and client-side navigation, but it will remove drag-and-drop ordering controls from the sidebar and replace that UI affordance with explicit expand/collapse behavior on each workspace group.

Why:
- Existing behavior is already covered by `workspace-sidebar-navigation` requirements and recent work in the sidebar area.
- The user wants the caret to communicate one thing only: whether a workspace group is expanded or collapsed.
- Removing sorting semantics reduces visual noise and makes workspace/thread hierarchy clearer.

Alternative considered:
- Keeping drag-and-drop while only changing the iconography. Rejected because the user explicitly wants sorting removed as a sidebar concept.

### Decision: Treat the sidebar as one navigation surface with an integrated footer strip
The sidebar shell will be restyled so search, workspace rows, thread rows, and footer actions feel like a single navigation rail rather than stacked independent cards. The footer remains visible at the bottom, but its floating/blurred treatment will be removed in favor of an integrated bottom action strip.

Why:
- This directly addresses the current “heavy” feeling without sacrificing access to global actions.
- The footer currently carries the desktop entry to `settings/interface`, so it must remain present and discoverable.

Alternative considered:
- Removing or hiding the footer until hover. Rejected because it harms settings discoverability and contradicts the requirement to retain footer access.

### Decision: Replace thread connector lines with indentation-only nesting
Thread rows will continue to be visually subordinate to workspace rows, but hierarchy will be expressed through spacing and alignment instead of drawn connector lines.

Why:
- Connector lines add visual noise and conflict with the requested simpler reference style.
- Indentation is easier to maintain across themes and responsive breakpoints.

Alternative considered:
- Keeping connector lines and only softening their colors. Rejected because the decorative structure itself is part of the visual clutter.

### Decision: Persist workspace expansion state locally while forcing the active workspace open
Workspace groups will default to expanded, store user toggles in local client state (and local storage if available), and automatically reopen the currently active workspace when navigation targets it.

Why:
- This keeps the caret meaningful without hiding the currently selected thread behind a collapsed parent.
- Persistence prevents the sidebar from resetting on every render or reload.

Alternative considered:
- Keeping expansion state purely in memory. Rejected because it would feel unstable across reloads and navigation.

### Decision: Use one overflow trigger for all workspace-level actions
The workspace row will keep a single right-side overflow trigger that is always visible. `New Thread` will move into that menu alongside `Upload documents` and `Workspace settings`, with the menu contents filtered by the same permission rules already applied to those actions.

Why:
- This removes the remaining inline action clutter from the workspace row.
- It makes the workspace row easier to distinguish from thread rows because only workspaces expose the vertical overflow menu.

Alternative considered:
- Keeping `New Thread` as a separate inline button next to the overflow menu. Rejected because it weakens the goal of making the workspace row visually simpler.

### Decision: Use shared sidebar theme tokens plus targeted component class cleanup
The implementation will update sidebar-related theme variables in `frontend/src/index.css` for dark and light modes, then remove component-level one-off colors that currently override those tokens (for example blue active states in light mode).

Why:
- Tokens provide theme parity and reduce duplication.
- Some current component classes bypass tokens, so targeted cleanup is required to actually realize a consistent simplified appearance.

Alternative considered:
- Solving everything with per-component hardcoded classes. Rejected because it would make dark/light parity harder to preserve.

## Risks / Trade-offs

- [Visual simplification may reduce perceived affordance for active items] → Keep active rows distinguishable with subtle fill and typography changes, not just color removal.
- [Footer restyling could accidentally reduce settings discoverability] → Keep the footer pinned and the settings action in the same bottom group with tooltip support intact.
- [Sidebar token changes may affect other reused components] → Limit token changes to variables already scoped to sidebar usage and validate `SettingsSidebar`, which also renders `Footer`.
- [Removing connector lines may make thread nesting less obvious] → Add consistent indentation and spacing so parent-child hierarchy remains readable without decorative lines.
- [Collapsed groups may hide the current thread context] → Automatically expand the active workspace when its route becomes current.
- [Moving `New Thread` into the menu may add one extra click] → Keep the overflow trigger always visible and ensure `New Thread` appears as the first menu action.

## Migration Plan

No data or API migration is required.

Implementation sequence:
1. Update sidebar shell and footer layout structure.
2. Update shared sidebar theme tokens for dark and light modes.
3. Replace sortable workspace affordances with expand/collapse behavior and local expanded-state persistence.
4. Consolidate workspace actions into a single always-visible overflow menu.
5. Simplify workspace and thread row treatments, including removal of connector lines.
6. Verify footer-based settings access remains available in both workspace and settings sidebars.

Rollback strategy:
- Revert the sidebar component and token changes together if the simplified treatment introduces usability regressions.

## Open Questions

- None for artifact creation. The current scope is implementation-ready with footer retention and dual-theme support explicitly defined.
