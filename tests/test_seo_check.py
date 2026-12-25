# SPDX-License-Identifier: Apache-2.0
"""Tests of the search engine checks, on pages written for the test."""

import struct
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))

import seo_check  # noqa: E402

BASE = "https://example.com"
URL = BASE + "/de-DE/vtech"


def picture_tags(without: str = "", origin: str = BASE) -> str:
    tags = {
        "og:image": f"{origin}/og.png",
        "og:image:width": "1200",
        "og:image:height": "630",
        "og:image:alt": "What the picture shows",
        "twitter:image": f"{origin}/og.png",
    }
    return "".join(
        f'<meta property="{key}" content="{value}">'
        for key, value in tags.items()
        if key != without
    )


def png(width: int, height: int) -> bytes:
    header = b"\x89PNG\r\n\x1a\n" + struct.pack(">I", 13) + b"IHDR"
    return header + struct.pack(">II", width, height)


def page_html(**changes: str) -> str:
    parts = {
        "lang": "de-DE",
        "title": "A page",
        "description": '<meta name="description" content="About the page">',
        "canonical": f'<link rel="canonical" href="{URL}">',
        "alternates": "".join(
            f'<link rel="alternate" hreflang="{code}" href="{BASE}/{code}/vtech">'
            for code in ("de-DE", "en-US", "x-default")
        ),
        "og": "".join(
            f'<meta property="{key}" content="https://example.com/og.png">'
            for key in ("og:title", "og:description", "og:url", "og:type")
        )
        + '<meta name="twitter:card" content="summary_large_image">'
        + picture_tags(),
        "body": "<h1>Page</h1>",
        **changes,
    }
    return (
        f'<html lang="{parts["lang"]}"><head><title>{parts["title"]}</title>{parts["description"]}'
        f"{parts['canonical']}{parts['alternates']}{parts['og']}</head><body>{parts['body']}</body></html>"
    )


def findings(**changes: str) -> list[str]:
    page = seo_check.parse_page(page_html(**changes))
    return seo_check.check_page(page, URL, "", seo_check.LOCALES)


class CheckPage(unittest.TestCase):
    def test_a_complete_page_has_no_finding(self) -> None:
        self.assertEqual(findings(), [])

    def test_a_missing_title_is_found(self) -> None:
        self.assertIn("no title", findings(title=""))

    def test_a_missing_description_is_found(self) -> None:
        self.assertIn("no description", findings(description=""))

    def test_two_h1_are_found(self) -> None:
        self.assertIn("2 h1 elements, want 1", findings(body="<h1>A</h1><h1>B</h1>"))

    def test_a_canonical_link_to_another_page_is_found(self) -> None:
        other = '<link rel="canonical" href="https://example.com/other">'
        self.assertTrue(any("canonical link is" in item for item in findings(canonical=other)))

    def test_a_missing_alternate_is_found(self) -> None:
        only_english = (
            '<link rel="alternate" hreflang="de-DE" href="https://example.com/de-DE/vtech">'
        )
        result = findings(alternates=only_english)
        self.assertIn("no alternate link for en-US", result)
        self.assertIn("no alternate link for x-default", result)

    def test_an_alternate_on_another_origin_is_found(self) -> None:
        wrong = "".join(
            f'<link rel="alternate" hreflang="{code}" href="https://other.example.org/{code}">'
            for code in ("de-DE", "en-US", "x-default")
        )
        self.assertTrue(any("want it below" in item for item in findings(alternates=wrong)))

    def test_a_preview_picture_on_another_origin_is_found(self) -> None:
        og = picture_tags(origin="https://cdn.example.org")
        self.assertTrue(any("not on the origin" in item for item in findings(og=og)))

    def test_missing_data_of_the_preview_picture_is_found(self) -> None:
        for key in ("og:image", "og:image:width", "og:image:height", "og:image:alt"):
            with self.subTest(key):
                self.assertIn(f"no {key}", findings(og=picture_tags(without=key)))
        self.assertIn("no twitter:image", findings(og=picture_tags(without="twitter:image")))

    def test_structured_data_must_be_json(self) -> None:
        bad = '<script type="application/ld+json">{nope</script>'
        self.assertIn("the structured data is no JSON", findings(body="<h1>x</h1>" + bad))


class Helpers(unittest.TestCase):
    def test_reads_the_addresses_of_a_sitemap(self) -> None:
        text = (
            "<urlset><url><loc>https://a/x</loc></url><url><loc> https://a/y </loc></url></urlset>"
        )
        self.assertEqual(seo_check.parse_sitemap(text), ["https://a/x", "https://a/y"])

    def test_reads_the_size_of_a_png(self) -> None:
        header = (
            b"\x89PNG\r\n\x1a\n" + struct.pack(">I", 13) + b"IHDR" + struct.pack(">II", 1200, 630)
        )
        self.assertEqual(seo_check.png_size(header), (1200, 630))
        self.assertIsNone(seo_check.png_size(b"GIF89a" + bytes(30)))

    def test_titles_must_differ(self) -> None:
        result = seo_check.check_unique_titles(
            {"https://a/1": "Same", "https://a/2": "Same", "https://a/3": "Other"}
        )
        self.assertEqual(len(result), 1)
        self.assertIn("https://a/2", result[0])

    def test_the_language_of_an_address(self) -> None:
        self.assertEqual(seo_check.locale_of("https://a/en-US/vtech", ""), "en-US")
        self.assertEqual(seo_check.locale_of("https://a/x", ""), "de-DE")


class CheckSite(unittest.TestCase):
    def serve(self, files: dict[str, tuple[int, bytes]]) -> seo_check.Fetch:
        def get(url: str) -> tuple[int, dict[str, str], bytes]:
            status, body = files.get(url, (404, b""))
            return (
                status,
                {"Content-Type": "image/png" if url.endswith(".png") else "text/html"},
                body,
            )

        return get

    def test_a_site_whose_robots_names_no_sitemap_fails(self) -> None:
        get = self.serve({"https://a/robots.txt": (200, b"User-agent: *\n")})
        result = seo_check.check_site("s", "https://a", "", "/sitemap.xml", get=get)
        self.assertTrue(any("does not name" in item for item in result))

    def test_a_listed_page_that_answers_404_fails(self) -> None:
        get = self.serve(
            {
                "https://a/robots.txt": (200, b"Sitemap: https://a/sitemap.xml\n"),
                "https://a/sitemap.xml": (
                    200,
                    b"<urlset><url><loc>https://a/de-DE/vtech</loc></url></urlset>",
                ),
            }
        )
        result = seo_check.check_site("s", "https://a", "", "/sitemap.xml", get=get)
        self.assertIn("s: https://a/de-DE/vtech answers 404", result)

    def test_a_missing_extra_sitemap_in_robots_fails(self) -> None:
        get = self.serve(
            {
                "https://a/robots.txt": (200, b"Sitemap: https://a/sitemap.xml\n"),
                "https://a/sitemap.xml": (200, b"<urlset></urlset>"),
            }
        )
        result = seo_check.check_site(
            "s", "https://a", "", "/sitemap.xml", ["https://a/docs/sitemap_index.xml"], get=get
        )
        self.assertTrue(any("robots.txt does not name https://a/docs" in item for item in result))

    def picture_findings(self, answer: tuple[int, bytes] | None) -> list[str]:
        """The findings about pictures of a site with two pages. Only the second differs."""
        pages = ["https://a/de-DE/vtech", "https://a/en-US/vtech"]
        files = {
            "https://a/robots.txt": (200, b"Sitemap: https://a/sitemap.xml\n"),
            "https://a/sitemap.xml": (
                200,
                "".join(f"<loc>{page}</loc>" for page in pages).encode(),
            ),
            "https://a/1.png": (200, png(1200, 630)),
        }
        for number, page in enumerate(pages, 1):
            tag = f'<meta property="og:image" content="https://a/{number}.png">'
            files[page] = (200, tag.encode())
        if answer:
            files["https://a/2.png"] = answer
        result = seo_check.check_site("s", "https://a", "", "/sitemap.xml", get=self.serve(files))
        return [item for item in result if "preview picture" in item]

    def test_good_pictures_have_no_finding(self) -> None:
        self.assertEqual(self.picture_findings((200, png(1200, 630))), [])

    def test_a_picture_of_a_later_page_that_answers_404_fails(self) -> None:
        self.assertEqual(
            self.picture_findings(None), ["s: the preview picture https://a/2.png answers 404"]
        )

    def test_a_picture_that_is_no_png_fails(self) -> None:
        self.assertEqual(
            self.picture_findings((200, b"<html></html>")),
            ["s: the preview picture https://a/2.png is no PNG"],
        )

    def test_a_picture_of_the_wrong_size_fails(self) -> None:
        self.assertEqual(
            self.picture_findings((200, png(600, 315))),
            ["s: the preview picture https://a/2.png is 600x315, want 1200x630"],
        )


if __name__ == "__main__":
    unittest.main()
