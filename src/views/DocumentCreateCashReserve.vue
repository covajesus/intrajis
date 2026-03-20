<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

const router = useRouter();

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

const page = ref({ title: 'Crear Fondo de Caja' });
const breadcrumbs = ref([
  {
    title: 'Documentos',
    disabled: false,
    href: '#'
  },
  { title: 'Fondo de Caja', disabled: false, href: '#' },
  { title: 'Crear Fondo de Caja', disabled: true, href: '#' }
]);

const formData = ref({
  branch_office_id: null as number | null,
  amount: null as number | null,
  cashier_id: null as number | null
});

const branch_offices = ref([]);
const alertMessage = ref('');
const cashiers = ref([]);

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

const submitForm = async () => {
  alertMessage.value = '';

  if (!formData.value.branch_office_id || !formData.value.cashier_id || !formData.value.amount) {
    alertMessage.value = 'Todos los campos son obligatorios.';
    return;
  }

  const fd = new FormData();

  if (formData.value.branch_office_id !== null) {
    fd.append('branch_office_id', formData.value.branch_office_id.toString());
  }

  if (formData.value.cashier_id !== null) {
    fd.append('cashier_id', formData.value.cashier_id.toString());
  }

  if (formData.value.amount !== null) {
    fd.append('amount', formData.value.amount.toString());
  }

  try {
    const response = await axios.post('http://127.0.0.1:8000/api/cash_reserves/store', fd, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });

    localStorage.setItem('create_cash_reserve_status', '1');

    router.push('/cash_reserves');
  } catch (error) {
    console.error('Error al guardar el fondo de caja:', error);
    alert('Error al subir el archivo o guardar el fondo de caja.');
  }
};

const getCashiers = async () => {
  try {
    const response = await axios.get('http://127.0.0.1:8000/api/cashiers/' + formData.value.branch_office_id, {
      headers: {
        accept: 'application/json'
      }
    });

    const data = response.data.message;
    console.log(data);
    if (data == 'No data found') {
      cashiers.value = [];
    } else {
      cashiers.value = data;
    }
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la lista de cajas:', error);
    }
  }
};

const handleBranchOfficeChange = () => {
  console.log('Cambio de sucursal detectado, limpiando caja.');
  formData.value.cashier_id = null;
  cashiers.value = [];
  getCashiers();
};

const getBack = () => {
  router.push('/cash_reserves');
};

onMounted(() => {
  getBranchOffices();
});

watch(
  () => formData.value.branch_office_id,
  (newValue, oldValue) => {
    console.log('Cambio detectado en branch_office_id:', { oldValue, newValue });

    if (newValue !== null) {
      formData.value.cashier_id = null; // Limpia la caja seleccionada
      cashiers.value = []; // Limpia las cajas visualmente
      getCashiers(); // Carga las cajas de la sucursal seleccionada
    }
  }
);
</script>

<template>
  <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs" />
  <v-row>
    <v-alert v-if="alertMessage" type="error">
      {{ alertMessage }}
    </v-alert>
    <v-col cols="12" md="12">
      <v-card variant="flat" rounded="lg">
        <v-card variant="outlined" rounded="lg">
          <div class="pa-5">
            <h5 class="text-subtitle-1 mb-0">Datos</h5>
          </div>

          <v-divider></v-divider>
          <v-card-text>
            <v-row>
              <v-col cols="12" lg="4">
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
                  @change="handleBranchOfficeChange"
                >
                </v-select>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Caja</v-label>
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
                >
                </v-select>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Monto</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Monto"
                  variant="outlined"
                  density="comfortable"
                  aria-label="amount"
                  type="number"
                  hide-details
                  v-model="formData.amount"
                >
                </v-text-field>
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


