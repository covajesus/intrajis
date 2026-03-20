<script setup lang="ts">
import { ref, onMounted } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';
import Logo from '@/layouts/dashboard/logo/LogoMain.vue';
// Importa los iconos de Material Design Icons SVG
import { mdiEye, mdiEyeOff } from '@mdi/js';

const router = useRouter();
const loading = ref(false);
const rut = ref('');
const password = ref('');
const accessToken = ref('');
const externalToken = ref('');
const rolId = ref('');
const rol = ref('');
const incorrect_login_data = ref(false);
const full_name = ref('');
const father_lastname = ref('');
const expiresAt = ref('');
const expiresIn = ref(0);
const showPassword = ref(false);
const successMessage = ref<string | null>(null);

const login = async () => {
  console.log('🚀 Iniciando login...');
  console.log('RUT:', rut.value);
  console.log('Password length:', password.value.length);
  
  const formData = new FormData();
  formData.append('username', rut.value);
  formData.append('password', password.value);

  loading.value = true;

  try {
    console.log('📡 Haciendo petición a la API...');
    const response = await axios.post(
      'http://127.0.0.1:8000/api/authentications/login',
      formData
    );
    
    console.log('✅ Respuesta de la API:', response.data);

    accessToken.value = response.data.access_token;
    rolId.value = response.data.rol_id;
    rol.value = response.data.rol;
    const rutFromResponse = response.data.rut;
    full_name.value = response.data.full_name;
    father_lastname.value = response.data.father_lastname;
    externalToken.value = response.data.external_token;
    expiresIn.value = Number(response.data.expires_in);
    expiresAt.value = (Date.now() + expiresIn.value * 1000).toString();

    console.log('💾 Guardando en localStorage...');
    localStorage.setItem('accessToken', accessToken.value);
    localStorage.setItem('rolId', rolId.value);
    localStorage.setItem('rol', rol.value);
    localStorage.setItem('userRut', rutFromResponse);
    localStorage.setItem('password', password.value);
    localStorage.setItem('full_name', full_name.value);
    localStorage.setItem('father_lastname', father_lastname.value);
    localStorage.setItem('externalToken', externalToken.value);
    localStorage.setItem('expiresAt', expiresAt.value);
    
    console.log('✅ localStorage guardado exitosamente');
    console.log('🏠 Redirigiendo a Home...');

    // Redirigir a Home después del login exitoso
    window.location.href = '/';
  } catch (error) {
    console.error('❌ Error en el login:', error);
    console.error('❌ Detalles del error:', error.response?.data);
    incorrect_login_data.value = true;
    loading.value = false;
  }
};

onMounted(() => {
  // Verificar si hay mensaje de éxito del recover password
  const passwordResetSuccess = localStorage.getItem('password_reset_success');
  const passwordResetMessage = localStorage.getItem('password_reset_message');
  
  if (passwordResetSuccess === '1' && passwordResetMessage) {
    successMessage.value = passwordResetMessage;
    localStorage.removeItem('password_reset_success');
    localStorage.removeItem('password_reset_message');
  }
  
  // Limpiar el localStorage al cargar la página de login
  // localStorage.clear(); // Comentado para debugging - no borrar tokens
});
</script>

<template>
  <v-container fluid class="fill-height bg-white">
    <v-row align="center" justify="center" class="fill-height">
      <v-col cols="12" sm="8" md="6" lg="4" xl="3">
        <div class="text-center">
          <Logo class="mb-8" />
          
          <v-card elevation="0" class="pa-8" style="border: 1px solid #e0e0e0; border-radius: 8px;">
            <h2 class="text-h4 mb-6 text-center">Iniciar Sesión</h2>

            <v-alert v-if="successMessage" type="success" class="mb-6 text-left">
              {{ successMessage }}
            </v-alert>

            <v-alert v-if="incorrect_login_data" type="error" class="mb-6 text-left">
              Credenciales incorrectas. Por favor, verifica tu RUT y contraseña.
            </v-alert>

            <v-form @submit.prevent="login">
              <div class="mb-4">
                <v-label class="text-body-1 font-weight-medium mb-2 text-left d-block">RUT</v-label>
                <v-text-field
                  v-model="rut"
                  placeholder="17341399-8"
                  variant="outlined"
                  color="primary"
                  density="comfortable"
                  hide-details
                  :disabled="loading"
                  v-mask="['########-X']"
                  required
                />
              </div>

              <div class="mb-6">
                <v-label class="text-body-1 font-weight-medium mb-2 text-left d-block">Contraseña</v-label>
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
                :disabled="!rut || !password"
                class="mb-4"
              >
                Iniciar Sesión
              </v-btn>
            </v-form>

            <div class="text-center">
              <router-link to="/recover_password" class="text-primary text-decoration-none text-body-2">
                ¿Olvidaste tu contraseña?
              </router-link>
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
