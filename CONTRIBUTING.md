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
- `scripts/vcard.py`: writes `apps/site/public/contact.vcf` from that file. Run `task generate` after a change and commit the file.
- `build/site`: the image. `Containerfile`, the manifest of `static-server` and the placeholders of the build.
- `charts/me.ostendorf.link`: the Helm chart. `release-me.yaml` and `.github/workflows/release.yaml` release the image and the chart; `scripts/release.py` holds the publish steps. A release writes `CHANGELOG.md`.
- `privacy.yaml`: the privacy report. It changes in the same pull request as the processing it describes.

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
