<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';
import { useRoute, useRouter } from 'vue-router';

const router = useRouter();

import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

const page = ref({ title: 'Crear Asiento Manual' });
const breadcrumbs = ref([
  { title: 'Contabilidad', disabled: false, href: '#' },
  { title: 'Crear Asiento Manual', disabled: true, href: '#' }
]);

const formData = ref({
  period: null,
  branch_office_id: null,
  expense_type_id: null,
  amount: null,
  tax_status_id: null
});

const answers = ref([
  { value: '1', text: 'Si' },
  { value: '2', text: 'No' }
]);

const isLoading = ref(false);
const alertMessage = ref('');
const successMessage = ref('');
const branch_offices = ref([]);
const expense_types = ref([]);

const getExpenseTypes = async () => {
  const accessToken = localStorage.getItem('accessToken');
  isLoading.value = true;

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
  } finally {
    isLoading.value = false;
  }
};

const submitForm = async () => {
  isLoading.value = true;
  const accessToken = localStorage.getItem('accessToken');
  alertMessage.value = '';

  if (!accessToken) {
    alertMessage.value = 'No se encontrí el token de acceso. Por favor, inicia sesión nuevamente.';
    isLoading.value = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  if (!formData.value.period || !formData.value.branch_office_id || !formData.value.expense_type_id || formData.value.amount === null) {
    alertMessage.value = 'Por favor, completa todos los campos obligatorios.';
    isLoading.value = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  const data = {
    period: formData.value.period,
    branch_office_id: formData.value.branch_office_id,
    expense_type_id: formData.value.expense_type_id,
    amount: formData.value.amount,
    tax_status_id: formData.value.tax_status_id
  };

  try {
    const response = await axios.post(
      'http://127.0.0.1:8000/api/accountability/store', data,
      {
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${accessToken}` }
      }
    );

    successMessage.value = 'El asiento han sido creado exitosamente.';

    formData.value.period = null;
    formData.value.branch_office_id = null;
    formData.value.expense_type_id = null;
    formData.value.amount = null;
    formData.value.tax_status_id = null;
  } catch (error) {
    console.error('Error al crear el asiento:', error);
    alert('Error al crear el asiento.');
  } finally {
    isLoading.value = false;
  }
};

const getBack = () => {
  router.push('/');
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

onMounted(() => {
  const createMassiveAccountabilityStatus = localStorage.getItem('create_massive_accountability_status');
  if (createMassiveAccountabilityStatus === '1') {
    successMessage.value = 'Guardado con éxito';
    localStorage.removeItem('create_massive_accountability_status'); // Limpiar el estado
  }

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
            <template v-slot:append>
              <v-btn @click="createMassiveAccountability" variant="flat" color="success" size="small" rounded="md">Carga Masiva</v-btn>
            </template>
          </v-toolbar>

          <v-divider></v-divider>
          <v-card-text>
            <v-row>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Sucursal</v-label>
                <v-select
                  color="primary"
                  label="Selecciona una Sucursal"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.branch_office_id"
                  :items="branch_offices"
                  item-title="branch_office"
                  item-value="id"
                >
                </v-select>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Tipo de Gastos</v-label>
                <v-select
                  color="primary"
                  label="Selecciona una Tipo de Gasto"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.expense_type_id"
                  :items="expense_types"
                  item-title="expense_type"
                  item-value="id"
                >
                </v-select>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Monto</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Monto"
                  density="comfortable"
                  aria-label="client"
                  variant="outlined"
                  type="number"
                  hide-details
                  v-model="formData.amount"
                >
                </v-text-field>
              </v-col>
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
              <v-col cols="12" lg="6">
                <v-label class="mb-2">¿Debe tener IVA?</v-label>
                <v-select
                  color="primary"
                  label="Selecciona"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.tax_status_id"
                  :items="answers"
                  item-title="text"
                  item-value="value"
                ></v-select>
              </v-col>
            </v-row>
          </v-card-text>
          <v-col cols="12" class="text-end">
            <v-btn color="primary" rounded="md" variant="flat" class="me-4" @click="submitForm">
              <SvgSprite name="custom-square-check-outline" style="width: 16px; height: 16px; margin-right: 8px;" />
              Guardar
            </v-btn>

            <v-btn color="error" rounded="md" variant="outlined" @click="getBack"><SvgSprite name="custom-close-circle-outline" style="width: 16px; height: 16px; margin-right: 8px;" />Cancelar </v-btn>
          </v-col>
        </v-card>
      </v-card>
    </v-col>
  </v-row>
</template>


