## 1. Sidebar shell and theme foundation

- [x] 1.1 Update `frontend/src/components/Sidebar/index.jsx` to present the desktop and mobile sidebar as a flatter single-surface container while keeping the footer docked at the bottom.
- [x] 1.2 Adjust sidebar-related theme variables in `frontend/src/index.css` for both dark and light themes to support lower-contrast container, hover, selected, and footer states.

## 2. Workspace and thread presentation

- [x] 2.1 Simplify `frontend/src/components/Sidebar/SearchBox/index.jsx` so the search field and new-workspace action match the flatter sidebar treatment.
- [x] 2.2 Update `frontend/src/components/Sidebar/ActiveWorkspaces/index.jsx` to remove workspace sorting affordances, add expand/collapse behavior, and consolidate workspace actions into a single overflow menu with consistent active and hover states across themes.
- [x] 2.3 Update `frontend/src/components/Sidebar/ActiveWorkspaces/ThreadContainer/ThreadItem/index.jsx` to remove connector-line decorations and express thread hierarchy through indentation and spacing only.

## 3. Footer preservation and validation

- [x] 3.1 Restyle `frontend/src/components/Footer/index.jsx` and `frontend/src/components/SettingsButton/index.jsx` so footer actions remain visible, simplified, and continue to expose the global `settings/interface` entry.
- [x] 3.2 Verify the updated footer treatment still works in both the workspace sidebar and `SettingsSidebar`, and that desktop users can still navigate to global settings from the footer.
- [ ] 3.3 Run the relevant frontend checks and manually verify dark/light sidebar states for search, workspace rows, thread rows, footer actions, and settings access.
