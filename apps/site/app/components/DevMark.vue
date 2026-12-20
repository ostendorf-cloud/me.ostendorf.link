<!-- SPDX-License-Identifier: Apache-2.0 -->
<script setup lang="ts">
// The mark of the development profile: a picture of a shell prompt with a blinking cursor. It is
// no text to read, so a screen reader gets the heading of the page. The words are the commands
// of a shell, in no language.
const prompt = { user: 'simon@ostendorf', sign: ':~$', command: 'whoami' }
</script>

<template>
  <p class="dv-prompt" aria-hidden="true">
    <span class="dv-prompt-user">{{ prompt.user }}</span><span>{{ prompt.sign }}</span
    >{{ ' ' }}<span class="dv-prompt-cmd">{{ prompt.command }}</span
    ><span class="dv-cursor" />
  </p>
</template>
