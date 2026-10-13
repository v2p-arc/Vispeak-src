"""Build the updater manifest (latest.json) from signed Windows and Linux release assets."""
from datetime import datetime, timezone
import json
from pathlib import Path
import sys
from urllib.parse import quote


def single(assets: Path, pattern: str) -> Path:
    matches = list(assets.glob(pattern))
    if len(matches) != 1:
        raise ValueError(f"Expected exactly one asset matching {pattern}, found {len(matches)}")
    return matches[0]


def prepare(repo: str, tag: str, version: str, notes: Path, assets: Path) -> None:
    def entry(package: Path) -> dict:
        signature = Path(str(package) + ".sig").read_text().strip()
        if not signature:
            raise ValueError(f"Missing signature for {package.name}")
        return {
            "url": f"https://github.com/{repo}/releases/download/{tag}/{quote(package.name)}",
            "signature": signature,
        }

    nsis = entry(single(assets, f"Vispeak_{version}_x64-setup.exe"))
    platforms = {
        "windows-x86_64": nsis,
        "windows-x86_64-nsis": nsis,
        "windows-x86_64-msi": entry(single(assets, f"Vispeak_{version}_x64_*.msi")),
    }
    targets = {
        "fedora": ("rpm", "linux-x86_64-rpm"),
        "ubuntu": ("deb", "linux-x86_64-ubuntu-deb"),
        "debian": ("deb", "linux-x86_64-debian-deb"),
    }
    for distro, (extension, target) in targets.items():
        platforms[target] = entry(single(assets, f"v{version}-{distro}-*.{extension}"))
    manifest = {
        "version": version,
        "notes": notes.read_text(),
        "pub_date": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%S.%f")[:-3] + "Z",
        "platforms": platforms,
    }
    (assets / "latest.json").write_text(json.dumps(manifest, indent=2) + "\n")


if __name__ == "__main__":
    prepare(sys.argv[1], sys.argv[2], sys.argv[3], Path(sys.argv[4]), Path(sys.argv[5]))
