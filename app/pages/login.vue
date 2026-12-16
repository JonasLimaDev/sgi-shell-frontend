<!-- sgi-shell-frontend/app/pages/login.vue -->
<script setup lang="ts">
definePageMeta({ layout: 'auth' })

const authStore = useCoreAuthStore()
const config = useRuntimeConfig()
const route = useRoute()

const form = reactive<LoginSchema>({
  username: '',
  password: '',
})

const isSubmitting = ref(false)
const errorMessage = ref('')
const showRegisteredAlert = ref(route.query.registered === '1')

const redirectTarget = computed(() => {
  const raw = route.query.redirect
  if (typeof raw === 'string' && raw.startsWith('/') && !raw.startsWith('//')) {
    return raw
  }
  return '/'
})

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
  <CoreCard
    size="lg"
    centered
    title="Entrar"
    subtitle="Acesse sua conta para utilizar os módulos do SGI."
  >
    <form class="space-y-4 sm:space-y-5" @submit.prevent="handleSubmit">
      <CoreAlert
        v-if="showRegisteredAlert"
        variant="confirm"
        title="Conta criada com sucesso"
        message="Faça login para continuar. Caso sua conta dependa de ativação, aguarde a liberação do administrador."
        dismissible
        @dismiss="showRegisteredAlert = false"
      />

      <CoreAlert
        v-if="errorMessage"
        variant="alert"
        :message="errorMessage"
        dismissible
        @dismiss="errorMessage = ''"
      />

      <CoreInput
        v-model="form.username"
        label="Usuário ou e-mail"
        name="username"
        type="text"
        autocomplete="username"
        placeholder="seu.usuario ou email@exemplo.com"
        required
        :disabled="isSubmitting"
      />

      <CoreInput
        v-model="form.password"
        label="Senha"
        name="password"
        type="password"
        autocomplete="current-password"
        placeholder="••••••••"
        required
        :disabled="isSubmitting"
      />

      <div class="pt-1">
        <CoreButton
          type="submit"
          variant="confirm"
          block
          :loading="isSubmitting"
        >
          {{ isSubmitting ? 'Entrando...' : 'Entrar' }}
        </CoreButton>
      </div>
    </form>

    <template #footer>
      <p class="typo-muted text-center">
        Ainda não tem conta?
        <NuxtLink :to="config.public.registerPath" class="typo-link">
          Criar conta
        </NuxtLink>
      </p>
    </template>
  </CoreCard>
</template>