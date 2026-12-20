# me.ostendorf.link chart

The link page of Simon Ostendorf, served by static-server.

The chart deploys the link page of Simon Ostendorf. The image starts from the static-server base image, so the site runs read-only as user 65532 and needs no volume. The public address and the links of the footer are settings of the running image, so one image runs on every host.

No routing resource is created by default. Turn on `ingressEnabled` or `httpRouteEnabled` and set `ingressHost`.

```sh
helm install me-ostendorf-link oci://ghcr.io/ostendorf-cloud/charts/me.ostendorf.link \
  --version <version> \
  --set ingressEnabled=true \
  --set ingressHost=me.example.com \
  --set imprintUrl=https://example.com/imprint \
  --set privacyUrl=https://example.com/privacy
```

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
| imprintUrl | string | `""` | Address of the imprint, hosted by you. The footer links it. Empty means no link. |
| ingressAnnotations | object | `{}` | Annotations of the Ingress. |
| ingressClassName | string | `""` | Ingress class name. Empty means the default class of the cluster. |
| ingressEnabled | bool | `false` | Create an Ingress. It needs `ingressHost`. |
| ingressHost | string | `""` | Host of the Ingress and the HTTPRoute. Empty means no route. |
| ingressPath | string | `""` | Path prefix on the host. Empty means the root of the host. |
| ingressTlsSecret | string | `""` | Name of the TLS Secret of the Ingress. A Secret of the type `kubernetes.io/tls`. |
| logLevel | string | `"info"` | Log level: `debug`, `info`, `warn` or `error`. |
| nameOverride | string | `""` | Override of the chart name. |
| networkPolicyEnabled | bool | `false` | Create a NetworkPolicy. It restricts ingress only, the server makes no outbound call. |
| networkPolicyIngressFrom | list | `[]` | `from` entries for the site port. Empty allows every source. |
| nodeSelector | object | `{}` | Node selector. |
| podAnnotations | object | `{}` | Annotations of the pod. |
| podLabels | object | `{}` | Labels of the pod. |
| podSecurityContext | object | `{}` | Security context of the pod. It applies only when `hardeningEnabled` is `false`. |
| privacyUrl | string | `""` | Address of the privacy policy, hosted by you. Empty means no link. |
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
