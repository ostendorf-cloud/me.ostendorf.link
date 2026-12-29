{{/* SPDX-License-Identifier: Apache-2.0 */}}
{{/* The chart name. */}}
{{- define "me-ostendorf-link.name" -}}
{{- default .Chart.Name .Values.nameOverride | trunc 63 | trimSuffix "-" }}
{{- end }}

{{/* The base of every resource name. The chart name has dots, which a Service name does not allow, so
they become dashes. */}}
{{- define "me-ostendorf-link.fullname" -}}
{{- if .Values.fullnameOverride }}
{{- .Values.fullnameOverride | trunc 63 | trimSuffix "-" }}
{{- else }}
{{- $name := default .Chart.Name .Values.nameOverride }}
{{- if contains $name .Release.Name }}
{{- .Release.Name | replace "." "-" | trunc 63 | trimSuffix "-" }}
{{- else }}
{{- printf "%s-%s" .Release.Name $name | replace "." "-" | trunc 63 | trimSuffix "-" }}
{{- end }}
{{- end }}
{{- end }}

{{- define "me-ostendorf-link.chart" -}}
{{- printf "%s-%s" .Chart.Name .Chart.Version | replace "+" "_" | trunc 63 | trimSuffix "-" }}
{{- end }}

{{- define "me-ostendorf-link.selectorLabels" -}}
app.kubernetes.io/name: {{ include "me-ostendorf-link.name" . }}
app.kubernetes.io/instance: {{ .Release.Name }}
app.kubernetes.io/component: site
{{- end }}

{{- define "me-ostendorf-link.labels" -}}
helm.sh/chart: {{ include "me-ostendorf-link.chart" . }}
{{ include "me-ostendorf-link.selectorLabels" . }}
app.kubernetes.io/version: {{ .Chart.AppVersion | quote }}
app.kubernetes.io/managed-by: {{ .Release.Service }}
{{- end }}

{{/* The labels of the test pod. The selector labels carry another component, so the
Service does not select the test pod. */}}
{{- define "me-ostendorf-link.testLabels" -}}
helm.sh/chart: {{ include "me-ostendorf-link.chart" . }}
app.kubernetes.io/name: {{ include "me-ostendorf-link.name" . }}
app.kubernetes.io/instance: {{ .Release.Name }}
app.kubernetes.io/component: test
app.kubernetes.io/version: {{ .Chart.AppVersion | quote }}
app.kubernetes.io/managed-by: {{ .Release.Service }}
{{- end }}

{{/* The image reference. A digest wins over a tag. The tag defaults to appVersion. */}}
{{- define "me-ostendorf-link.image" -}}
{{- if .Values.imageDigest -}}
{{- printf "%s@%s" .Values.imageRepository .Values.imageDigest -}}
{{- else -}}
{{- printf "%s:%s" .Values.imageRepository (default .Chart.AppVersion .Values.imageTag) -}}
{{- end -}}
{{- end }}

{{/* The public address: the value, or built from host, path and TLS secret, or empty. */}}
{{- define "me-ostendorf-link.publicUrl" -}}
{{- if .Values.publicUrl -}}
{{- trimSuffix "/" .Values.publicUrl -}}
{{- else if .Values.ingressHost -}}
{{- printf "%s://%s%s" (ternary "https" "http" (ne (default "" .Values.ingressTlsSecret) "")) .Values.ingressHost (trimSuffix "/" (default "" .Values.ingressPath)) -}}
{{- end -}}
{{- end }}

{{/* The path of a routing rule: the path, or / at the root of a host. */}}
{{- define "me-ostendorf-link.rulePath" -}}
{{- if .Values.ingressPath -}}{{ .Values.ingressPath }}{{- else -}}/{{- end -}}
{{- end }}

{{/*
The security context of the pod. With hardeningEnabled it is fixed and a value cannot weaken it (the
schema rejects one). Without it the chart sets none and the operator's podSecurityContext applies.
*/}}
{{- define "me-ostendorf-link.podSecurityContext" -}}
{{- if .Values.hardeningEnabled -}}
runAsNonRoot: true
runAsUser: 65532
runAsGroup: 65532
fsGroup: 65532
seccompProfile:
  type: RuntimeDefault
{{- else -}}
{{- with .Values.podSecurityContext }}{{ toYaml . }}{{ end -}}
{{- end -}}
{{- end }}

{{/* The security context of the container, by the same rule. */}}
{{- define "me-ostendorf-link.securityContext" -}}
{{- if .Values.hardeningEnabled -}}
privileged: false
allowPrivilegeEscalation: false
readOnlyRootFilesystem: true
runAsNonRoot: true
runAsUser: 65532
runAsGroup: 65532
capabilities:
  drop: ["ALL"]
seccompProfile:
  type: RuntimeDefault
{{- else -}}
{{- with .Values.securityContext }}{{ toYaml . }}{{ end -}}
{{- end -}}
{{- end }}

{{/* The variables the chart sets itself. extraEnv may not name one of them. */}}
{{- define "me-ostendorf-link.ownedEnv" -}}
STATIC_SERVER_LISTEN_ADDR STATIC_SERVER_METRICS_LISTEN_ADDR STATIC_SERVER_PUBLIC_URL STATIC_SERVER_VAR_IMPRINT_URL STATIC_SERVER_VAR_PRIVACY_URL STATIC_SERVER_VAR_REPOSITORY_URL STATIC_SERVER_VAR_PRIVACY_SELF_HOSTING STATIC_SERVER_VAR_PRIVACY_HETZNER_HOSTING STATIC_SERVER_VAR_PRIVACY_CLOUDFLARE STATIC_SERVER_VAR_PRIVACY_HETZNER_MAIL STATIC_SERVER_BEHIND_TLS_PROXY STATIC_SERVER_LOG_LEVEL
{{- end }}

{{/* Fails when extraEnv names a variable that the chart owns, any other setting of the server
(STATIC_SERVER_ without VAR_) or GODEBUG. A value of a manifest variable (STATIC_SERVER_VAR_*) is
allowed unless the chart sets it. The operator is a value of the chart. Argument: the list. */}}
{{- define "me-ostendorf-link.checkExtraEnv" -}}
{{- $owned := splitList " " (include "me-ostendorf-link.ownedEnv" .) }}
{{- range . }}
{{- if or (has .name $owned) (hasPrefix "STATIC_SERVER_VAR_OPERATOR_" .name) (and (hasPrefix "STATIC_SERVER_" .name) (not (hasPrefix "STATIC_SERVER_VAR_" .name))) (eq .name "GODEBUG") }}
{{- fail (printf "extraEnv: %s is set by the chart or changes the server. Use the values of the chart instead" .name) }}
{{- end }}
{{- end }}
{{- end }}

{{/* The environment of the server container, as the items of an env list. */}}
{{- define "me-ostendorf-link.containerEnv" -}}
- name: STATIC_SERVER_LISTEN_ADDR
  value: ":3000"
{{- if .Values.metricsEnabled }}
{{- /* A bare port binds the metrics listener to loopback. */}}
- name: STATIC_SERVER_METRICS_LISTEN_ADDR
  value: "0.0.0.0:9091"
{{- end }}
{{- with include "me-ostendorf-link.publicUrl" . }}
- name: STATIC_SERVER_PUBLIC_URL
  value: {{ . | quote }}
{{- end }}
{{- /* The variables are always set, also to an empty value: an empty value removes the link that the image has by default. */}}
- name: STATIC_SERVER_VAR_IMPRINT_URL
  value: {{ .Values.imprintUrl | quote }}
- name: STATIC_SERVER_VAR_PRIVACY_URL
  value: {{ .Values.privacyUrl | quote }}
- name: STATIC_SERVER_VAR_REPOSITORY_URL
  value: {{ .Values.repositoryUrl | quote }}
{{- /* Any non-empty value turns a block of the privacy page on, so false is empty and never "false". */}}
- name: STATIC_SERVER_VAR_PRIVACY_SELF_HOSTING
  value: "{{ if .Values.privacySelfHosting }}true{{ end }}"
- name: STATIC_SERVER_VAR_PRIVACY_HETZNER_HOSTING
  value: "{{ if .Values.privacyHetznerHosting }}true{{ end }}"
- name: STATIC_SERVER_VAR_PRIVACY_CLOUDFLARE
  value: "{{ if .Values.privacyCloudflare }}true{{ end }}"
- name: STATIC_SERVER_VAR_PRIVACY_HETZNER_MAIL
  value: "{{ if .Values.privacyHetznerMail }}true{{ end }}"
{{- range $field := list "name" "street" "postalCode" "city" "email" "country" "phone" "representative" "register" "vatId" "contentResponsible" "dataProtection" }}
- name: STATIC_SERVER_VAR_OPERATOR_{{ $field | snakecase | upper }}
  value: {{ index $.Values.operator $field | toString | quote }}
{{- end }}
- name: STATIC_SERVER_BEHIND_TLS_PROXY
  value: {{ .Values.behindTlsProxy | quote }}
- name: STATIC_SERVER_LOG_LEVEL
  value: {{ .Values.logLevel | quote }}
{{- with .Values.extraEnv }}
{{- include "me-ostendorf-link.checkExtraEnv" . }}
{{ toYaml . }}
{{- end }}
{{- end }}

{{/* The image of the test pod: repository, tag and digest. Argument: the testImage values. */}}
{{- define "me-ostendorf-link.testImage" -}}
{{- if .digest -}}
{{- printf "%s:%s@%s" .repository .tag .digest -}}
{{- else -}}
{{- printf "%s:%s" .repository .tag -}}
{{- end -}}
{{- end }}
