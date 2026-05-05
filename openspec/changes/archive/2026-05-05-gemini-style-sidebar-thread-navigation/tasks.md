## 1. Sidebar Workspace Grouping

- [x] 1.1 Update `ActiveWorkspaces` so every workspace renders as a top-level sidebar group with a visible `ThreadContainer`, instead of only rendering threads for the active workspace.
- [x] 1.2 Adjust workspace and thread visual states so the active workspace/thread remains highlighted while inactive workspace thread lists stay visible.

## 2. Client-Side Navigation

- [x] 2.1 Replace raw sidebar workspace and thread navigation (`href`, `window.location.*`) with React Router `Link` or `navigate()` transitions.
- [x] 2.2 Update thread lifecycle actions such as create, delete, and fork so any post-action route changes stay inside client-side navigation.

## 3. Route-Driven Chat Refresh

- [x] 3.1 Update workspace page loading so workspace metadata re-fetches when the route `slug` changes.
- [x] 3.2 Update workspace chat history loading and local chat state reset behavior so changing `threadSlug` asynchronously refreshes the right-hand pane without leaving stale messages on screen.
- [x] 3.3 Add or update regression coverage and manual verification for grouped sidebar rendering, client-side thread switching, and route-driven chat refresh behavior.
