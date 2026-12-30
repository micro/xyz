# Aspect Ratio

Calculate the matching height for a resized image.

## Intent
Resize dimensions without stretching a photo

## Inputs
Original width, original height and target width

## Outputs
Proportional height rounded to the nearest pixel

## Behaviour
Run locally without external requests. Use labelled controls and a compact mobile layout. Keep the implementation short and finish the HTML document.

## Acceptance checks
- 1920 × 1080 at width 640 gives height 360. Reject zero dimensions.
