## ADDED Requirements

### Requirement: Tactile depth with directional lighting and elevation shadows
Nodes and course cards SHALL render with consistent top-left directional lighting, radial/surface gradients, specular rim highlights, and elevation-based drop shadows that distinguish active, available, and dimmed states.

#### Scenario: Active node elevates above resting nodes
- **WHEN** a node is hovered, selected, or dragged
- **THEN** it renders with a deeper drop shadow and brighter specular rim while unrelated nodes flatten without shadow

### Requirement: Curved Bezier vectors with active-connection flow particles
Graph edges SHALL render as quadratic Bezier curves and display animated directional flow particles exclusively on edges connected to the active or hovered node (unless reduced motion is preferred).

#### Scenario: Flow particles animate only on active connections
- **WHEN** a node is hovered or selected and reduced motion is not enabled
- **THEN** directional particles travel along the Bezier curves of the highlighted cone while resting edges remain static
