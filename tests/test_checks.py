# SPDX-License-Identifier: Apache-2.0
import json
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "scripts"))

import checks  # noqa: E402

APACHE = "Apache License\nVersion 2.0, January 2004\nhttp://www.apache.org/licenses/\n"


class LayoutTest(unittest.TestCase):
    def test_a_complete_tree_has_no_finding(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            for name in checks.REQUIRED:
                path = root / name
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_text("x", encoding="utf-8")
            self.assertEqual([], checks.check_layout(root, ["README.md", "apps"]))

    def test_a_changelog_is_part_of_the_layout(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            for name in checks.REQUIRED:
                path = root / name
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_text("x", encoding="utf-8")
            self.assertEqual([], checks.check_layout(root, ["CHANGELOG.md"]))

    def test_a_missing_file_and_an_unknown_entry_are_found(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            findings = checks.check_layout(root, ["stray"])
            self.assertIn("README.md is missing", findings)
            self.assertIn("stray is not part of the layout", findings)


class LicensesTest(unittest.TestCase):
    def write(self, root: Path, license_text: str, license_field: str) -> None:
        (root / "apps" / "site").mkdir(parents=True)
        (root / "LICENSE").write_text(license_text, encoding="utf-8")
        for name in ("package.json", "apps/site/package.json"):
            (root / name).write_text(json.dumps({"license": license_field}), encoding="utf-8")

    def test_apache_everywhere_passes(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            self.write(Path(tmp), APACHE, "Apache-2.0")
            self.assertEqual([], checks.check_licenses(Path(tmp)))

    def test_another_license_is_found(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            self.write(Path(tmp), "MIT License\n", "MIT")
            findings = checks.check_licenses(Path(tmp))
            self.assertEqual(3, len(findings))


if __name__ == "__main__":
    unittest.main()
