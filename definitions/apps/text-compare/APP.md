# Text Compare

See which lines changed between two versions.

## Intent
Find differences between two documents

## Inputs
Two multiline text versions

## Outputs
Line differences with additions and removals

## Behaviour
Run locally without external requests. Use labelled controls and a compact mobile layout. Keep the implementation short and finish the HTML document.

## Acceptance checks
- Changing the second line from blue to red shows blue removed and red added. Identical text reports no changes. Treat text as plain text.
