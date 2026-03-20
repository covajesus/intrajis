<script setup lang="ts">
import { ref } from 'vue';
import axios from 'axios';
import Logo from '@/layouts/dashboard/logo/LogoMain.vue';

const loading = ref(false);
const phone = ref('');
const new_password = ref('');
const incorrect_login_data = ref(false);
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
      'http://127.0.0.1:8000/api/authentications/reset_password',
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

    alertMessage.value = 'Contraseña restablecida exitosamente. Puedes iniciar sesión con tu nueva contraseña.';
    alertType.value = 'success';
    
    // Limpiar campos después del éxito
    phone.value = '';
    new_password.value = '';
    
  } catch (error: any) {
    console.error('Error al restablecer contraseña:', error);
    if (error.response?.status === 404) {
      alertMessage.value = 'No se encontró un usuario con ese número de teléfono.';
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
  <v-container fluid class="pa-0 fill-height bg-light-primary" id="recover">
    <v-row no-gutters align="center" justify="center" class="fill-height">
      <v-col cols="12" lg="4" xl="3" class="d-flex align-center">
        <v-sheet width="100%" color="transparent" class="pa-6 pa-sm-12">
          <Logo class="mb-8" />
          
          <div>
            <h2 class="text-h4 mb-2 text-primary font-weight-bold">Recuperar Contraseña</h2>
            <p class="text-body-1 text-lightText mb-8">
              Ingresa tu teléfono y tu nueva contraseña
            </p>
          </div>

          <v-alert 
            v-if="alertMessage" 
            :type="alertType" 
            class="mb-6"
            closable
            @click:close="alertMessage = null"
          >
            {{ alertMessage }}
          </v-alert>

          <v-form @submit.prevent="resetPassword">
            <div class="mb-4">
              <v-label class="text-body-1 font-weight-medium mb-2">Teléfono</v-label>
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
              <v-label class="text-body-1 font-weight-medium mb-2">Nueva Contraseña</v-label>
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
            >
              Volver al Login
            </v-btn>
          </div>
        </v-sheet>
      </v-col>
      
      <v-col cols="12" lg="8" xl="9" class="d-none d-lg-flex">
        <v-sheet
          color="primary"
          class="fill-height d-flex align-center justify-center"
          rounded="0"
        >
          <div class="text-center text-white pa-12">
            <h1 class="text-h2 font-weight-bold mb-4">
              Recupera tu Acceso
            </h1>
            <p class="text-h6 font-weight-regular opacity-80">
              Restablece tu contraseña de forma segura
            </p>
          </div>
        </v-sheet>
      </v-col>
    </v-row>
  </v-container>
</template>

<style scoped>
#recover {
  min-height: 100vh;
}

.bg-light-primary {
  background-color: rgba(var(--v-theme-primary), 0.05);
}
</style>
