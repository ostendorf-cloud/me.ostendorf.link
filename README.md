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

me.ostendorf.link lists the channels and contact details of Simon Ostendorf. It has two profiles, `vtech` for event technology (the start page) and `dev` for development, each in German and English. A visitor switches the profile, the language and the color mode (light, dark or system) in the header, and can save a contact card as a VCF file. The site has its own imprint and privacy page.

The site is static. It is built once with Nuxt, prerendered to HTML and served by [static-server](https://github.com/ostendorf-cloud/static-server). It sets no cookie and runs no tracking. It stores the color mode and the language in the browser, each only after a choice.

The pages live at `/de-DE/vtech`, `/en-US/vtech`, `/de-DE/dev` and `/en-US/dev`. The address `/` leads to the start profile in the stored language, else in the one of the browser, and `/de-DE` and `/en-US` lead to it in that language. The legal pages are `/de-DE/imprint`, `/en-US/imprint`, `/de-DE/privacy` and `/en-US/privacy`; `/imprint` and `/privacy` lead to them. `/contact.vcf` is the contact card. The old address `more.ostendorf.link` redirects here at the Cloudflare edge and keeps path and query.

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
| `STATIC_SERVER_VAR_OPERATOR_NAME`, `_STREET`, `_POSTAL_CODE`, `_CITY`, `_EMAIL` | The operator that the imprint and the privacy page name. Both pages show their text only when all five are set. |
| `STATIC_SERVER_VAR_OPERATOR_COUNTRY`, `_PHONE`, `_REPRESENTATIVE`, `_REGISTER`, `_VAT_ID`, `_CONTENT_RESPONSIBLE`, `_DATA_PROTECTION` | Optional. Each one adds its line. |
| `STATIC_SERVER_VAR_PRIVACY_SELF_HOSTING` | Privacy page: hosting on own hardware in Germany. |
| `STATIC_SERVER_VAR_PRIVACY_HETZNER_HOSTING` | Privacy page: hosting on a rented server in the European Union. Set one of the two hosting variables. |
| `STATIC_SERVER_VAR_PRIVACY_CLOUDFLARE` | Privacy page: delivery through the proxy of Cloudflare. |
| `STATIC_SERVER_VAR_PRIVACY_HETZNER_MAIL` | Privacy page: a mail server rented from Hetzner. |

Any non-empty value turns a `PRIVACY_` block on, even `false`. The values are ASCII only. The legal texts describe the sites of their author: if you run this image for a site of your own, leave the operator empty and set the two addresses to pages of your own.

## ☸️ Install the chart

The chart sets these variables from its values. Each release publishes the image `ghcr.io/ostendorf-cloud/me.ostendorf.link` and the chart as OCI artifacts, both signed with cosign.

```sh
helm install me-ostendorf-link oci://ghcr.io/ostendorf-cloud/charts/me.ostendorf.link \
  --version <version> \
  --set ingressEnabled=true \
  --set ingressHost=me.example.com \
  --set imprintUrl=https://me.example.com/imprint \
  --set privacyUrl=https://me.example.com/privacy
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
