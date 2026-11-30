<script setup>
import { onMounted, reactive, ref } from 'vue'
import { getMyProfile, updateProfile } from '../../services/authService'
import { getProfilePhotoUrl } from '../../utils/media'
import { useAuthStore } from '../../stores/auth'
import FormCard from '../../components/base/FormCard.vue'
import BaseInput from '../../components/base/BaseInput.vue'
import BaseButton from '../../components/base/BaseButton.vue'
import { LIMITS } from '../../config/constants'

// Aula 12: o limite da bio vem de config/constants.js (LIMITS.BIO_MAX), o mesmo
// valor de VALIDATION.BIO_MAX da API — só para dar feedback instantâneo.

const authStore = useAuthStore()

const form = reactive({
  fullName: '',
  bio: '',
})

const errors = reactive({
  fullName: '',
  bio: '',
})

// Aula 11: username e contadores, para os números "seguidores"/"seguindo"
// virarem links para as listas (aqui é o próprio perfil: sem botão de seguir).
const stats = ref(null)

const currentPhotoUrl = ref('')
const previewUrl = ref('')
const selectedFile = ref(null)

const isLoading = ref(true)
const isSubmitting = ref(false)
const apiErrorMessage = ref('')
const successMessage = ref('')

onMounted(async () => {
  try {
    const response = await getMyProfile()
    form.fullName = response.data.fullName || ''
    form.bio = response.data.bio || ''
    currentPhotoUrl.value = getProfilePhotoUrl(response.data.profilePicture)
    stats.value = {
      username: response.data.username,
      challengesCount: response.data.challengesCount,
      followersCount: response.data.followersCount,
      followingCount: response.data.followingCount,
    }
    if (authStore.user && authStore.user.profilePicture !== response.data.profilePicture) {
      authStore.setSession(authStore.token, { ...authStore.user, profilePicture: response.data.profilePicture })
    }
  } catch (error) {
    apiErrorMessage.value = error.message
  } finally {
    isLoading.value = false
  }
})

function handlePhotoChange(event) {
  const file = event.target.files[0]
  if (!file) {
    return
  }

  // Só cria uma URL local apontando pro arquivo em memória — nenhuma
  // chamada de rede acontece aqui, o upload de verdade só ocorre no salvar.
  selectedFile.value = file
  previewUrl.value = URL.createObjectURL(file)
}

function validate() {
  errors.fullName = ''
  errors.bio = ''

  if (!form.fullName.trim()) {
    errors.fullName = 'O nome completo é obrigatório.'
  }

  if (form.bio.length > LIMITS.BIO_MAX) {
    errors.bio = `A bio deve ter no máximo ${LIMITS.BIO_MAX} caracteres.`
  }

  return !errors.fullName && !errors.bio
}

async function handleSubmit() {
  apiErrorMessage.value = ''
  successMessage.value = ''

  if (!validate()) {
    return
  }

  isSubmitting.value = true

  const formData = new FormData()
  formData.append('fullName', form.fullName.trim())
  formData.append('bio', form.bio.trim())
  if (selectedFile.value) {
    formData.append('photo', selectedFile.value)
  }

  try {
    const response = await updateProfile(formData)
    currentPhotoUrl.value = getProfilePhotoUrl(response.data.profilePicture)
    // Mantém o avatar da Navbar em dia com a foto nova.
    authStore.setSession(authStore.token, { ...authStore.user, profilePicture: response.data.profilePicture, fullName: response.data.fullName })
    previewUrl.value = ''
    selectedFile.value = null
    successMessage.value = response.message || 'Perfil atualizado com sucesso!'
  } catch (error) {
    apiErrorMessage.value = error.message
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div class="container">
    <div class="row justify-content-center">
      <div class="col-12 col-sm-9 col-md-6 col-lg-5">
        <FormCard title="Meu Perfil">
          <div v-if="isLoading" class="text-center text-muted py-4">Carregando...</div>

          <form v-else @submit.prevent="handleSubmit" novalidate>
            <div class="text-center mb-4">
              <img
                :src="previewUrl || currentPhotoUrl"
                alt="Foto de perfil"
                class="rounded-circle border"
                width="120"
                height="120"
                style="object-fit: cover"
              />
              <p v-if="stats" class="small text-muted mt-2 mb-0">
                {{ stats.challengesCount }} desafios ·
                <router-link
                  :to="{ name: 'profile-followers', params: { username: stats.username } }"
                  class="profile-stat-link"
                ><strong>{{ stats.followersCount }}</strong> seguidores</router-link> ·
                <router-link
                  :to="{ name: 'profile-following', params: { username: stats.username } }"
                  class="profile-stat-link"
                ><strong>{{ stats.followingCount }}</strong> seguindo</router-link>
              </p>
              <div class="mt-2">
                <label for="photo" class="form-label d-block">Trocar foto</label>
                <input
                  id="photo"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  class="form-control"
                  @change="handlePhotoChange"
                />
              </div>
            </div>

            <BaseInput
              id="fullName"
              label="Nome completo"
              v-model="form.fullName"
              :error="errors.fullName"
            />

            <div class="mb-3">
              <label for="bio" class="form-label">Bio</label>
              <textarea
                id="bio"
                class="form-control"
                :class="{ 'is-invalid': errors.bio }"
                rows="3"
                v-model="form.bio"
              ></textarea>
              <div v-if="errors.bio" class="invalid-feedback">{{ errors.bio }}</div>
            </div>

            <div v-if="apiErrorMessage" class="alert alert-danger py-2" role="alert">
              {{ apiErrorMessage }}
            </div>
            <div v-if="successMessage" class="alert alert-success py-2" role="alert">
              {{ successMessage }}
            </div>

            <BaseButton class="w-100" :loading="isSubmitting">
              {{ isSubmitting ? 'Salvando...' : 'Salvar alterações' }}
            </BaseButton>
          </form>
        </FormCard>
      </div>
    </div>
  </div>
</template>
