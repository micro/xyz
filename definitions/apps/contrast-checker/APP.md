# Contrast Checker

Measure contrast between two sRGB colours.

## Intent
Check if text is readable on a background

## Inputs
Foreground and background hex colours

## Outputs
Contrast ratio and WCAG AA result for normal text

## Behaviour
Run locally without external requests. Use labelled controls and a compact mobile layout. Keep the implementation short and finish the HTML document.

## Acceptance checks
- Black on white gives 21:1. Equal colours give 1:1. Use linearised sRGB and compare against 4.5 before rounding.
