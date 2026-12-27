## ADDED Requirements

### Requirement: Subtle dot-grid canvas and muted resting edges
The 2D graph canvas SHALL render a subtle dot-grid background that tracks pan/zoom and muted resting edges that highlight only for the focused/hovered neighborhood.

#### Scenario: Resting graph appearance
- **WHEN** no node is hovered or selected
- **THEN** edges render at low opacity and nodes use surface fill with thin sector borders over the dot-grid canvas

### Requirement: Semantic zoom from Obsidian nodes to academic course cards
The graph SHALL render constellation-style nodes at overview zoom and transition to compact academic course cards (code, credits, title) when zoomed in or focused.

#### Scenario: Zooming in reveals academic course cards
- **WHEN** the user zooms in beyond the semantic threshold or focuses a node
- **THEN** the node renders as a compact bordered card displaying sector indicator, course code, credits, and title
