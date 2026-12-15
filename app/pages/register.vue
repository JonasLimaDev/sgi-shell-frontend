<!-- sgi-shell-frontend/app/pages/register.vue -->
<script setup lang="ts">
definePageMeta({ layout: 'default' })

const authStore = useCoreAuthStore()
const config = useRuntimeConfig()

const form = reactive({
  first_name: '',
  last_name: '',
  email: '',
  password: '',
  confirmPassword: '',
})

const isSubmitting = ref(false)
const errorMessage = ref('')
const successEmail = ref('')

async function handleSubmit() {
  errorMessage.value = ''

  if (form.password !== form.confirmPassword) {
    errorMessage.value = 'As senhas não coincidem.'
    return
  }

  isSubmitting.value = true

  try {
    const created = await authStore.register({
      email: form.email.trim(),
      password: form.password,
      first_name: form.first_name.trim() || undefined,
      last_name: form.last_name.trim() || undefined,
    })
    successEmail.value = created.email

    await navigateTo({
      path: config.public.loginPath,
      query: { registered: '1' },
    })
  } catch (err) {
    errorMessage.value = extractApiError(err, 'Não foi possível criar a conta.')
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div class="mx-auto mt-10 max-w-md">
    <div class="ui-card">
      <div class="ui-card-header flex-col gap-1">
        <h1 class="typo-page-title">Criar conta</h1>
        <p class="typo-subtitle">Preencha seus dados para registrar seu acesso.</p>
      </div>

      <form class="space-y-4 p-5" @submit.prevent="handleSubmit">
        <div
          v-if="errorMessage"
          class="rounded-lg border border-alert-border bg-surface-muted px-3 py-2"
        >
          <p class="typo-alert">{{ errorMessage }}</p>
        </div>

        <div
          v-if="successEmail"
          class="rounded-lg border border-confirm-border bg-surface-muted px-3 py-2"
        >
          <p class="typo-confirm">Usuário {{ successEmail }} criado com sucesso.</p>
        </div>

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div class="space-y-1.5">
            <label for="reg-first-name" class="typo-label block">Nome</label>
            <input
              id="reg-first-name"
              v-model="form.first_name"
              type="text"
              name="first_name"
              autocomplete="given-name"
              :disabled="isSubmitting"
              class="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-sm text-content focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-confirm disabled:opacity-60"
            >
          </div>

          <div class="space-y-1.5">
            <label for="reg-last-name" class="typo-label block">Sobrenome</label>
            <input
              id="reg-last-name"
              v-model="form.last_name"
              type="text"
              name="last_name"
              autocomplete="family-name"
              :disabled="isSubmitting"
              class="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-sm text-content focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-confirm disabled:opacity-60"
            >
          </div>
        </div>

        <div class="space-y-1.5">
          <label for="reg-email" class="typo-label block">E-mail</label>
          <input
            id="reg-email"
            v-model="form.email"
            type="email"
            name="email"
            autocomplete="email"
            required
            :disabled="isSubmitting"
            class="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-sm text-content focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-confirm disabled:opacity-60"
            placeholder="email@exemplo.com"
          >
        </div>

        <div class="space-y-1.5">
          <label for="reg-password" class="typo-label block">Senha</label>
          <input
            id="reg-password"
            v-model="form.password"
            type="password"
            name="password"
            autocomplete="new-password"
            required
            :disabled="isSubmitting"
            class="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-sm text-content focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-confirm disabled:opacity-60"
            placeholder="••••••••"
          >
        </div>

        <div class="space-y-1.5">
          <label for="reg-confirm-password" class="typo-label block">Confirmar senha</label>
          <input
            id="reg-confirm-password"
            v-model="form.confirmPassword"
            type="password"
            name="confirm_password"
            autocomplete="new-password"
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
          {{ isSubmitting ? 'Criando conta...' : 'Criar conta' }}
        </button>
      </form>

      <div class="ui-card-footer text-center">
        <p class="typo-muted">
          Já possui conta?
          <NuxtLink :to="config.public.loginPath" class="typo-link">
            Entrar
          </NuxtLink>
        </p>
      </div>
    </div>
  </div>
</template>