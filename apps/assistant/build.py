#!/usr/bin/env python3
"""Keep the historical assistant URL on the maintained Learning Companion code."""
from pathlib import Path

root = Path(__file__).resolve().parents[2]
(Path(__file__).parent / "index.html").write_text(
    (root / "apps/learning-companion/source.html").read_text()
)
