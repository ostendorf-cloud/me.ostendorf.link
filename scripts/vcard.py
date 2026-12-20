# SPDX-License-Identifier: Apache-2.0
"""Writes the contact card of the site as a vCard 3.0 file (RFC 2426).

The contact data is in `apps/site/shared/contact.json`, the file that the page reads too. The card
goes to `apps/site/public/contact.vcf`, where the build of the site picks it up. The file is
committed, and `check` fails when it differs from what this script writes, so the card never
drifts from the data.

Usage:
    python scripts/vcard.py write
    python scripts/vcard.py check
"""

from __future__ import annotations

import json
import sys
from collections.abc import Mapping, Sequence
from dataclasses import dataclass
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONTACT = ROOT / "apps" / "site" / "shared" / "contact.json"
OUTPUT = ROOT / "apps" / "site" / "public" / "contact.vcf"

# The longest physical line RFC 2426 allows, the line break not counted.
MAX_LINE_OCTETS = 75
CRLF = "\r\n"


class InvalidContactError(ValueError):
    """The contact cannot be written as a card."""


@dataclass(frozen=True)
class Contact:
    """What the card carries: a name, an optional phone, one email address and one website."""

    family: str
    email: str
    url: str
    given: str = ""
    phone: str = ""


def escape_text(value: str) -> str:
    """Escapes a TEXT value as RFC 2426 section 4 asks.

    A backslash, a semicolon and a comma get a backslash. A line break becomes the two characters
    `\\n`.
    """
    value = value.replace("\r\n", "\n").replace("\r", "\n")
    out: list[str] = []
    for char in value:
        if char in (chr(92), ";", ","):
            out.append("\\" + char)
        elif char == "\n":
            out.append("\\n")
        else:
            out.append(char)
    return "".join(out)


def fold(line: str) -> str:
    """Splits a content line into physical lines of at most 75 octets.

    A continuation line starts with one space, which counts toward its length. A UTF-8 sequence is
    never cut.
    """
    if len(line.encode("utf-8")) <= MAX_LINE_OCTETS:
        return line
    parts: list[str] = []
    current = ""
    size = 0
    for char in line:
        width = len(char.encode("utf-8"))
        if size + width > MAX_LINE_OCTETS:
            parts.append(current)
            current = " "
            size = 1
        current += char
        size += width
    parts.append(current)
    return CRLF.join(parts)


def validate(contact: Contact) -> None:
    """Raises InvalidContactError with every problem of the contact."""
    problems: list[str] = []
    for name, value, required in (
        ("family name", contact.family, True),
        ("given name", contact.given, False),
        ("phone", contact.phone, False),
        ("email", contact.email, True),
        ("url", contact.url, True),
    ):
        if required and not value.strip():
            problems.append(f"{name} is empty")
        try:
            value.encode("utf-8")
        except UnicodeEncodeError:
            problems.append(f"{name} is not valid UTF-8")
    if any(char.isspace() or ord(char) < 32 or ord(char) == 127 for char in contact.url):
        problems.append("url holds white space or a control character")
    if contact.url and not contact.url.startswith(("https://", "http://")):
        problems.append("url is not an http or https address")
    if problems:
        raise InvalidContactError("; ".join(problems))


def encode(contact: Contact) -> bytes:
    """The vCard text of a contact: CRLF line ends, values escaped, content lines folded."""
    validate(contact)
    lines = [
        "BEGIN:VCARD",
        "VERSION:3.0",
        f"N:{escape_text(contact.family)};{escape_text(contact.given)};;;",
        f"FN:{escape_text(f'{contact.given} {contact.family}'.strip())}",
    ]
    if contact.phone.strip():
        lines.append(f"TEL:{escape_text(contact.phone)}")
    # RFC 2426 types the URL as a URI, so it is written as given and never escaped.
    lines += [
        f"EMAIL;TYPE=INTERNET:{escape_text(contact.email)}",
        f"URL:{contact.url}",
        "END:VCARD",
    ]
    return "".join(fold(line) + CRLF for line in lines).encode("utf-8")


def contact_from(data: Mapping[str, object]) -> Contact:
    """The contact of the data file. A missing phone number is an empty one."""
    return Contact(
        given=str(data.get("givenName", "")),
        family=str(data.get("familyName", "")),
        phone=str(data.get("phone", "")),
        email=str(data.get("email", "")),
        url=str(data.get("url", "")),
    )


def card() -> bytes:
    """The card of the contact data file."""
    return encode(contact_from(json.loads(CONTACT.read_text(encoding="utf-8"))))


def main(argv: Sequence[str]) -> int:
    if len(argv) != 2 or argv[1] not in ("write", "check"):
        print("usage: vcard.py write|check", file=sys.stderr)
        return 2
    want = card()
    if argv[1] == "write":
        OUTPUT.parent.mkdir(parents=True, exist_ok=True)
        OUTPUT.write_bytes(want)
        return 0
    if not OUTPUT.is_file() or OUTPUT.read_bytes() != want:
        print(
            f"vcard: {OUTPUT.relative_to(ROOT)} is not what the script writes from "
            f"{CONTACT.relative_to(ROOT)}. Run task generate.",
            file=sys.stderr,
        )
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
