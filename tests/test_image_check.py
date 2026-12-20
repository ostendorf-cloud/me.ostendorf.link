# SPDX-License-Identifier: Apache-2.0
"""Tests of the findings of the image check. They run without a container engine."""

import sys
import unittest
from pathlib import Path
from unittest import mock

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))

import image_check  # noqa: E402

GOOD_CONFIG = {
    "User": "65532:65532",
    "Entrypoint": ["/static-server"],
    "Labels": {name: "x" for name in image_check.REQUIRED_LABELS},
}
GOOD_CONTAINER = {
    "HostConfig": {
        "ReadonlyRootfs": True,
        "SecurityOpt": ["no-new-privileges"],
        "NetworkMode": "none",
    },
    "EffectiveCaps": None,
    "BoundingCaps": None,
}
GOOD_HEADERS = {
    "Content-Security-Policy": "default-src 'self'; object-src 'none'; frame-ancestors 'none'",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "same-origin",
    "Cross-Origin-Opener-Policy": "same-origin",
}


class ImageFindings(unittest.TestCase):
    def test_a_good_image_has_none(self) -> None:
        self.assertEqual(image_check.image_findings(GOOD_CONFIG), [])

    def test_root_is_found(self) -> None:
        findings = image_check.image_findings({**GOOD_CONFIG, "User": ""})
        self.assertEqual(len(findings), 1)
        self.assertIn("runs as", findings[0])

    def test_a_shell_entrypoint_is_found(self) -> None:
        findings = image_check.image_findings({**GOOD_CONFIG, "Entrypoint": ["/bin/sh"]})
        self.assertIn("entrypoint", findings[0])

    def test_a_missing_label_is_found(self) -> None:
        labels = dict(GOOD_CONFIG["Labels"])
        del labels["org.opencontainers.image.licenses"]
        findings = image_check.image_findings({**GOOD_CONFIG, "Labels": labels})
        self.assertEqual(findings, ["the label org.opencontainers.image.licenses is missing"])


class ContainerFindings(unittest.TestCase):
    def test_a_hardened_container_has_none(self) -> None:
        self.assertEqual(image_check.container_findings(GOOD_CONTAINER, True), [])

    def test_a_writable_file_system_is_found(self) -> None:
        host = {**GOOD_CONTAINER["HostConfig"], "ReadonlyRootfs": False}
        findings = image_check.container_findings({**GOOD_CONTAINER, "HostConfig": host}, True)
        self.assertEqual(findings, ["the root file system is writable"])

    def test_capabilities_are_found(self) -> None:
        findings = image_check.container_findings(
            {**GOOD_CONTAINER, "BoundingCaps": ["CAP_KILL"]}, True
        )
        self.assertEqual(findings, ["the container holds capabilities"])

    def test_privilege_gain_is_found(self) -> None:
        host = {**GOOD_CONTAINER["HostConfig"], "SecurityOpt": []}
        findings = image_check.container_findings({**GOOD_CONTAINER, "HostConfig": host}, True)
        self.assertEqual(findings, ["the container may gain privileges"])

    def test_the_network_counts_only_for_an_isolated_run(self) -> None:
        host = {**GOOD_CONTAINER["HostConfig"], "NetworkMode": "bridge"}
        container = {**GOOD_CONTAINER, "HostConfig": host}
        self.assertEqual(len(image_check.container_findings(container, True)), 1)
        self.assertEqual(image_check.container_findings(container, False), [])


class HeaderFindings(unittest.TestCase):
    def test_good_headers_have_none(self) -> None:
        self.assertEqual(image_check.header_findings(GOOD_HEADERS), [])

    def test_header_names_are_case_insensitive(self) -> None:
        lowered = {key.lower(): value for key, value in GOOD_HEADERS.items()}
        self.assertEqual(image_check.header_findings(lowered), [])

    def test_unsafe_code_is_found(self) -> None:
        headers = {
            **GOOD_HEADERS,
            "Content-Security-Policy": GOOD_HEADERS["Content-Security-Policy"]
            + "; script-src 'unsafe-inline'",
        }
        self.assertEqual(image_check.header_findings(headers), ["the policy allows unsafe code"])

    def test_webassembly_is_no_unsafe_code(self) -> None:
        policy = GOOD_HEADERS["Content-Security-Policy"] + "; script-src 'self' 'wasm-unsafe-eval'"
        headers = {**GOOD_HEADERS, "Content-Security-Policy": policy}
        self.assertEqual(image_check.header_findings(headers), [])

    def test_a_missing_header_is_found(self) -> None:
        headers = {
            key: value for key, value in GOOD_HEADERS.items() if key != "X-Content-Type-Options"
        }
        self.assertEqual(len(image_check.header_findings(headers)), 1)


class Commands(unittest.TestCase):
    def test_the_hardened_run_has_every_flag(self) -> None:
        command = image_check.hardened_run_command("podman", "c", "i", {"A": "1"}, False)
        for flag in (
            "--read-only",
            "--cap-drop=ALL",
            "--security-opt=no-new-privileges",
            "--network=none",
        ):
            self.assertIn(flag, command)
        self.assertEqual(command[-1], "i")
        self.assertIn("A=1", command)

    def test_a_published_run_has_a_network_and_a_loopback_port(self) -> None:
        command = image_check.hardened_run_command("podman", "c", "i", {}, True)
        self.assertNotIn("--network=none", command)
        self.assertIn("127.0.0.1::3000", command)

    def test_the_site_image_is_built_from_the_root_on_the_base_of_its_containerfile(self) -> None:
        command = image_check.build_site_command("podman", "img")
        self.assertEqual(command[-1], ".")
        self.assertNotIn("--build-arg", command)
        self.assertIn("build/site/Containerfile", command)

    def test_the_page_and_the_example_settings_fit_each_other(self) -> None:
        self.assertTrue(image_check.PAGE.startswith("/"))
        self.assertIn("STATIC_SERVER_PUBLIC_URL", image_check.EXAMPLE_ENV)
        self.assertIn(image_check.IMPRINT, image_check.EXAMPLE_ENV.values())
        self.assertIn(image_check.PRIVACY_PAGE, image_check.EXAMPLE_ENV.values())


class Assets(unittest.TestCase):
    page = '<link rel="icon" type="image/svg+xml" href="/favicon.svg"><script src="/_nuxt/a.js">'

    def test_the_paths_of_the_favicon_and_a_nuxt_asset_are_read(self) -> None:
        self.assertEqual(
            image_check.asset_paths(self.page),
            {"favicon": "/favicon.svg", "_nuxt asset": "/_nuxt/a.js"},
        )

    def test_an_asset_that_is_not_served_is_found(self) -> None:
        with mock.patch.object(image_check, "fetch", return_value=(404, {}, "")):
            findings = image_check.asset_findings(self.page, "http://127.0.0.1:1")
        self.assertEqual(len(findings), 2)
        self.assertIn("favicon /favicon.svg is not served", findings[0])

    def test_a_page_without_assets_is_found(self) -> None:
        findings = image_check.asset_findings("<html>", "http://127.0.0.1:1")
        self.assertEqual(len(findings), 2)


REPORT = """hosting:
  provider: Own hardware
logs:
  fields: [time]
forms: []
third_parties:
  - name: Cloudflare
    purpose: Proxy
storage:
  - key: ui-color-mode
    purpose: Color mode
"""


class Privacy(unittest.TestCase):
    def test_origins_are_read_from_a_policy(self) -> None:
        policy = "default-src 'self'; img-src 'self' https://cdn.example.org data:"
        self.assertEqual(image_check.csp_origins(policy), ["https://cdn.example.org"])

    def test_storage_keys_are_read_from_code(self) -> None:
        texts = [
            "window.localStorage.getItem('ui-color-mode')",
            'sessionStorage.setItem("draft", x)',
            "colorMode: { storageKey: 'other' }",
        ]
        self.assertEqual(image_check.storage_keys(texts), {"ui-color-mode", "draft", "other"})

    def test_a_complete_report_has_no_finding(self) -> None:
        self.assertEqual(
            image_check.privacy_findings(REPORT, [], {"ui-color-mode"}, cookies=False), []
        )

    def test_an_origin_that_the_report_does_not_name_is_found(self) -> None:
        findings = image_check.privacy_findings(
            REPORT, ["https://cdn.example.org"], {"ui-color-mode"}, cookies=False
        )
        self.assertEqual(len(findings), 1)
        self.assertIn("cdn.example.org", findings[0])

    def test_a_key_without_an_entry_is_found(self) -> None:
        findings = image_check.privacy_findings(REPORT, [], {"ui-color-mode", "draft"}, False)
        self.assertEqual(findings, ["privacy.yaml has no storage entry for the key draft"])

    def test_a_cookie_is_found(self) -> None:
        self.assertEqual(len(image_check.privacy_findings(REPORT, [], set(), cookies=True)), 1)

    def test_a_missing_section_is_found(self) -> None:
        findings = image_check.privacy_findings(REPORT.replace("forms: []\n", ""), [], set(), False)
        self.assertEqual(findings, ["privacy.yaml has no forms"])

    def test_the_report_of_the_repository_covers_the_site(self) -> None:
        self.assertEqual(image_check.check_privacy("default-src 'self'"), [])

    def test_the_legal_links_of_a_page_are_read(self) -> None:
        body = '<a href="https://legal.example.com/imprint">i</a><a href="https://x.test/">x</a>'
        self.assertEqual(image_check.footer_links(body), ["https://legal.example.com/imprint"])


if __name__ == "__main__":
    unittest.main()
