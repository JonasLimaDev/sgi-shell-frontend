<!-- sgi-shell-frontend/app/pages/login.vue -->
<script setup lang="ts">
definePageMeta({ layout: 'default' })

const authStore = useCoreAuthStore()
const config = useRuntimeConfig()
const route = useRoute()

const form = reactive<LoginSchema>({
  username: '',
  password: '',
})

const isSubmitting = ref(false)
const errorMessage = ref('')

const redirectTarget = computed(() => {
  const raw = route.query.redirect
  if (typeof raw === 'string' && raw.startsWith('/') && !raw.startsWith('//')) {
    return raw
  }
  return '/'
})

const justRegistered = computed(() => route.query.registered === '1')

onMounted(async () => {
  if (authStore.isAuthenticated) {
    await navigateTo(redirectTarget.value, { replace: true })
  }
})

async function handleSubmit() {
  errorMessage.value = ''
  isSubmitting.value = true

  try {
    await authStore.login({
      username: form.username.trim(),
      password: form.password,
    })
    await navigateTo(redirectTarget.value, { replace: true })
  } catch (err) {
    errorMessage.value = extractApiError(err, 'Usuário ou senha inválidos.')
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div class="mx-auto mt-10 max-w-md">
    <div class="ui-card">
      <div class="ui-card-header flex-col gap-1">
        <h1 class="typo-page-title">Entrar</h1>
        <p class="typo-subtitle">Acesse sua conta para utilizar os módulos do SGI.</p>
      </div>

      <form class="space-y-4 p-5" @submit.prevent="handleSubmit">
        <div
          v-if="justRegistered"
          class="rounded-lg border border-confirm-border bg-surface-muted px-3 py-2"
        >
          <p class="typo-confirm">
            Conta criada com sucesso. Faça login para continuar (se houver aprovação de administrador, aguarde a ativação).
          </p>
        </div>

        <div
          v-if="errorMessage"
          class="rounded-lg border border-alert-border bg-surface-muted px-3 py-2"
        >
          <p class="typo-alert">{{ errorMessage }}</p>
        </div>

        <div class="space-y-1.5">
          <label for="login-username" class="typo-label block">Usuário ou e-mail</label>
          <input
            id="login-username"
            v-model="form.username"
            type="text"
            name="username"
            autocomplete="username"
            required
            :disabled="isSubmitting"
            class="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-sm text-content focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-confirm disabled:opacity-60"
            placeholder="seu.usuario ou email@exemplo.com"
          >
        </div>

        <div class="space-y-1.5">
          <label for="login-password" class="typo-label block">Senha</label>
          <input
            id="login-password"
            v-model="form.password"
            type="password"
            name="password"
            autocomplete="current-password"
            required
            :disabled="isSubmitting"
            class="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-sm text-content focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-confirm disabled:opacity-60"
            placeholder="••••••••"
          >
        </div>

        <button
          type="submit"
          class="btn btn-md btn-confirm w-full"
          :disabled="isSubmitting"
        >
          {{ isSubmitting ? 'Entrando...' : 'Entrar' }}
        </button>
      </form>

      <div class="ui-card-footer text-center">
        <p class="typo-muted">
          Ainda não tem conta?
          <NuxtLink :to="config.public.registerPath" class="typo-link">
            Criar conta
          </NuxtLink>
        </p>
      </div>
    </div>
  </div>
</template>