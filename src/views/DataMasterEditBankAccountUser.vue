<script setup lang="ts">
import { ref, onMounted } from 'vue';
import axios from '@/utils/axios';
import { useRouter, useRoute } from 'vue-router';
import SvgSprite from '@/components/shared/SvgSprite.vue';

const router = useRouter();
const route = useRoute();

import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

const page = ref({ title: 'Editar Cuenta Bancaria' });
const breadcrumbs = ref([
  { title: 'Datos Maestros', disabled: false, href: '#' },
  { title: 'Cuenta Bancaria', disabled: false, href: '/bank_account_user' },
  { title: 'Editar Cuenta Bancaria', disabled: true, href: '#' }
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

const getBankAccountUser = async () => {
  try {
    const id = route.params.id;
    const accessToken = localStorage.getItem('accessToken');
    
    const response = await axios.get(
      `http://127.0.0.1:8000/api/bank_account_users/${id}`,
      {
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${accessToken}`
        }
      }
    );

    const data = JSON.parse(response.data.message);
    const bankAccountData = data.bank_account_user_data;
    
    formData.value = {
      rut: bankAccountData.rut,
      bank_account_name: bankAccountData.bank_account_name,
      bank_account_type_id: bankAccountData.bank_account_type_id,
      bank_account_number: bankAccountData.bank_account_number,
      bank_account_email: bankAccountData.bank_account_email
    };

  } catch (error: unknown) {
    console.error('Error al obtener la cuenta bancaria:', error);
    alertMessage.value = 'Error al cargar los datos de la cuenta bancaria';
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
    const id = route.params.id;
    const response = await axios.put(
      `http://127.0.0.1:8000/api/bank_account_users/update/${id}`,
      formData.value,
      {
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${accessToken}`
        }
      }
    );

    successMessage.value = response.data.message || 'Cuenta bancaria actualizada exitosamente.';

    // Ocultar el mensaje de éxito después de 5 segundos
    setTimeout(() => {
      successMessage.value = '';
    }, 5000);

    // Redireccionar después de 2 segundos
    setTimeout(() => {
      router.push('/bank_account_user');
    }, 2000);

  } catch (error: unknown) {
    console.error('Error al actualizar la cuenta bancaria:', error);
    
    if (error && typeof error === 'object' && 'response' in error) {
      const axiosError = error as { response?: { status?: number; data?: { message?: string } } };
      if (axiosError.response?.status === 401) {
        localStorage.removeItem('accessToken');
        window.location.reload();
      } else {
        const errorMessage = axiosError.response?.data?.message || 'Error al actualizar la cuenta bancaria';
        alertMessage.value = errorMessage;
      }
    } else {
      alertMessage.value = 'Error al actualizar la cuenta bancaria';
    }
  } finally {
    isLoading.value = false;
  }
};

const getBack = () => {
  router.push('/bank_account_user');
};

onMounted(() => {
  getBankAccountUser();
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
            <v-btn color="primary" rounded="md" variant="flat" class="me-4" @click="submitForm"> Actualizar </v-btn>

            <v-btn color="error" rounded="md" variant="outlined" @click="getBack"><SvgSprite name="custom-close-circle-outline" style="width: 16px; height: 16px; margin-right: 8px;" />Cancelar </v-btn>
          </v-col>
        </v-card>
      </v-card>
    </v-col>
  </v-row>
</template>
