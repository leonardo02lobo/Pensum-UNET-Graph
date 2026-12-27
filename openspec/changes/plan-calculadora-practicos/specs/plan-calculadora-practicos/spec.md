## ADDED Requirements

### Requirement: Clean Plan view with on-demand grading and quick search
The Plan view SHALL provide an inline search filter, compact semester rows without permanently expanded 1–9 button grids, and on-demand grading controls when a row is clicked or expanded.

#### Scenario: User filters Plan by subject name
- **WHEN** the user types a subject name or code in the Plan search input
- **THEN** only matching subjects and their non-empty semesters are displayed

#### Scenario: User opens quick grading on a subject row
- **WHEN** the user clicks the grade/action button on a subject row
- **THEN** the 1–9 scale selector and full attempt editor open inline for that subject

### Requirement: Immediate Calculator without mandatory subject selection
The Calculator view SHALL allow editing partial weights and grades immediately upon opening, with subject selection optional for Art. 32 validation and grade registration.

#### Scenario: User calculates partials without selecting a subject
- **WHEN** the user opens the Calculator with no subject selected
- **THEN** an editable default partial plan is ready immediately and live definitive/needed calculations update as values change
