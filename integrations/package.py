"""Build portable archives from a single skill and explicit client manifests."""
import json
import sys
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

root = Path(__file__).resolve().parent
output = Path(sys.argv[1]) if len(sys.argv) > 1 else root.parent / "dist"
output.mkdir(parents=True, exist_ok=True)
skill = Path("skills/build-app")
shared = [
    skill / "SKILL.md", skill / "examples/timer.html", skill / "examples/list.html",
    skill / "examples/showcase.html"
]
clients = {
    "chatgpt": ("plugin.json", "mcp.json"),
    "claude": (".claude-plugin/plugin.json", ".mcp.json"),
    "cursor": (".cursor-plugin/plugin.json", "mcp.json"),
}
for client, (manifest, config) in clients.items():
    files = {p: (root / client / p).read_bytes() for p in (manifest, config, "README.md")}
    files.update({str(p.as_posix()): (root.parent / p).read_bytes() for p in shared})
    assert json.loads(files[manifest])["name"] == "micro-studio"
    servers = json.loads(files[config])["mcpServers"]
    assert list(servers) == ["micro-studio"]
    assert servers["micro-studio"]["url"] == "https://micro.mu/mcp?tools=apps"
    path = output / f"micro-studio-{client}.zip"
    with ZipFile(path, "w") as archive:
        for name, data in files.items():
            archive.writestr(ZipInfo(name), data, compress_type=ZIP_DEFLATED)
    with ZipFile(path) as archive:
        assert archive.testzip() is None
    print(path)
