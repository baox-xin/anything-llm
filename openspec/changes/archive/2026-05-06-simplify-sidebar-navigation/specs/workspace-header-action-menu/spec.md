## MODIFIED Requirements

### Requirement: Workspace header exposes thread creation
The system SHALL expose a `New Thread` action from each workspace header through the workspace overflow menu instead of rendering `New Thread` as a standalone row beneath that workspace's thread list or as a dedicated inline header button.

#### Scenario: Creating a thread from the workspace overflow menu
- **WHEN** the user opens a workspace header overflow menu and selects `New Thread`
- **THEN** the system creates a new thread in that workspace
- **THEN** the application navigates to the new thread using the existing client-side thread route

#### Scenario: Thread list no longer renders a footer-level new thread row
- **WHEN** the sidebar renders a workspace and its thread list
- **THEN** the thread list does not display a separate `New Thread` row beneath the existing thread items
- **THEN** the workspace header does not render a dedicated inline `New Thread` button outside the overflow menu

### Requirement: Workspace secondary actions are grouped in an overflow menu
The system SHALL expose workspace header actions through a single overflow menu trigger in the workspace header, including `New Thread`, `Upload documents`, and `Workspace settings` when those actions are available to the current user.

#### Scenario: Overflow menu shows supported workspace actions
- **WHEN** the user opens the workspace header overflow menu
- **THEN** the menu displays `New Thread`
- **THEN** the menu also displays `Upload documents` and `Workspace settings` when those actions are available
- **THEN** the workspace header does not separately display dedicated inline `New Thread`, `upload`, or `workspace settings` action icons

#### Scenario: Upload documents is launched from the overflow menu
- **WHEN** the user selects `Upload documents` from the workspace header overflow menu
- **THEN** the system opens the existing upload/manage-documents experience for that workspace

#### Scenario: Workspace settings is launched from the overflow menu
- **WHEN** the user selects `Workspace settings` from the workspace header overflow menu
- **THEN** the system navigates to the existing workspace settings destination for that workspace

### Requirement: Overflow menu preserves existing action availability
The system SHALL preserve the current visibility and availability rules for workspace actions when presenting them inside the overflow menu.

#### Scenario: Menu only shows actions available to the current user
- **WHEN** the sidebar renders a workspace for a user who does not have access to one or more workspace header actions
- **THEN** the overflow menu only includes the actions that user is currently allowed to use
- **THEN** the change does not grant any new workspace-level permissions
