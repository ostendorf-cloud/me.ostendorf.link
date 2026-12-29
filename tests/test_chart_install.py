# SPDX-License-Identifier: Apache-2.0
"""Tests of the pure parts of the chart install check."""

import json
import sys
import unittest
from pathlib import Path
from unittest.mock import call, patch

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))

import chart_install  # noqa: E402


class Layouts(unittest.TestCase):
    def test_every_layout_has_a_values_file_that_exists(self) -> None:
        for values, _ in chart_install.LAYOUTS.values():
            self.assertTrue((chart_install.CHART / "ci" / values).is_file(), values)

    def test_every_layout_asks_for_the_page_and_the_robots_file(self) -> None:
        for _, expectations in chart_install.LAYOUTS.values():
            paths = {e.path for e in expectations}
            self.assertEqual(paths, {"/de-DE/vtech/", "/de-DE/imprint/", "/robots.txt"})


class NegativeCase(unittest.TestCase):
    def test_the_patch_points_the_service_at_a_port_without_a_listener(self) -> None:
        command = chart_install.break_service_command()
        self.assertIn(chart_install.service_name(), command)
        self.assertIn(f'"targetPort":{chart_install.WRONG_PORT}', command[-1])
        self.assertNotEqual(chart_install.WRONG_PORT, 3000)


class Diagnosis(unittest.TestCase):
    def test_a_failed_test_prints_the_pods_their_description_and_their_logs(self) -> None:
        commands = [" ".join(c) for c in chart_install.diagnostic_commands("ns")]
        self.assertTrue(any(c.endswith("get pods --output wide") for c in commands))
        self.assertTrue(any("describe pods" in c for c in commands))
        self.assertTrue(any("logs" in c and "--all-containers" in c for c in commands))
        self.assertTrue(any("get events" in c for c in commands))
        self.assertTrue(all("--namespace ns" in c for c in commands))


class Commands(unittest.TestCase):
    def test_the_install_uses_the_local_images_and_never_pulls(self) -> None:
        command = chart_install.install_command("host-values.yaml")
        self.assertIn("imagePullPolicy=Never", command)
        self.assertIn("imageTag=local", command)
        self.assertIn("imageRepository=localhost/me-ostendorf-link", command)

    def test_the_install_leaves_out_the_httproutes_that_the_cluster_cannot_hold(self) -> None:
        self.assertIn("httpRouteEnabled=false", chart_install.install_command("host-values.yaml"))

    def test_the_site_image_is_built_on_the_base_of_its_containerfile(self) -> None:
        commands = chart_install.build_commands("podman")
        self.assertEqual(len(commands), 1)
        for command in commands:
            self.assertNotIn("--build-arg", command)
            self.assertEqual(command[-1], ".")


class Cluster(unittest.TestCase):
    def test_the_cluster_image_is_pinned_by_tag_and_digest(self) -> None:
        pattern = r"^docker\.io/rancher/k3s:v\d+\.\d+\.\d+-k3s\d+@sha256:[a-f0-9]{64}$"
        self.assertRegex(chart_install.K3S_IMAGE, pattern)

    def test_the_cluster_keeps_the_policy_controller_and_stays_on_the_loopback(self) -> None:
        command = chart_install.cluster_command("docker", 6500)
        self.assertIn("--privileged", command)
        self.assertIn("127.0.0.1:6500:6443", command)
        disabled = [command[i + 1] for i, c in enumerate(command) if c == "--disable"]
        self.assertIn("traefik", disabled)
        self.assertNotIn("--disable-network-policy", command)

    def test_the_install_waits_for_jobs_rolls_back_and_turns_the_policy_on(self) -> None:
        command = chart_install.install_command("host-values.yaml")
        for flag in ("--wait", "--wait-for-jobs", "--rollback-on-failure"):
            self.assertIn(flag, command)
        self.assertIn("networkPolicyEnabled=true", command)
        source = next(c for c in command if c.startswith("networkPolicyIngressFrom="))
        self.assertIn(chart_install.CLIENT_NAMESPACE, source)

    def test_the_test_image_is_the_pin_of_values_yaml(self) -> None:
        self.assertRegex(chart_install.test_image(), r"^[^:@\s]+:[^@\s]+@sha256:[a-f0-9]{64}$")

    def test_the_namespaces_differ(self) -> None:
        names = {
            chart_install.CLIENT_NAMESPACE,
            chart_install.OTHER_NAMESPACE,
            chart_install.NAMESPACE,
        }
        self.assertEqual(len(names), 3)

    def test_the_client_pods_use_the_test_image(self) -> None:
        commands = chart_install.client_pod_commands("ns")
        self.assertTrue(any(chart_install.test_image() in c for c in commands))
        joined = [" ".join(c) for c in commands]
        account = next(i for i, c in enumerate(joined) if "serviceaccount/default" in c)
        run_pod = next(i for i, c in enumerate(joined) if " run client " in c)
        self.assertLess(account, run_pod)
        self.assertTrue(all("ns" in c for c in commands))


class Metrics(unittest.TestCase):
    def test_only_the_upgrade_enables_metrics_with_separate_peers(self) -> None:
        initial = chart_install.install_command("host-values.yaml")
        self.assertNotIn("metricsEnabled=true", initial)
        upgrade = chart_install.install_command("host-values.yaml", metrics=True)
        self.assertIn("metricsEnabled=true", upgrade)
        for key, namespace in [
            ("networkPolicyIngressFrom", chart_install.CLIENT_NAMESPACE),
            ("networkPolicyMetricsFrom", chart_install.OTHER_NAMESPACE),
        ]:
            value = next(arg.split("=", 1)[1] for arg in upgrade if arg.startswith(key + "="))
            labels = {"kubernetes.io/metadata.name": namespace}
            self.assertEqual(json.loads(value), [{"namespaceSelector": {"matchLabels": labels}}])

    def test_policy_accepts_only_timeouts_and_confirmed_refusals(self) -> None:
        with patch.object(chart_install, "run") as run:
            for code in (6, 7, 22):
                run.side_effect = RuntimeError(f"command terminated with exit code {code}")
                with self.assertRaises(RuntimeError):
                    chart_install.check_policy("host", "ns", "url")
            run.side_effect = RuntimeError("command terminated with exit code 28")
            self.assertEqual(chart_install.check_policy("host", "ns", "url"), [])
            run.side_effect = RuntimeError(
                "* connect to 10.0.0.1 port 9091 failed: Connection refused\n"
                "command terminated with exit code 7"
            )
            self.assertEqual(chart_install.check_policy("host", "ns", "url"), [])
            self.assertIn("--verbose", run.call_args.args[0])
            run.side_effect = None
            self.assertTrue(chart_install.check_policy("host", "ns", "url"))

    def test_refusal_from_the_allowed_namespace_fails_the_check(self) -> None:
        _, expectations = chart_install.LAYOUTS["host"]
        pages = [item.contains for item in expectations]
        refusal = RuntimeError("Connection refused\ncommand terminated with exit code 7")
        for path, responses in [
            ("/healthz", pages),
            ("/metrics", (pages + ["ok"]) * 2),
        ]:
            with (
                self.subTest(path=path),
                patch.object(chart_install, "run"),
                patch.object(chart_install, "check_policy", return_value=[]),
                patch.object(chart_install, "fetch", side_effect=[*responses, refusal]) as fetch,
                self.assertRaisesRegex(RuntimeError, "Connection refused"),
            ):
                chart_install.check_layout("host")
            self.assertTrue(fetch.call_args.args[1].endswith(path))

    def test_upgrade_checks_both_services_from_opposite_namespaces(self) -> None:
        client = chart_install.CLIENT_NAMESPACE
        other = chart_install.OTHER_NAMESPACE
        metrics = "http://site-me-ostendorf-link-metrics.me-ostendorf-link.svc:9091/metrics"
        http = chart_install.service_url("/healthz")
        values, expectations = chart_install.LAYOUTS["host"]
        pages = [item.contains for item in expectations]
        for body in ("# TYPE static_server_http_requests_total counter", "<html>"):
            with (
                self.subTest(body=body),
                patch.object(chart_install, "run"),
                patch.object(chart_install, "install") as install,
                patch.object(
                    chart_install, "fetch", side_effect=(pages + ["ok"]) * 2 + [body]
                ) as fetch,
                patch.object(chart_install, "check_policy", return_value=[]) as policy,
            ):
                findings = chart_install.check_layout("host")
                self.assertEqual(bool(findings), body == "<html>")
                self.assertEqual(
                    install.call_args_list,
                    [call(values, metrics=False), call(values, metrics=True)],
                )
                requests = [call(client, chart_install.service_url(e.path)) for e in expectations]
                self.assertEqual(
                    fetch.call_args_list,
                    (requests + [call(client, http)]) * 2 + [call(other, metrics)],
                )
                self.assertEqual(
                    policy.call_args_list,
                    [
                        call("host", other, http),
                        call("host", other, http),
                        call("host", client, metrics),
                    ],
                )


class Retry(unittest.TestCase):
    def test_a_command_with_output_passes(self) -> None:
        self.assertEqual(chart_install.retry(["echo", "node"], timeout=0).strip(), "node")

    def test_a_command_that_succeeds_without_output_does_not_pass(self) -> None:
        with self.assertRaises(RuntimeError):
            chart_install.retry(["true"], timeout=0)

    def test_a_failing_command_raises_after_the_timeout(self) -> None:
        with self.assertRaises(RuntimeError):
            chart_install.retry(["false"], timeout=0)


class Missing(unittest.TestCase):
    def test_an_answer_without_the_text_is_reported(self) -> None:
        expectation = chart_install.Expectation("/x", "https://example.com/x")
        self.assertEqual(len(chart_install.missing([expectation], {expectation: "nothing"})), 1)
        self.assertEqual(
            chart_install.missing([expectation], {expectation: "see https://example.com/x"}), []
        )
        self.assertEqual(len(chart_install.missing([expectation], {})), 1)


if __name__ == "__main__":
    unittest.main()
