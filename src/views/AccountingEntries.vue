<script setup lang="ts">
import { ref } from 'vue';
import axios from 'axios';

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

// theme breadcrumb
const page = ref({ title: 'EERR' });
const breadcrumbs = ref([
  {
    title: 'Contabilidad',
    disabled: false,
    href: '#'
  },
  {
    title: 'EERR',
    disabled: true,
    href: '#'
  }
]);

// Variables reactivas
const selectedMonth = ref<number | null>(null);
const selectedYear = ref<number | null>(null);
const isLoading = ref(false);
const alertMessage = ref('');
const successMessage = ref('');

// Datos para los selectores
const months = [
  { name: 'Enero', value: 1 },
  { name: 'Febrero', value: 2 },
  { name: 'Marzo', value: 3 },
  { name: 'Abril', value: 4 },
  { name: 'Mayo', value: 5 },
  { name: 'Junio', value: 6 },
  { name: 'Julio', value: 7 },
  { name: 'Agosto', value: 8 },
  { name: 'Septiembre', value: 9 },
  { name: 'Octubre', value: 10 },
  { name: 'Noviembre', value: 11 },
  { name: 'Diciembre', value: 12 }
];

const years = [2024, 2025, 2026];

// Función para refrescar asientos
const refreshSeats = async () => {
  // Validación de campos requeridos
  if (!selectedMonth.value || !selectedYear.value) {
    alertMessage.value = 'Ambos campos son requeridos. Por favor selecciona mes y año.';
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  isLoading.value = true;
  alertMessage.value = '';
  successMessage.value = '';

  try {
    // Obtener datos de autenticación
    const external_token = localStorage.getItem('externalToken');
    const userRut = localStorage.getItem('userRut');
    const password = localStorage.getItem('password');

    if (!external_token || !userRut || !password) {
      throw new Error('No se encontraron credenciales de autenticación');
    }

    // Realizar llamada al endpoint
    const response = await axios.post('http://127.0.0.1:8000/api/seats/refresh', {
      external_token: external_token,
      rut: userRut,
      password: password,
      month: selectedMonth.value,
      year: selectedYear.value
    });

    // Mostrar mensaje de éxito
    successMessage.value = `Asientos actualizados correctamente para ${months[selectedMonth.value - 1].name} ${selectedYear.value}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });

    console.log('Respuesta del servidor:', response.data);

    // Refrescar los selects después de la operación exitosa
    selectedMonth.value = null;
    selectedYear.value = null;

  } catch (error: unknown) {
    console.error('Error al refrescar asientos:', error);
    
    if (error instanceof Error) {
      alertMessage.value = `Error: ${error.message}`;
    } else {
      alertMessage.value = 'Error al refrescar los asientos contables';
    }
  } finally {
    isLoading.value = false;
  }
};
</script>

<template>
  <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs"></BaseBreadcrumb>

  <v-row>
    <!-- Mensaje de éxito en verde -->
    <v-alert v-if="successMessage" type="success" class="mb-4">
      {{ successMessage }}
    </v-alert>
    
    <!-- Mensaje de alerta en rojo para errores -->
    <v-alert v-if="alertMessage" type="error" class="mb-4">
      {{ alertMessage }}
    </v-alert>
    
    <v-col cols="12">
      <div v-if="isLoading" class="loader-overlay text-center">
        <img src="/assets/loader/loader.gif" alt="Cargando..." />
      </div>
      <v-card v-if="isLoading == false" variant="flat" rounded="lg">
        <v-card variant="outlined" rounded="lg">
          <div class="pa-5">
            <h5 class="text-subtitle-1 mb-0">Selección de Período</h5>
          </div>

          <v-divider></v-divider>
          <v-card-text>
            <v-row>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Mes</v-label>
                <v-select
                  v-model="selectedMonth"
                  :items="months"
                  item-title="name"
                  item-value="value"
                  variant="outlined"
                  density="comfortable"
                  hide-details
                  color="primary"
                  label="Selecciona un Mes"
                ></v-select>
              </v-col>

              <v-col cols="12" lg="4">
                <v-label class="mb-2">Año</v-label>
                <v-select
                  v-model="selectedYear"
                  :items="years"
                  variant="outlined"
                  density="comfortable"
                  hide-details
                  color="primary"
                  label="Selecciona un Año"
                ></v-select>
              </v-col>

              <v-col cols="12" class="text-end">
                <v-btn
                  color="primary"
                  rounded="md"
                  variant="flat"
                  @click="refreshSeats"
                  :loading="isLoading"
                  class="me-4"
                >
                  Refrescar
                </v-btn>
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>
      </v-card>
    </v-col>
  </v-row>
</template>


