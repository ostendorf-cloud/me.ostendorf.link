# Contributing

## Set up

```sh
mise install
git config core.hooksPath hooks/git
```

The commit hook needs `python3` on the path.

## Layout

- `apps/site`: the Nuxt site. Pages, components and styles are in `app/`, texts in `i18n/locales/`, the settings and the head in `shared/`.
- `apps/site/shared/contact.json`: the contact data. The page and the contact card read it.
- `apps/site/shared/links.json`: the handles and addresses of the links.
- `NOTICE`: lists the content files, which are all rights reserved. Add a new content file there, and to `EXEMPT_PATHS` in `scripts/license_files.py` when its type carries an SPDX line.
- `scripts/vcard.py`: writes `apps/site/public/contact.vcf` from that file. Run `task generate` after a change and commit the file.
- `apps/site/scripts/og-image.ts`: draws the link preview pictures `apps/site/public/og/*.png` from the message texts and the profile colors. Run `task generate:og-images` after a change of the name, a subtitle or a color, look at the pictures and commit them.
- `build/site`: the image. `Containerfile`, the manifest of `static-server` and the placeholders of the build.
- `charts/me.ostendorf.link`: the Helm chart. `release-me.yaml` and `.github/workflows/release.yaml` release the image and the chart; `scripts/release.py` holds the publish steps. A release writes `CHANGELOG.md`.

## Run

```sh
task dev     # development server with reload
task up      # the built image through Compose
```

## Checks

```sh
task check
```

`task --list-all` names every check. CI runs one job per check, named like the check.

## Commits and pull requests

The rules are the skills `commit` and `pull-request`: Conventional Commit, signed, signed off, squash merge. The checks `commit-subjects`, `commit-signoff` and `commit-signatures` enforce the first three.
