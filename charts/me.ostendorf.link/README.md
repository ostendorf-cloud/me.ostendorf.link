# me.ostendorf.link chart

The link page of Simon Ostendorf, served by static-server.

The chart deploys the link page of Simon Ostendorf. The image starts from the static-server base image, so the site runs read-only as user 65532 and needs no volume. The public address and the links of the footer are settings of the running image, so one image runs on every host.

No routing resource is created by default. Turn on `ingressEnabled` or `httpRouteEnabled` and set `ingressHost`.

```sh
helm install me-ostendorf-link oci://ghcr.io/ostendorf-cloud/charts/me.ostendorf.link \
  --version <version> \
  --set ingressEnabled=true \
  --set ingressHost=me.example.com \
  --set imprintUrl=https://me.example.com/imprint \
  --set privacyUrl=https://me.example.com/privacy \
  --values operator.yaml
```

The site has its own imprint and privacy page. `operator.yaml` holds the block `operator` with the person they name, and the values `privacy*` choose the blocks of the privacy page. Without `name`, `street`, `postalCode`, `city` and `email` the pages show only their title and one sentence. The legal texts describe the sites of their author: if you run a site of your own, leave `operator` empty and set the two addresses to pages of your own.

## Values

| Key | Type | Default | Description |
|-----|------|---------|-------------|
| affinity | object | `{}` | Affinity. |
| behindTlsProxy | bool | `false` | A proxy ends TLS in front of the server. The server then sends `Strict-Transport-Security`. |
| extraEnv | list | `[]` | Extra environment variables of the container, as a list of Kubernetes `env` entries. A name that the chart sets itself, any `STATIC_SERVER_` name except `STATIC_SERVER_VAR_*`, and `GODEBUG` fail the install. Use the values of the chart for these settings. |
| fullnameOverride | string | `""` | Override of the base name of the resources. |
| hardeningEnabled | bool | `true` | Container hardening: user 65532 that is not root, read-only root file system, no capabilities, no privilege escalation and seccomp `RuntimeDefault`. Turn it off only when your platform needs other settings, for example a user that it assigns. With it off the chart sets no security context of its own and `podSecurityContext` and `securityContext` apply. With it on they must be empty, and the schema rejects any other value. |
| httpRouteEnabled | bool | `false` | Create an HTTPRoute of the Gateway API. It needs `ingressHost`. |
| httpRouteParentRefs | list | `[]` | Parent references of the HTTPRoute, as a list of `{name, namespace, sectionName}`. |
| imageDigest | string | `""` | Image digest, for example `sha256:...`. It wins over the tag. |
| imagePullPolicy | string | `"IfNotPresent"` | Image pull policy. |
| imagePullSecrets | list | `[]` | Secrets for pulling the image, as a list of `{name: secret}`. |
| imageRepository | string | `"ghcr.io/ostendorf-cloud/me.ostendorf.link"` | Image repository. |
| imageTag | string | `""` | Image tag. Empty means the `appVersion` of the chart. |
| imprintUrl | string | `""` | Address of the imprint that the footer links. The site has the page itself, for example `https://me.example.com/imprint`, or name a page of your own. Empty means no link. |
| ingressAnnotations | object | `{}` | Annotations of the Ingress. |
| ingressClassName | string | `""` | Ingress class name. Empty means the default class of the cluster. |
| ingressEnabled | bool | `false` | Create an Ingress. It needs `ingressHost`. |
| ingressHost | string | `""` | Host of the Ingress and the HTTPRoute. Empty means no route. |
| ingressPath | string | `""` | Path prefix on the host. Empty means the root of the host. |
| ingressTlsSecret | string | `""` | Name of the TLS Secret of the Ingress. A Secret of the type `kubernetes.io/tls`. |
| logLevel | string | `"info"` | Log level: `debug`, `info`, `warn` or `error`. |
| metricsEnabled | bool | `false` | Serve unauthenticated Prometheus metrics at `/metrics` on TCP 9091 through a separate ClusterIP Service. Its name ends in `-metrics` after the chart fullname (shortened as needed). ClusterIP does not filter peers. Enable NetworkPolicy to restrict access. |
| nameOverride | string | `""` | Override of the chart name. |
| networkPolicyEnabled | bool | `false` | Create a NetworkPolicy. It restricts ingress only, the server makes no outbound call. |
| networkPolicyIngressFrom | list | `[]` | `from` entries for the site port. Empty allows every source. |
| networkPolicyMetricsFrom | list | `[]` | Kubernetes NetworkPolicy peers allowed to scrape metrics when both metrics and the policy are enabled. Use a `namespaceSelector` for the monitoring namespace and a `podSelector` in the same peer to select scrapers there. An empty list grants no metrics access through this policy. Enforcement requires a network plugin that supports NetworkPolicy. Other policies can allow access independently. |
| nodeSelector | object | `{}` | Node selector. |
| operator.city | string | `""` | City. Needed for the legal pages. |
| operator.contentResponsible | string | `""` | Person responsible for the content in the sense of Section 18(2) MStV, when it is not the operator. |
| operator.country | string | `""` | Country. The German text shows none. |
| operator.dataProtection | string | `""` | Contact for questions about data protection. |
| operator.email | string | `""` | Email address. Needed for the legal pages. |
| operator.name | string | `""` | Name of the operator. Needed for the legal pages. |
| operator.phone | string | `""` | Phone number. |
| operator.postalCode | string | `""` | Postal code. Needed for the legal pages. |
| operator.register | string | `""` | Register entry. |
| operator.representative | string | `""` | Representative. |
| operator.street | string | `""` | Street and number. Needed for the legal pages. |
| operator.vatId | string | `""` | VAT identification number. |
| podAnnotations | object | `{}` | Annotations of the pod. |
| podLabels | object | `{}` | Labels of the pod. |
| podSecurityContext | object | `{}` | Security context of the pod. It applies only when `hardeningEnabled` is `false`. |
| privacyCloudflare | bool | `false` | Privacy page: Cloudflare proxies the requests and connects to your server with TLS. |
| privacyHetznerHosting | bool | `false` | Privacy page: the site runs on a rented server in the European Union. It wins over `privacySelfHosting`: set one of the two. |
| privacyHetznerMail | bool | `false` | Privacy page: your mail server runs on a server you rent from Hetzner Online GmbH. |
| privacySelfHosting | bool | `false` | Privacy page: the site runs on your own hardware in Germany. The texts of the privacy page describe the sites of their author: read them before you turn a block on. |
| privacyUrl | string | `""` | Address of the privacy policy that the footer links, for example `https://me.example.com/privacy`, or a page of your own. Empty means no link. |
| publicUrl | string | `""` | Public address of the site, without a trailing slash, for example `https://me.example.com`. Canonical links, the sitemap and `robots.txt` carry it. Empty builds it from `ingressHost` and `ingressTlsSecret`, and without a host the image keeps its default. |
| replicaCount | int | `1` | Number of pods. |
| repositoryUrl | string | `"https://github.com/ostendorf-cloud/me.ostendorf.link"` | Address of the source repository. Empty removes the link. |
| resources | object | `{}` | Resources of the container. Empty means none are set. For example `{requests: {cpu: 10m, memory: 16Mi}, limits: {memory: 64Mi}}`. |
| securityContext | object | `{}` | Security context of the container. It applies only when `hardeningEnabled` is `false`. |
| serviceType | string | `"ClusterIP"` | Type of the Service. |
| testImage.digest | string | `"sha256:7e4453d5b75226300a567e6b7b865d8c0da503d1550bbf5cd57849d69c8d9d4c"` | Digest of the test image. The default pins the tag. Renovate keeps all three values current. |
| testImage.repository | string | `"curlimages/curl"` | Repository of the image of `helm test`, a small image with `curl`. The test pod requests the Service with it. |
| testImage.tag | string | `"8.24.0"` | Tag of the test image. |
| tolerations | list | `[]` | Tolerations. |
