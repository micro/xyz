"""Run the structural checks and independent product journeys in parallel."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import subprocess
import sys

root = Path(__file__).resolve().parent
suites = ["reel/test_player.py", "brief/test_reader.py", "wave/test_radio.py",
          "pulse/test_social.py", "test_communities.py", "scout/test_scout.py",
          "atlas/test_atlas.py"]


def run(path):
    try:
        result = subprocess.run([sys.executable, path], cwd=root, timeout=90,
                                capture_output=True, text=True)
    except subprocess.TimeoutExpired:
        print(f"FAIL {path} exceeded 90 seconds", flush=True)
        return False
    print(f"{'FAIL' if result.returncode else 'PASS'} {path}", flush=True)
    if result.returncode:
        print(result.stdout, result.stderr, flush=True)
    return result.returncode == 0


if __name__ == "__main__":
    if not run("check_studio.py"):
        sys.exit(1)
    with ThreadPoolExecutor(max_workers=3) as pool:
        results = list(pool.map(run, suites))
    sys.exit(0 if all(results) else 1)
