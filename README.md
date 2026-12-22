<div align="center">

<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/wordmark-dark.svg">
    <img src=".github/assets/wordmark.svg" alt="me.ostendorf.link" height="48">
  </picture>
</h1>

**The link page of Simon Ostendorf: one page for event technology, one for development**

[![License](https://img.shields.io/badge/license-Apache--2.0-00656e?style=flat-square&labelColor=24292f)](LICENSE)
[![CI](https://img.shields.io/github/actions/workflow/status/ostendorf-cloud/me.ostendorf.link/check.yaml?label=CI&style=flat-square&labelColor=24292f)](https://github.com/ostendorf-cloud/me.ostendorf.link/actions/workflows/check.yaml)
[![Scorecard](https://img.shields.io/ossf-scorecard/github.com/ostendorf-cloud/me.ostendorf.link?label=scorecard&style=flat-square&labelColor=24292f&color=00656e)](https://scorecard.dev/viewer/?uri=github.com/ostendorf-cloud/me.ostendorf.link)

**[🤝 Contributing](CONTRIBUTING.md)** · **[🔒 Security](SECURITY.md)**

</div>

---

## ✨ What it is

me.ostendorf.link lists the channels and contact details of Simon Ostendorf. It has two profiles, `vtech` for event technology (the start page) and `dev` for development, each in German and English. A visitor switches the profile, the language and the color mode (light, dark or system) in the header, and can save a contact card as a VCF file.

The site is static. It is built once with Nuxt, prerendered to HTML and served by [static-server](https://github.com/ostendorf-cloud/static-server). It sets no cookie, runs no tracking and stores one key in the browser: the chosen color mode.

The pages live at `/de-DE/vtech`, `/en-US/vtech`, `/de-DE/dev` and `/en-US/dev`. The addresses `/`, `/de-DE` and `/en-US` lead to the start profile. `/contact.vcf` is the contact card. The old address `more.ostendorf.link` redirects here at the Cloudflare edge and keeps path and query.

## 🚀 Quick start

You need `mise` and, for the image, a container engine such as Podman.

```sh
mise install
task up
```

Open `http://127.0.0.1:3200/`. It leads to `/de-DE/vtech`. `task dev` runs the development server with reload on the same address.

## ⚙️ Run the image

The image holds the built site and runs as `static-server`. Set these variables when you start it:

| Variable | Meaning |
|---|---|
| `STATIC_SERVER_PUBLIC_URL` | The public address of the site, for example `https://me.ostendorf.link`. Canonical links, alternate links and the sitemap carry it. |
| `STATIC_SERVER_VAR_IMPRINT_URL` | The address of the imprint. The footer link is removed when it is empty. |
| `STATIC_SERVER_VAR_PRIVACY_URL` | The address of the privacy policy. The footer link is removed when it is empty. |
| `STATIC_SERVER_VAR_REPOSITORY_URL` | The source repository. It defaults to this repository, and an empty value removes the links. |

## ☸️ Install the chart

The chart sets these variables from its values. Each release publishes the image `ghcr.io/ostendorf-cloud/me.ostendorf.link` and the chart as OCI artifacts, both signed with cosign.

```sh
helm install me-ostendorf-link oci://ghcr.io/ostendorf-cloud/charts/me.ostendorf.link \
  --version <version> \
  --set ingressEnabled=true \
  --set ingressHost=me.example.com \
  --set imprintUrl=https://example.com/imprint \
  --set privacyUrl=https://example.com/privacy
```

Every value is described in the [chart README](charts/me.ostendorf.link/README.md).

## 🛠️ Development

Building from source, the checks and the rules for commits are in [CONTRIBUTING.md](CONTRIBUTING.md).

## 🤝 Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## 🔒 Security

See [SECURITY.md](SECURITY.md).

## 📄 License

The code is under [Apache-2.0](LICENSE). The content, meaning texts, contact data and logos, is all rights reserved, see [NOTICE](NOTICE).
