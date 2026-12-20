# SPDX-License-Identifier: Apache-2.0
import sys
import unittest
from dataclasses import replace
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "scripts"))

import vcard  # noqa: E402

BASE = vcard.Contact(
    given="Erika",
    family="Example",
    phone="+00 000 0000000",
    email="contact@example.org",
    url="https://example.org",
)


def encode(contact: vcard.Contact) -> str:
    return vcard.encode(contact).decode("utf-8")


class CardTest(unittest.TestCase):
    def test_card(self) -> None:
        want = (
            "BEGIN:VCARD\r\n"
            "VERSION:3.0\r\n"
            "N:Example;Erika;;;\r\n"
            "FN:Erika Example\r\n"
            "TEL:+00 000 0000000\r\n"
            "EMAIL;TYPE=INTERNET:contact@example.org\r\n"
            "URL:https://example.org\r\n"
            "END:VCARD\r\n"
        )
        self.assertEqual(want, encode(BASE))

    def test_without_phone(self) -> None:
        got = encode(replace(BASE, phone=""))
        self.assertNotIn("TEL", got)
        self.assertIn("EMAIL;TYPE=INTERNET:contact@example.org\r\n", got)

    def test_family_name_only(self) -> None:
        got = encode(replace(BASE, given="", family="Example Company"))
        self.assertIn("N:Example Company;;;;\r\n", got)
        self.assertIn("FN:Example Company\r\n", got)

    def test_line_ends(self) -> None:
        got = encode(BASE)
        self.assertEqual(got.count("\n"), got.count("\r\n"))
        self.assertNotIn("\r", got.replace("\r\n", ""))
        self.assertTrue(got.endswith("END:VCARD\r\n"))


class EscapingTest(unittest.TestCase):
    def test_escapes(self) -> None:
        cases = {
            "comma in the given name": (
                replace(BASE, given="Erika, Dr."),
                "FN:Erika\\, Dr. Example\r\n",
            ),
            "semicolon in the family name": (
                replace(BASE, family="Exa;mple"),
                "N:Exa\\;mple;Erika;;;\r\n",
            ),
            "backslash in the phone": (replace(BASE, phone="+00\\1"), "TEL:+00\\\\1\r\n"),
            "line feed in the email": (
                replace(BASE, email="a\nb@example.org"),
                "EMAIL;TYPE=INTERNET:a\\nb@example.org\r\n",
            ),
            "CRLF in the email": (
                replace(BASE, email="a\r\nb@example.org"),
                "EMAIL;TYPE=INTERNET:a\\nb@example.org\r\n",
            ),
            "carriage return in the email": (
                replace(BASE, email="a\rb@example.org"),
                "EMAIL;TYPE=INTERNET:a\\nb@example.org\r\n",
            ),
            "comma in the url stays as written": (
                replace(BASE, url="https://example.org/a,b;c"),
                "URL:https://example.org/a,b;c\r\n",
            ),
        }
        for name, (contact, want) in cases.items():
            with self.subTest(name):
                self.assertIn(want, encode(contact))


class FoldingTest(unittest.TestCase):
    def test_long_lines_fold_without_cutting_a_sequence(self) -> None:
        long = "a" * 200
        cases = {
            "long ascii url": replace(BASE, url="https://example.org/" + long),
            "long ascii email": replace(BASE, email=long + "@example.org"),
            "long two octet names": replace(BASE, family="ü" * 120),
            "long three octet names": replace(BASE, given="€" * 90),
            "long four octet names": replace(BASE, given="😀" * 70),
        }
        for name, contact in cases.items():
            with self.subTest(name):
                raw = vcard.encode(contact)
                got = raw.decode("utf-8")
                lines = got.removesuffix("\r\n").split("\r\n")
                folded = False
                for line in lines:
                    self.assertLessEqual(len(line.encode("utf-8")), vcard.MAX_LINE_OCTETS, line)
                    folded = folded or line.startswith(" ")
                self.assertTrue(folded, "no continuation line in the output")
                unfolded = got.replace("\r\n ", "")
                self.assertNotIn("\r\n ", unfolded)
                self.assertIn(f"URL:{contact.url}\r\n", unfolded)

    def test_folds_at_the_limit(self) -> None:
        # "URL:" is 4 octets, so a 71 octet url makes a line of exactly 75 octets.
        contact = replace(BASE, url="https://" + "a" * (71 - len("https://")))
        self.assertNotIn("\r\n ", encode(contact))
        longer = replace(contact, url=contact.url + "a")
        self.assertIn("\r\n a\r\n", encode(longer))


class InvalidTest(unittest.TestCase):
    def test_invalid(self) -> None:
        cases = {
            "empty family name": replace(BASE, family=""),
            "blank family name": replace(BASE, family="  "),
            "empty email": replace(BASE, email=""),
            "empty url": replace(BASE, url=""),
            "url without a scheme": replace(BASE, url="example.org"),
            "url with a line feed": replace(BASE, url="https://example.org/\nEND:VCARD"),
            "url with a space": replace(BASE, url="https://example.org/a b"),
            "name that is not UTF-8": replace(BASE, given="Er\ud800ika"),
            "phone that is not UTF-8": replace(BASE, phone="+00\ud800"),
        }
        for name, contact in cases.items():
            with self.subTest(name), self.assertRaises(vcard.InvalidContactError):
                vcard.encode(contact)


class DataFileTest(unittest.TestCase):
    def test_card_of_the_data_file_is_valid(self) -> None:
        text = vcard.card().decode("utf-8")
        self.assertIn("FN:Simon Ostendorf\r\n", text)
        self.assertIn("EMAIL;TYPE=INTERNET:simon@ostendorf.dev\r\n", text)
        self.assertIn("URL:https://ostendorf.dev\r\n", text)

    def test_missing_phone_is_empty(self) -> None:
        contact = vcard.contact_from({"familyName": "A", "email": "a@b.c", "url": "https://b.c"})
        self.assertEqual("", contact.phone)


if __name__ == "__main__":
    unittest.main()
