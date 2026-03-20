<script setup lang="ts">
import { ref, onMounted } from 'vue';
import axios from '@/utils/axios';
import { useRouter } from 'vue-router';
import SvgSprite from '@/components/shared/SvgSprite.vue';

const router = useRouter();

import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

const page = ref({ title: 'Crear Cuenta Bancaria' });
const breadcrumbs = ref([
  { title: 'Datos Maestros', disabled: false, href: '#' },
  { title: 'Cuenta Bancaria', disabled: false, href: '/bank_account_user' },
  { title: 'Crear Cuenta Bancaria', disabled: true, href: '#' }
]);

const formData = ref({
    rut: '',
    bank_account_name: '',
    bank_account_type_id: null,
    bank_account_number: '',
    bank_account_email: ''
});

const isLoading = ref(false);
const alertMessage = ref('');
const successMessage = ref('');

const bank_account_types = ref([
  { id: 1, name: 'Cuenta Corriente' },
  { id: 2, name: 'Cuenta de Ahorro' },
  { id: 3, name: 'Cuenta Vista' }
]);

// Función para obtener el RUT del usuario desde localStorage
const getCurrentUser = () => {
  try {
    // Obtener RUT directamente de localStorage usando la clave correcta
    const userRut = localStorage.getItem('userRut');
    
    if (userRut) {
      formData.value.rut = userRut;
      console.log('RUT obtenido de localStorage (userRut):', userRut);
      return;
    }
    
    console.log('No se encontró userRut en localStorage');
    
    // Backup: intentar con otras posibles claves
    const userData = localStorage.getItem('userData');
    const userInfo = localStorage.getItem('userInfo');
    const authUser = localStorage.getItem('authUser');
    
    const storageKeys = [
      { key: 'userData', data: userData },
      { key: 'userInfo', data: userInfo },
      { key: 'authUser', data: authUser }
    ];
    
    for (const storage of storageKeys) {
      if (storage.data) {
        try {
          const parsedData = JSON.parse(storage.data);
          console.log(`Datos de ${storage.key}:`, parsedData);
          
          // Buscar RUT en diferentes campos
          let rutFound = parsedData?.rut || parsedData?.user_rut || parsedData?.document_number;
          
          if (rutFound) {
            formData.value.rut = rutFound;
            console.log(`RUT obtenido de ${storage.key}:`, rutFound);
            return;
          }
        } catch (e) {
          console.error(`Error parsing ${storage.key} from localStorage:`, e);
        }
      }
    }
    
    console.log('No se pudo obtener el RUT del localStorage');
  } catch (error) {
    console.error('Error al obtener RUT:', error);
  }
};

const submitForm = async () => {
  isLoading.value = true;
  const accessToken = localStorage.getItem('accessToken');
  alertMessage.value = '';

  if (!accessToken) {
    alertMessage.value = 'No se encontró el token de acceso. Por favor, inicia sesión nuevamente.';
    isLoading.value = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  // Validaciones
  if (!formData.value.rut || !formData.value.bank_account_name || 
      !formData.value.bank_account_type_id || !formData.value.bank_account_number || 
      !formData.value.bank_account_email) {
    alertMessage.value = 'Todos los campos son obligatorios.';
    isLoading.value = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  try {
    const response = await axios.post(
      'http://127.0.0.1:8000/api/bank_account_users/store',
      formData.value,
      {
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${accessToken}`
        }
      }
    );

  localStorage.setItem('create_bank_account_user_status', '1');
  router.push('/bank_account_user');

  } catch (error: unknown) {
    console.error('Error al crear la cuenta bancaria:', error);
    
    if (error && typeof error === 'object' && 'response' in error) {
      const axiosError = error as { response?: { status?: number; data?: { message?: string } } };
      if (axiosError.response?.status === 401) {
        localStorage.removeItem('accessToken');
        window.location.reload();
      } else {
        const errorMessage = axiosError.response?.data?.message || 'Error al crear la cuenta bancaria';
        alertMessage.value = errorMessage;
      }
    } else {
      alertMessage.value = 'Error al crear la cuenta bancaria';
    }
  } finally {
    isLoading.value = false;
  }
};

const getBack = () => {
  router.push('/bank_account_user');
};

// Llamar a getCurrentUser al montar el componente
onMounted(() => {
  getCurrentUser();
});
</script>

<template>
  <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs" />
  <v-row>
    <v-alert v-if="successMessage" type="success">
      {{ successMessage }}
    </v-alert>
    <v-alert v-if="alertMessage" type="error">
      {{ alertMessage }}
    </v-alert>
    <v-col cols="12" md="12">
      <div v-if="isLoading" class="loader-overlay text-center">
        <img src="/assets/loader/loader.gif" alt="Cargando..." />
      </div>
      <v-card v-if="isLoading == false" variant="flat" rounded="lg">
        <v-card variant="outlined" rounded="lg">
          <div class="pa-5">
            <h5 class="text-subtitle-1 mb-0">Datos</h5>
          </div>

          <v-divider></v-divider>
          <v-card-text>
            <v-row>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">RUT</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="RUT"
                  density="comfortable"
                  aria-label="rut"
                  variant="outlined"
                  hide-details
                  v-model="formData.rut"
                  v-mask="['########-X']"
                  placeholder="12345678-9"
                  disabled
                  readonly
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Nombre de la Cuenta</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Nombre de la Cuenta"
                  density="comfortable"
                  aria-label="bank_account_name"
                  variant="outlined"
                  hide-details
                  v-model="formData.bank_account_name"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Tipo de Cuenta</v-label>
                <v-select
                  color="primary"
                  label="Selecciona el Tipo de Cuenta"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.bank_account_type_id"
                  :items="bank_account_types"
                  item-title="name"
                  item-value="id"
                >
                </v-select>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Número de Cuenta</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Número de Cuenta"
                  density="comfortable"
                  aria-label="bank_account_number"
                  variant="outlined"
                  hide-details
                  v-model="formData.bank_account_number"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Correo</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Correo"
                  density="comfortable"
                  aria-label="bank_account_email"
                  variant="outlined"
                  type="email"
                  hide-details
                  v-model="formData.bank_account_email"
                >
                </v-text-field>
              </v-col>
            </v-row>
          </v-card-text>
          <v-col cols="12" class="text-end">
            <v-btn color="primary" rounded="md" variant="flat" class="me-4" @click="submitForm"> Guardar </v-btn>

            <v-btn color="error" rounded="md" variant="outlined" @click="getBack"><SvgSprite name="custom-close-circle-outline" style="width: 16px; height: 16px; margin-right: 8px;" />Cancelar </v-btn>
          </v-col>
        </v-card>
      </v-card>
    </v-col>
  </v-row>
</template>
