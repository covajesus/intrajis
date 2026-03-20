<script setup lang="ts">
import { ref } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';
import SvgSprite from '@/components/shared/SvgSprite.vue';

const router = useRouter();

import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

const page = ref({ title: 'Asientos de Ingresos' });
const breadcrumbs = ref([
  { title: 'Contabilidad', disabled: false, href: '#' },
  { title: 'Asientos de Ingresos', disabled: true, href: '#' }
]);

const formData = ref({
    period: null
});

const isLoading = ref(false);
const alertMessage = ref('');
const successMessage = ref('');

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


  if (!formData.value.period) {
    alertMessage.value = 'Por favor, ingresa un periodo válido.';
    isLoading.value = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  // Validar que el periodo sea mayor o igual al mes y año actual
  const [inputYear, inputMonth] = formData.value.period.split('-').map(Number);
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1; // getMonth() es 0-indexado

  try {
    const response = await axios.post(
      `http://127.0.0.1:8000/api/accountability/assets/store/${formData.value.period}`,
      {},
      {
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${accessToken}`
        }
      }
    );

    // Formatear el período de YYYY-MM a MM-YYYY para el mensaje
    const formatPeriod = (period: string) => {
      if (!period) return period;
      const [year, month] = period.split('-');
      return `${month}-${year}`;
    };

    const formattedPeriod = formatPeriod(formData.value.period);
    successMessage.value = response.data.message || `Los asientos de ingresos han sido cargados exitosamente para el período ${formattedPeriod}.`;

    // Ocultar el mensaje de éxito después de 5 segundos
    setTimeout(() => {
      successMessage.value = '';
    }, 5000);

    formData.value = {
      period: null
    };
  } catch (error) {
    console.error('Error al cargar los asientos de ingresos:', error);
  } finally {
    isLoading.value = false;
  }
};

const getBack = () => {
  router.push('/');
};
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
                <v-label class="mb-2">Periodo</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Periodo"
                  density="comfortable"
                  aria-label="client"
                  variant="outlined"
                  type="month"
                  hide-details
                  v-model="formData.period"
                >
                </v-text-field>
              </v-col>
            </v-row>
          </v-card-text>
          <v-col cols="12" class="text-end">
            <v-btn color="primary" rounded="md" variant="flat" class="me-4" @click="submitForm"> Cargar </v-btn>

            <v-btn color="error" rounded="md" variant="outlined" @click="getBack"><SvgSprite name="custom-close-circle-outline" style="width: 16px; height: 16px; margin-right: 8px;" />Cancelar </v-btn>
          </v-col>
        </v-card>
      </v-card>
    </v-col>
  </v-row>
</template>


