<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';
import { useRoute, useRouter } from 'vue-router';

const router = useRouter();

import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';
import { truncate } from 'lodash';

const page = ref({ title: 'Carga de Remuneraciones' });
const breadcrumbs = ref([
  { title: 'Contabilidad', disabled: false, href: '#' },
  { title: 'Carga de Remuneraciones', disabled: true, href: '#' }
]);

const formData = ref({
  period: null,
  file: null as File | null, // Archivo
});

const isLoading = ref(false);
const alertMessage = ref('');
const successMessage = ref('');
const branch_offices = ref([]);
const expense_types = ref([]);

const getExpenseTypes = async () => {
  const accessToken = localStorage.getItem('accessToken');
  try {
    const response = await axios.get('http://127.0.0.1:8000/api/expense_types/eerr_visibles', {
      headers: { accept: 'application/json', Authorization: `Bearer ${accessToken}` }
    });
    expense_types.value = response.data.message;
  } catch (error: any) {
    console.error('Error al obtener los tipos de gastos:', error);

    if (error.response?.status === 401) {
      localStorage.removeItem('accessToken');
      window.location.reload();
    }
  }
};

const submitForm = async () => {
  alertMessage.value = ''; // Reseteamos el mensaje de alerta
  isLoading.value = true;

  // validación de los campos
  if (
    !formData.value.file
  ) {
    alertMessage.value = 'Todos los campos son obligatorios.';
    return; // No continuar con el envío si hay campos vacíos
  }

  const fd = new FormData();

  if (formData.value.file) {
    fd.append('support', formData.value.file);
  }

  try {
    const response = await axios.post('http://127.0.0.1:8000/api/remunerations/store', fd, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });

    successMessage.value = 'Remuneraciones guardadas correctamente.';
  } catch (error) {
    console.error('Error al guardar las remuneraciones:', error);
    alert('Error al subir las remuneraciones.');
  } finally {
    isLoading.value = false; // Finalizar el estado de carga
  }
};

const getBack = () => {
  router.push('/manual_asset/create');
};

const getBranchOffices = async () => {
  const token = localStorage.getItem('accessToken');
  try {
    const response = await axios.get('http://127.0.0.1:8000/api/branch_offices/', {
      headers: { accept: 'application/json', Authorization: `Bearer ${token}` }
    });
    branch_offices.value = response.data.message;
  } catch (error: any) {
    console.error('Error al obtener las sucursales:', error);

    if (error.response?.status === 401) {
      localStorage.removeItem('accessToken');
      window.location.reload();
    }
  }
};

const createMassiveAccountability = () => {
  router.push('/massive_accountability');
};

// Agregar función para refrescar el formulario
const refreshForm = () => {
  isLoading.value = true;
  formData.value = {
    period: null,
    file: null
  };
  alertMessage.value = '';
  successMessage.value = '';
  isLoading.value = false;
  getBranchOffices();
  getExpenseTypes();
};

onMounted(() => {
  getBranchOffices();
  getExpenseTypes();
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
          <v-toolbar
            flat
            class="px-2 position-sticky stickyHeader bg-containerBg"
            rounded="md"
            color="inherit"
            density="comfortable"
            style="border-bottom-left-radius: 0 !important; border-bottom-right-radius: 0 !important"
          >
            <v-toolbar-title class="text-h5">Datos</v-toolbar-title>
          </v-toolbar>

          <v-divider></v-divider>
          <v-card-text>
            <v-row>
              <v-col cols="12" lg="12">
                <v-label class="mb-2">Subir Archivo</v-label>
                <v-file-input v-model="formData.file" label="Selecciona un archivo" accept=".jpg,.png,.pdf" outlined dense></v-file-input>
              </v-col>
            </v-row>
          </v-card-text>
          <v-col cols="12" class="text-end">
            <v-btn color="primary" rounded="md" variant="flat" class="me-4" @click="submitForm">
              <SvgSprite name="custom-square-check-outline" style="width: 16px; height: 16px; margin-right: 8px;" />
              Guardar
            </v-btn>
            <v-btn color="warning" rounded="md" variant="flat" class="me-4" @click="refreshForm"><SvgSprite name="custom-refresh-2" style="width: 16px; height: 16px; margin-right: 8px;" />Refrescar </v-btn>
            <v-btn color="error" rounded="md" variant="outlined" @click="getBack"><SvgSprite name="custom-close-circle-outline" style="width: 16px; height: 16px; margin-right: 8px;" />Cancelar </v-btn>
          </v-col>
        </v-card>
      </v-card>
    </v-col>
  </v-row>
</template>




