<!-- sgi-shell-frontend/app/pages/register.vue -->
<script setup lang="ts">
definePageMeta({ layout: 'auth' })

const authStore = useCoreAuthStore()
const config = useRuntimeConfig()
const toast = useToast()

const form = reactive({
  first_name: '',
  last_name: '',
  email: '',
  password: '',
  confirmPassword: '',
})

const isSubmitting = ref(false)
const errorMessage = ref('')

const confirmPasswordError = computed(() => {
  if (!form.confirmPassword) return undefined
  return form.password !== form.confirmPassword ? 'As senhas não coincidem.' : undefined
})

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

    toast.confirm('Conta criada', `Cadastro realizado para ${created.email}.`)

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
  <CoreCard
    size="lg"
    centered
    title="Criar conta"
    subtitle="Preencha seus dados para registrar seu acesso."
  >
    <form class="space-y-4 sm:space-y-5" @submit.prevent="handleSubmit">
      <CoreAlert
        v-if="errorMessage"
        variant="alert"
        :message="errorMessage"
        dismissible
        @dismiss="errorMessage = ''"
      />

      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
        <CoreInput
          v-model="form.first_name"
          label="Nome"
          name="first_name"
          type="text"
          autocomplete="given-name"
          :disabled="isSubmitting"
        />

        <CoreInput
          v-model="form.last_name"
          label="Sobrenome"
          name="last_name"
          type="text"
          autocomplete="family-name"
          :disabled="isSubmitting"
        />
      </div>

      <CoreInput
        v-model="form.email"
        label="E-mail"
        name="email"
        type="email"
        autocomplete="email"
        placeholder="email@exemplo.com"
        required
        :disabled="isSubmitting"
      />

      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
        <CoreInput
          v-model="form.password"
          label="Senha"
          name="password"
          type="password"
          autocomplete="new-password"
          placeholder="••••••••"
          required
          :disabled="isSubmitting"
        />

        <CoreInput
          v-model="form.confirmPassword"
          label="Confirmar senha"
          name="confirm_password"
          type="password"
          autocomplete="new-password"
          placeholder="••••••••"
          required
          :error="confirmPasswordError"
          :disabled="isSubmitting"
        />
      </div>

      <div class="pt-1">
        <CoreButton
          type="submit"
          variant="confirm"
          block
          :loading="isSubmitting"
        >
          {{ isSubmitting ? 'Criando conta...' : 'Criar conta' }}
        </CoreButton>
      </div>
    </form>

    <template #footer>
      <p class="typo-muted text-center">
        Já possui conta?
        <NuxtLink :to="config.public.loginPath" class="typo-link">
          Entrar
        </NuxtLink>
      </p>
    </template>
  </CoreCard>
</template>