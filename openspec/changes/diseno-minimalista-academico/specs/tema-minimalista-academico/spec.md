## ADDED Requirements

### Requirement: Dual light and dark academic theme
The application SHALL provide a minimalist academic visual system with both a light mode (technical paper) and a dark mode (matte slate), selectable by the user and persisted across sessions.

#### Scenario: User toggles between light and dark mode
- **WHEN** the user activates the theme toggle control in the interface
- **THEN** the application switches between light and dark mode across the 2D chrome, list views, and 3D graph canvas, and persists the choice in `localStorage`

#### Scenario: Theme persists on reload
- **WHEN** the user reloads the application after selecting a theme
- **THEN** the application restores the previously selected theme without reverting to the opposite mode

### Requirement: 3D graph renders without neon bloom
The orbital 3D graph SHALL render nodes, edges, and labels cleanly using theme-appropriate colors without `UnrealBloomPass` post-processing glow.

#### Scenario: Orbital graph mounts without bloom pass
- **WHEN** the 3D orbital view is rendered in either light or dark mode
- **THEN** no `UnrealBloomPass` is attached to the post-processing composer and all graph elements remain legible against the canvas background
