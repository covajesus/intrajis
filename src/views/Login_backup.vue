<script setup lang="ts">
import { ref, onMounted } from 'vue';
import axios from 'axios';
import Logo from '@/layouts/dashboard/logo/LogoMain.vue';
// Importa los iconos de Material Design Icons SVG
import { mdiEye, mdiEyeOff } from '@mdi/js';

const loading = ref(false);
const username = ref('');
const password = ref('');
const accessToken = ref('');
const externalToken = ref('');
const rolId = ref('');
const rol = ref('');
const rut = ref('');
const incorrect_login_data = ref(false);
const full_name = ref('');
const father_lastname = ref('');
const expiresAt = ref('');
const expiresIn = ref(0);
const showPassword = ref(false);

const login = async () => {
  const formData = new FormData();
  formData.append('username', username.value);
  formData.append('password', password.value);

  loading.value = true;

  try {
    const response = await axios.post(
      'http://127.0.0.1:8000/api/authentications/login',
      formData
    );

    accessToken.value = response.data.access_token;
    rolId.value = response.data.rol_id;
    rol.value = response.data.rol;
    rut.value = response.data.rut;
    full_name.value = response.data.full_name;
    father_lastname.value = response.data.father_lastname;
    externalToken.value = response.data.external_token;
    expiresIn.value = Number(response.data.expires_in);
    expiresAt.value = (Date.now() + expiresIn.value * 1000).toString();

    localStorage.setItem('accessToken', accessToken.value);
    localStorage.setItem('rolId', rolId.value);
    localStorage.setItem('rol', rol.value);
    localStorage.setItem('rut', rut.value);
    localStorage.setItem('full_name', full_name.value);
    localStorage.setItem('father_lastname', father_lastname.value);
    localStorage.setItem('externalToken', externalToken.value);
    localStorage.setItem('expiresAt', expiresAt.value);

    // Redirigir después del login exitoso
    window.location.reload();
  } catch (error) {
    console.error('Error en el login:', error);
    incorrect_login_data.value = true;
    loading.value = false;
  }
};

onMounted(() => {
  // Limpiar el localStorage al cargar la página de login
  localStorage.clear();
});
</script>

<template>
  <v-container fluid class="pa-0 fill-height bg-light-primary" id="login">
    <v-row no-gutters align="center" justify="center" class="fill-height">
      <v-col cols="12" lg="4" xl="3" class="d-flex align-center">
        <v-sheet width="100%" color="transparent" class="pa-6 pa-sm-12">
          <Logo class="mb-8" />
          
          <div>
            <h2 class="text-h4 mb-2 text-primary font-weight-bold">Iniciar Sesión</h2>
            <p class="text-body-1 text-lightText mb-8">
              Ingresa tus credenciales para acceder al sistema
            </p>
          </div>

          <v-alert v-if="incorrect_login_data" type="error" class="mb-6">
            Credenciales incorrectas. Por favor, verifica tu usuario y contraseña.
          </v-alert>

          <v-form @submit.prevent="login">
            <div class="mb-4">
              <v-label class="text-body-1 font-weight-medium mb-2">Usuario</v-label>
              <v-text-field
                v-model="username"
                placeholder="Ingresa tu usuario"
                variant="outlined"
                color="primary"
                density="comfortable"
                hide-details
                :disabled="loading"
                required
              />
            </div>

            <div class="mb-6">
              <v-label class="text-body-1 font-weight-medium mb-2">Contraseña</v-label>
              <v-text-field
                v-model="password"
                placeholder="Ingresa tu contraseña"
                variant="outlined"
                color="primary"
                density="comfortable"
                hide-details
                :disabled="loading"
                :type="showPassword ? 'text' : 'password'"
                :append-inner-icon="showPassword ? mdiEye : mdiEyeOff"
                @click:append-inner="showPassword = !showPassword"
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
              :disabled="!username || !password"
              class="mb-4"
            >
              Iniciar Sesión
            </v-btn>
          </v-form>

          <div class="text-center">
            <router-link to="/recover_password" class="text-primary text-decoration-none">
              ¿Olvidaste tu contraseña?
            </router-link>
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
              Bienvenido a JisParking
            </h1>
            <p class="text-h6 font-weight-regular opacity-80">
              Sistema de gestión integral para tu negocio
            </p>
          </div>
        </v-sheet>
      </v-col>
    </v-row>
  </v-container>
</template>

<style scoped>
#login {
  min-height: 100vh;
}

.bg-light-primary {
  background-color: rgba(var(--v-theme-primary), 0.05);
}
</style>
