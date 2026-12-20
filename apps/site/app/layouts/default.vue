<!-- SPDX-License-Identifier: Apache-2.0 -->
<template>
  <div class="flex min-h-dvh flex-col">
    <SkipLink />
    <SiteHeader />
    <main id="main" tabindex="-1" class="flex-1 outline-none">
      <slot />
    </main>
    <SiteFooter />
  </div>
</template>
