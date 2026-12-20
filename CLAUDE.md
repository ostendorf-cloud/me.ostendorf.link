# me.ostendorf.link

The link page of Simon Ostendorf: a prerendered Nuxt site (`apps/site`) served by `static-server`.

- Conventions come from the plugin `ostendorf-cloud-skills` (`.claude/settings.json`). Read CONTRIBUTING.md for the layout and the checks.
- Tools come from `mise.toml`. Use `task`: `task dev`, `task up`, `task check`, `task generate`.
- Two profiles (`vtech`, `dev`), two languages (`de` default, `en`), the locale in the path.
- The phone number is in `apps/site/shared/contact.json` only. Run `task generate` after a change: the contact card `apps/site/public/contact.vcf` is committed and `check:vcard` compares it.
- No tracking, no cookie, no legal text in the site. The footer links come from the run-time settings `imprint_url` and `privacy_url`.
- `privacy.yaml` changes with the processing it describes.
