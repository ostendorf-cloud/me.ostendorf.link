# SPDX-License-Identifier: Apache-2.0
"""The small checks of the layout and of the license of the repository.

Usage:
    python scripts/checks.py layout|licenses
"""

from __future__ import annotations

import json
import subprocess
import sys
from collections.abc import Sequence
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

import license_files  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent

# The files and directories every repository of the owner has, and that this one needs.
REQUIRED = (
    "README.md",
    "LICENSE",
    "CONTRIBUTING.md",
    "SECURITY.md",
    "CLAUDE.md",
    "Taskfile.yaml",
    "mise.toml",
    "renovate.json",
    "release-me.yaml",
    "privacy.yaml",
    "compose.yaml",
    ".claude/settings.json",
    ".github/workflows/check.yaml",
    ".github/workflows/release.yaml",
    "apps/site/package.json",
    "build/site/Containerfile",
    "charts/me.ostendorf.link/Chart.yaml",
    "build/site/static-server.yaml",
    "hooks/git/commit-msg",
)

# The top level of the repository. Anything else is a layout nobody agreed on.
TOP_LEVEL = frozenset(
    {
        ".claude",
        ".dockerignore",
        ".editorconfig",
        ".git",
        ".gitattributes",
        ".github",
        ".gitignore",
        ".npmrc",
        ".task",
        ".tmp",
        "CHANGELOG.md",
        "CLAUDE.md",
        "CONTRIBUTING.md",
        "LICENSE",
        "README.md",
        "SECURITY.md",
        "Taskfile.yaml",
        "apps",
        "build",
        "charts",
        "compose.yaml",
        "hooks",
        "mise.toml",
        "node_modules",
        "package.json",
        "pnpm-lock.yaml",
        "pnpm-workspace.yaml",
        "privacy.yaml",
        "release-me.yaml",
        "renovate.json",
        "ruff.toml",
        "scripts",
        "tests",
    }
)


def top_level_entries(root: Path) -> list[str]:
    """The top level names of the files that git lists: tracked ones and new ones not ignored."""
    result = subprocess.run(
        ["git", "ls-files", "--cached", "--others", "--exclude-standard", "-z"],
        cwd=root,
        check=False,
        capture_output=True,
        text=True,
        encoding="utf-8",
    )
    if result.returncode != 0:
        return sorted(entry.name for entry in root.iterdir())
    return sorted({path.split("/")[0] for path in result.stdout.split("\0") if path})


def check_layout(root: Path, entries: Sequence[str] | None = None) -> list[str]:
    """Findings for missing files and for unknown top level entries."""
    names = top_level_entries(root) if entries is None else entries
    findings = [f"{name} is missing" for name in REQUIRED if not (root / name).exists()]
    findings += [f"{name} is not part of the layout" for name in names if name not in TOP_LEVEL]
    return findings


def check_licenses(root: Path) -> list[str]:
    """Findings when the license file is not Apache-2.0 or a package says another license."""
    findings: list[str] = []
    identifier, _, _ = license_files.identify((root / "LICENSE").read_text(encoding="utf-8"))
    if identifier != "Apache-2.0":
        findings.append(f"LICENSE is {identifier}, want Apache-2.0")
    for name in ("package.json", "apps/site/package.json"):
        data = json.loads((root / name).read_text(encoding="utf-8"))
        if data.get("license") != "Apache-2.0":
            findings.append(f"{name} names the license {data.get('license')!r}, want Apache-2.0")
    return findings


def main(argv: Sequence[str]) -> int:
    checks = {"layout": check_layout, "licenses": check_licenses}
    if len(argv) != 2 or argv[1] not in checks:
        print("usage: checks.py layout|licenses", file=sys.stderr)
        return 2
    findings = checks[argv[1]](ROOT)
    for finding in findings:
        print(f"{argv[1]}: {finding}", file=sys.stderr)
    return 1 if findings else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
