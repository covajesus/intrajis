<script setup lang="ts">
import { ref, watch } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

const router = useRouter();
const isLoading = ref(false);

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

// theme breadcrumb
const page = ref({ title: 'Solicitar Folios' });
const breadcrumbs = ref([
  {
    title: 'Folios',
    disabled: false,
    href: '/folios/report'
  },
  {
    title: 'Solicitar Folios',
    disabled: true,
    href: '#'
  }
]);

// Datos del formulario
const formData = ref({
  branch_office_id: null as number | null,
  cashier_id: null as number | null,
  quantity: null as number | null
});

// Listas
const branch_offices = ref([]);
const cashiers = ref([]);

// Validación
const errorMessage = ref<string>('');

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

const getCashiers = async () => {
  if (!formData.value.branch_office_id) {
    cashiers.value = [];
    return;
  }

  const token = localStorage.getItem('accessToken');
  try {
    const response = await axios.get(`http://127.0.0.1:8000/api/cashiers/${formData.value.branch_office_id}`, {
      headers: { accept: 'application/json', Authorization: `Bearer ${token}` }
    });
    cashiers.value = response.data.message;
  } catch (error: any) {
    console.error('Error al obtener las cajas:', error);

    if (error.response?.status === 401) {
      localStorage.removeItem('accessToken');
      window.location.reload();
    }
  }
};

// Watcher para cuando cambia la sucursal
watch(() => formData.value.branch_office_id, (newValue) => {
  formData.value.cashier_id = null;
  if (newValue) {
    getCashiers();
  } else {
    cashiers.value = [];
  }
});

const validateForm = (): boolean => {
  if (!formData.value.branch_office_id) {
    errorMessage.value = 'Debe seleccionar una sucursal';
    return false;
  }
  if (!formData.value.cashier_id) {
    errorMessage.value = 'Debe seleccionar una caja';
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
      'http://127.0.0.1:8000/api/cafs/manual',
      {
        branch_office_id: formData.value.branch_office_id,
        cashier_id: formData.value.cashier_id,
        quantity: formData.value.quantity
      },
      {
        headers: {
          accept: 'application/json',
          Authorization: `Bearer ${token}`
        },
        responseType: 'blob'
      }
    );

    // Crear un enlace de descarga para el archivo SQL
    const blob = new Blob([response.data], { type: 'application/sql' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    
    // Extraer el nombre del archivo del header Content-Disposition si está disponible
    const contentDisposition = response.headers['content-disposition'];
    let filename = `caf_manual_${formData.value.branch_office_id}_${formData.value.cashier_id}.sql`;
    
    if (contentDisposition) {
      const filenameMatch = contentDisposition.match(/filename="?(.+)"?/);
      if (filenameMatch && filenameMatch[1]) {
        filename = filenameMatch[1];
      }
    }
    
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);

    // Mostrar mensaje de éxito
    localStorage.setItem('request_folio_status', '1');
    router.push('/folios/report');
  } catch (error: any) {
    if (error.response?.status === 401) {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else if (error.response?.status === 400) {
      errorMessage.value = 'Error: No se pudo crear el CAF manual. Verifique los datos ingresados.';
    } else {
      errorMessage.value = 'Error al solicitar los folios. Por favor, intente nuevamente.';
    }
  } finally {
    isLoading.value = false;
  }
};

const cancel = () => {
  router.push('/folios/report');
};

// Cargar sucursales al montar
getBranchOffices();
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
            <h5 class="text-h5 mb-0">Solicitar Folios</h5>
          </div>

          <v-divider></v-divider>

          <v-card-text>
            <v-alert v-if="errorMessage" type="error" class="mb-4">
              {{ errorMessage }}
            </v-alert>

            <v-row>
              <v-col cols="12" lg="6">
                <v-label class="mb-2 font-weight-medium">Sucursal <span class="text-error">*</span></v-label>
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
                <v-label class="mb-2 font-weight-medium">Caja <span class="text-error">*</span></v-label>
                <v-select
                  color="primary"
                  label="Selecciona una Caja"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.cashier_id"
                  :items="cashiers"
                  item-title="cashier"
                  item-value="id"
                  :disabled="!formData.branch_office_id"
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
                  <SvgSprite name="custom-square-check-outline" style="width: 16px; height: 16px; margin-right: 8px;" />
                  Solicitar
                </v-btn>
                <v-btn 
                  color="error" 
                  rounded="md" 
                  variant="outlined"
                  @click="cancel"
                >
                  <SvgSprite name="custom-close-circle-outline" style="width: 16px; height: 16px; margin-right: 8px;" />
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
