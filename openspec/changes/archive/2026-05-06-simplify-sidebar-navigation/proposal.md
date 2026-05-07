## Why

The workspace sidebar currently feels visually heavy because it stacks multiple card-like layers, strong hover states, connector lines, and a floating footer treatment. The team wants a simpler navigation surface across dark and light themes without losing access to the existing footer actions or the global `settings/interface` entry.

## What Changes

- Simplify the workspace sidebar visual hierarchy in both dark and light themes so it reads as a flatter navigation rail instead of a stacked control panel.
- Reduce contrast and decoration in workspace, thread, search, and footer treatments while preserving clear active and hover states.
- Remove thread tree connector lines in favor of indentation-based hierarchy for thread items.
- Remove workspace sorting controls from the sidebar and repurpose the workspace caret as an expand/collapse control for each workspace group.
- Consolidate workspace actions into a single right-side overflow menu, including `New Thread`, to keep workspace rows visually simpler.
- Keep the footer visible as a persistent bottom action area and preserve access to global settings from the sidebar.

## Capabilities

### New Capabilities
- None.

### Modified Capabilities
- `workspace-sidebar-navigation`: Update sidebar requirements to cover simplified visual hierarchy, indentation-based thread nesting, and persistent footer/global settings access across themes.
- `workspace-header-action-menu`: Update workspace header action requirements so `New Thread` is presented from the same overflow menu as other workspace actions.

## Impact

- Affected frontend areas include `frontend/src/components/Sidebar/**`, `frontend/src/components/Footer/index.jsx`, `frontend/src/components/SettingsButton/index.jsx`, and shared sidebar theme tokens in `frontend/src/index.css`.
- Workspace group interaction changes will also affect sidebar-only client state for expanded/collapsed workspace sections.
- No API or backend changes are required.
- Existing workspace and thread navigation behavior remains client-side and unchanged in scope.
