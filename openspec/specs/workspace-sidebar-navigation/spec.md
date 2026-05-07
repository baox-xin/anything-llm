## ADDED Requirements

### Requirement: Workspace sidebar shows grouped thread lists
The system SHALL present each workspace in the sidebar as a first-level group with that workspace's thread list displayed beneath it by default, rather than only showing threads for the currently active workspace.

#### Scenario: Sidebar renders threads for inactive workspaces
- **WHEN** the sidebar loads with multiple workspaces available
- **THEN** each workspace entry is shown as a top-level item
- **THEN** each workspace's existing threads are visible beneath that workspace without first selecting it

#### Scenario: Active route does not collapse other workspace groups
- **WHEN** the user navigates to a workspace or thread
- **THEN** the selected workspace and thread are visually highlighted
- **THEN** thread lists for other workspaces remain visible in the sidebar

### Requirement: Thread navigation uses client-side route transitions
The system SHALL navigate between workspace and thread routes without performing a full document reload when the user selects a workspace or thread from the sidebar.

#### Scenario: Selecting a thread updates the route without reloading the page
- **WHEN** the user clicks a thread in the sidebar
- **THEN** the application updates the current route to that thread's route
- **THEN** the browser does not perform a full-page refresh

#### Scenario: Thread actions preserve client-side navigation behavior
- **WHEN** the user creates, deletes, or forks a thread from the workspace chat experience
- **THEN** any resulting route change is performed through client-side navigation
- **THEN** the browser does not reload the entire application shell

### Requirement: Chat pane reloads data for the selected workspace thread
The system SHALL asynchronously refresh the workspace chat pane when the active workspace or thread route changes so the right-hand content reflects the selected target.

#### Scenario: Switching threads refreshes chat history
- **WHEN** the active `threadSlug` changes within the same workspace
- **THEN** the chat pane reloads the selected thread's history
- **THEN** previously displayed thread messages are not shown as the final state for the newly selected thread

#### Scenario: Switching workspaces refreshes workspace metadata
- **WHEN** the active workspace route changes to a different `slug`
- **THEN** the chat pane reloads the destination workspace metadata and related chat data
- **THEN** the right-hand content updates without requiring a full-page refresh

### Requirement: Workspace sidebar uses a simplified visual hierarchy across themes
The system SHALL present the workspace sidebar as a flatter navigation surface in both dark and light themes, using subdued container, hover, and selected-state treatments instead of stacked card-like sections and high-contrast row fills.

#### Scenario: Sidebar uses a unified navigation surface
- **WHEN** the workspace sidebar is rendered in either dark or light theme
- **THEN** the search area, workspace list, thread list, and footer actions appear as parts of one sidebar surface
- **THEN** the sidebar does not rely on a floating footer panel to separate footer actions from the rest of the navigation

#### Scenario: Active and hover states remain clear without heavy contrast
- **WHEN** the user views or hovers workspace and thread rows in either theme
- **THEN** the current workspace and thread remain visually distinguishable
- **THEN** hover and active states use restrained styling that preserves readability without introducing strong accent fills unrelated to the sidebar theme

### Requirement: Thread hierarchy is shown with indentation instead of connector lines
The system SHALL represent thread nesting beneath each workspace through indentation and spacing rather than decorative connector lines.

#### Scenario: Thread rows render without connector lines
- **WHEN** the sidebar renders threads beneath a workspace
- **THEN** each thread remains visually nested under its parent workspace
- **THEN** the sidebar does not render connector-line decorations between workspace and thread rows

### Requirement: Workspace groups support expand and collapse
The system SHALL present each workspace row with a caret control that expands or collapses that workspace's thread list, and the sidebar SHALL not expose drag-to-reorder affordances for workspaces.

#### Scenario: Caret toggles workspace thread visibility
- **WHEN** the user activates a workspace row caret
- **THEN** the corresponding workspace thread list toggles between visible and hidden
- **THEN** the caret orientation updates to reflect the current expanded or collapsed state

#### Scenario: Active workspace remains expanded
- **WHEN** the current route targets a workspace or thread
- **THEN** the matching workspace group is expanded
- **THEN** the currently selected thread remains visible inside the sidebar

#### Scenario: Workspace sorting affordances are removed
- **WHEN** the sidebar renders workspace rows
- **THEN** the sidebar does not display drag handles or any other workspace sorting affordance
- **THEN** the workspace caret communicates expand/collapse state only

### Requirement: Sidebar footer remains persistently accessible
The system SHALL keep sidebar footer actions visible and accessible as a persistent bottom action area in the workspace sidebar.

#### Scenario: Footer actions remain available in the simplified sidebar
- **WHEN** the workspace sidebar is displayed on desktop
- **THEN** the footer action group remains visible at the bottom of the sidebar
- **THEN** existing footer actions continue to be accessible without opening an additional menu

#### Scenario: Global settings remains reachable from the footer
- **WHEN** a user with settings access views the workspace sidebar
- **THEN** the sidebar footer includes an action that navigates to the existing global `settings/interface` route
- **THEN** the simplification does not remove or relocate that global settings entry outside the footer action group
