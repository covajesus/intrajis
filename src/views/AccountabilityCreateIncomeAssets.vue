<script setup lang="ts">
import { ref, onMounted } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

const router = useRouter();

import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';
import SvgSprite from '@/components/shared/SvgSprite.vue';

const page = ref({ title: 'Carga De Asientos de Ingresos' });
const breadcrumbs = ref([
  { title: 'Contabilidad', disabled: false, href: '#' },
  { title: 'Carga De Asientos de Ingresos', disabled: true, href: '#' }
]);

const formData = ref({
    period: null,
    branch_office_id: null,
    expense_type_id: null
});

const isLoading = ref(false);
const alertMessage = ref('');
const successMessage = ref('');
const branch_offices = ref([]);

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

  if (!formData.value.period) {
    alertMessage.value = 'Por favor, ingresa un periodo válido.';
    isLoading.value = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  try {
    if (formData.value.branch_office_id == '' || formData.value.branch_office_id == null) {
      formData.value.branch_office_id = 0;
    }

    const response = await axios.get(
      'http://127.0.0.1:8000/api/accountability/income_assets/store/' + formData.value.branch_office_id + '/' + formData.value.period,
      {
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${accessToken}`
        }
      }
    );

    successMessage.value = 'Los asientos de ingresos han sido cargados exitosamente.';

    formData.value = {
      period: null,
      branch_office_id: null,
      expense_type_id: null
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

const getBranchOffices = async () => {
  const token = localStorage.getItem('accessToken');
  try {
    const response = await axios.get('http://127.0.0.1:8000/api/branch_offices/', {
      headers: { accept: 'application/json', Authorization: `Bearer ${token}` }
    });

    branch_offices.value = [
      { id: null, branch_office: 'Todas las sucursales' },
      ...response.data.message
    ];
  } catch (error: unknown) {
    console.error('Error al obtener las sucursales:', error);

    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    }
  }
};

onMounted(() => {
  getBranchOffices();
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
        <img src="/public/assets/loader/loader.gif" alt="Cargando..." />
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
                  label="Periodo (YYYY-MM)"
                  density="comfortable"
                  aria-label="client"
                  variant="outlined"
                  type="month"
                  hide-details
                  v-model="formData.period"
                  placeholder="2024-01"
                  clearable
                >
                </v-text-field>
                <v-label class="text-caption text-grey mt-1">
                  Formato: YYYY-MM (ejemplo: 2024-01 para Enero 2024)
                </v-label>
              </v-col>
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
            </v-row>
          </v-card-text>
          <v-col cols="12" class="text-end">
            <v-btn color="primary" rounded="md" variant="flat" class="me-4" @click="submitForm"> 
              Cargar 
            </v-btn>

            <v-btn color="error" rounded="md" variant="outlined" @click="getBack">
              <SvgSprite name="custom-close-circle-outline" style="width: 16px; height: 16px; margin-right: 8px;" />
              Cancelar 
            </v-btn>
          </v-col>
        </v-card>
      </v-card>
    </v-col>
  </v-row>
</template>

<style scoped>
.loader-overlay {
  margin-top: 100px;
}
</style>
