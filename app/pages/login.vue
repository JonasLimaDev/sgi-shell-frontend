<!-- sgi-shell-frontend/app/pages/login.vue -->
<script setup lang="ts">
definePageMeta({ layout: 'default' })
const route = useRoute()
const redirectTo = computed(() => String(route.query.redirect || '/'))
</script>

<template>
  <div class="ui-card max-w-md mx-auto mt-12 p-6 space-y-4">
    <h1 class="typo-page-title">Login</h1>
    <p class="typo-muted">Destino após autenticação: {{ redirectTo }}</p>
    <NuxtLink to="/" class="btn btn-md btn-neutral w-full">
      Voltar ao início
    </NuxtLink>
  </div>
</template>