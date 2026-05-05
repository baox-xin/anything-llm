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
