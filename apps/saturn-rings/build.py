from pathlib import Path
import sys

folder = Path(__file__).resolve().parent
sys.path.insert(0, str(folder.parents[1]))
from shared.labs.build import build

build(folder)
