<script setup lang="ts">
import { ref } from 'vue';
import axios from 'axios';
import Logo from '@/layouts/dashboard/logo/LogoMain.vue';

const loading = ref(false);
const phone = ref('');
const new_password = ref('');
const alertMessage = ref<string | null>(null);
const alertType = ref<'success' | 'error'>('error');

const resetPassword = async () => {
  if (!phone.value || !new_password.value) {
    alertMessage.value = 'Todos los campos son obligatorios.';
    alertType.value = 'error';
    return;
  }

  loading.value = true;
  alertMessage.value = null;

  try {
    const response = await axios.post(
      'http://127.0.0.1:8000/api/authentications/recover_password',
      {
        phone: phone.value,
        new_password: new_password.value
      },
      {
        headers: {
          'Content-Type': 'application/json',
          accept: 'application/json',
        },
      }
    );

    // Verificar el status en la respuesta
    if (response.data.status === 'success') {
      // Si la respuesta es exitosa, guardar mensaje en localStorage y redireccionar
      localStorage.setItem('password_reset_success', '1');
      localStorage.setItem('password_reset_message', 'Contraseña restablecida exitosamente. Puedes iniciar sesión con tu nueva contraseña.');
      
      // Redireccionar al login
      window.location.href = '/';
    } else {
      // Si el status es error, mostrar el mensaje del backend
      alertMessage.value = response.data.message || 'Error al restablecer la contraseña.';
      alertType.value = 'error';
    }
    
  } catch (error: unknown) {
    console.error('Error al restablecer contraseña:', error);
    if (error && typeof error === 'object' && 'response' in error) {
      const axiosError = error as any;
      if (axiosError.response?.status === 404) {
        alertMessage.value = 'Usuario no encontrado';
      } else {
        alertMessage.value = 'Error al restablecer la contraseña. Inténtalo nuevamente.';
      }
    } else {
      alertMessage.value = 'Error al restablecer la contraseña. Inténtalo nuevamente.';
    }
    alertType.value = 'error';
  } finally {
    loading.value = false;
  }
};

const goToLogin = () => {
  window.location.href = '/';
};
</script>

<template>
  <v-container fluid class="fill-height bg-white">
    <v-row align="center" justify="center" class="fill-height">
      <v-col cols="12" sm="8" md="6" lg="4" xl="3">
        <div class="text-center">
          <Logo class="mb-8" />
          
          <v-card elevation="0" class="pa-8" style="border: 1px solid #e0e0e0; border-radius: 8px;">
            <h2 class="text-h4 mb-6 text-center">Recuperar Contraseña</h2>

            <v-alert 
              v-if="alertMessage" 
              :type="alertType" 
              class="mb-6 text-left"
              closable
              @click:close="alertMessage = null"
            >
              {{ alertMessage }}
            </v-alert>

            <v-form @submit.prevent="resetPassword">
              <div class="mb-4">
                <v-label class="text-body-1 font-weight-medium mb-2 text-left d-block">Teléfono</v-label>
                <v-text-field
                  v-model="phone"
                  placeholder="Ingresa tu número de teléfono"
                  variant="outlined"
                  color="primary"
                  density="comfortable"
                  hide-details
                  :disabled="loading"
                  required
                />
              </div>

              <div class="mb-6">
                <v-label class="text-body-1 font-weight-medium mb-2 text-left d-block">Nueva Contraseña</v-label>
                <v-text-field
                  v-model="new_password"
                  placeholder="Ingresa tu nueva contraseña"
                  variant="outlined"
                  color="primary"
                  density="comfortable"
                  hide-details
                  :disabled="loading"
                  type="password"
                  required
                />
              </div>

              <v-btn
                type="submit"
                color="primary"
                size="large"
                variant="flat"
                block
                :loading="loading"
                :disabled="!phone || !new_password"
                class="mb-4"
              >
                Restablecer Contraseña
              </v-btn>
            </v-form>

            <div class="text-center">
              <v-btn
                variant="text"
                color="primary"
                @click="goToLogin"
                :disabled="loading"
                class="text-body-2"
              >
                Volver a Ingresar
              </v-btn>
            </div>
          </v-card>
        </div>
      </v-col>
    </v-row>
  </v-container>
</template>

<style scoped>
.fill-height {
  min-height: 100vh;
}

.bg-white {
  background-color: white;
}
</style>
