<script setup lang="ts">
import { ref } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

const router = useRouter();
const isLoading = ref(false);

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

// theme breadcrumb
const page = ref({ title: 'Solicitar Folios CAF' });
const breadcrumbs = ref([
  {
    title: 'Facturación',
    disabled: false,
    href: '#'
  },
  {
    title: 'CAF',
    disabled: false,
    href: '#'
  },
  {
    title: 'Boletas',
    disabled: false,
    href: '/caf_machine_tickets'
  },
  {
    title: 'Solicitar Folios',
    disabled: true,
    href: '#'
  }
]);

// Datos del formulario
const formData = ref({
  segment: '',
  quantity: null
});

// Opciones de segmento
const segments = [
  { title: 'Segmento 1', value: '1' },
  { title: 'Segmento 2', value: '2' },
  { title: 'Segmento 3', value: '3' }
];

// Validación
const errorMessage = ref<string>('');

const validateForm = (): boolean => {
  if (!formData.value.segment) {
    errorMessage.value = 'Debe seleccionar un segmento';
    return false;
  }
  if (!formData.value.quantity || formData.value.quantity <= 0) {
    errorMessage.value = 'Debe ingresar una cantidad válida';
    return false;
  }
  errorMessage.value = '';
  return true;
};

const submitForm = async () => {
  if (!validateForm()) {
    return;
  }

  isLoading.value = true;
  const token = localStorage.getItem('accessToken');

  try {
    const response = await axios.post(
      'http://127.0.0.1:8000/api/cafs/request',
      {
        segment: formData.value.segment,
        quantity: formData.value.quantity
      },
      {
        headers: {
          accept: 'application/json',
          Authorization: `Bearer ${token}`
        }
      }
    );

    // Verificar si la respuesta indica éxito
    const messageData = response.data?.message;
    
    if (messageData?.success === false) {
      // Guardar mensaje de error y redirigir
      localStorage.setItem('request_folio_status', '0');
      localStorage.setItem('request_folio_error', 'El honorario no ha podido ser creado.');
      router.push('/caf_machine_tickets');
      return;
    }

    // Solo redirigir si realmente fue exitoso
    if (messageData?.success === true || response.data) {
      localStorage.setItem('request_folio_status', '1');
      router.push('/caf_machine_tickets');
    }
  } catch (error: any) {
    if (error.response?.status === 401) {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      // Guardar mensaje de error y redirigir
      localStorage.setItem('request_folio_status', '0');
      localStorage.setItem('request_folio_error', 'El honorario no ha podido ser creado.');
      router.push('/caf_machine_tickets');
    }
  } finally {
    isLoading.value = false;
  }
};

const cancel = () => {
  router.push('/caf_machine_tickets');
};
</script>

<template>
  <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs"></BaseBreadcrumb>

  <v-row>
    <v-col cols="12">
      <div v-if="isLoading" class="loader-overlay text-center">
        <img src="/assets/loader/loader.gif" alt="Cargando..." />
      </div>

      <v-card v-if="isLoading == false" variant="flat" rounded="lg">
        <v-card variant="outlined" rounded="lg">
          <div class="pa-5">
            <h5 class="text-h5 mb-0">Solicitar Folios CAF</h5>
          </div>

          <v-divider></v-divider>

          <v-card-text>
            <v-alert v-if="errorMessage" type="error" class="mb-4">
              {{ errorMessage }}
            </v-alert>

            <v-row>
              <v-col cols="12" lg="6">
                <v-label class="mb-2 font-weight-medium">Segmento <span class="text-error">*</span></v-label>
                <v-select
                  color="primary"
                  label="- Seleccione -"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.segment"
                  :items="segments"
                  item-title="title"
                  item-value="value"
                >
                </v-select>
              </v-col>

              <v-col cols="12" lg="6">
                <v-label class="mb-2 font-weight-medium">Cantidad <span class="text-error">*</span></v-label>
                <v-text-field
                  color="primary"
                  label="Ingrese la cantidad"
                  variant="outlined"
                  density="comfortable"
                  type="number"
                  min="1"
                  hide-details
                  v-model="formData.quantity"
                >
                </v-text-field>
              </v-col>

              <v-col cols="12" class="text-end pt-6">
                <v-btn 
                  color="primary" 
                  rounded="md" 
                  variant="flat"
                  class="me-3"
                  @click="submitForm"
                >
                  Solicitar
                </v-btn>
                <v-btn 
                  color="error" 
                  rounded="md" 
                  variant="flat"
                  @click="cancel"
                >
                  Cancelar
                </v-btn>
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>
      </v-card>
    </v-col>
  </v-row>
</template>

<style scoped>
.loader-overlay {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
}
</style>
