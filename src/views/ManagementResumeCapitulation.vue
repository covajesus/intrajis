<script setup lang="ts">
import { ref, onMounted } from 'vue';
import axios from 'axios';
import { useRouter, useRoute } from 'vue-router';

const router = useRouter(); // Inicializa el router

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';
import UiParentCard from '@/components/shared/UiParentCard.vue';

const page = ref({ title: 'Revisar Rendición' });
const breadcrumbs = ref([
  { title: 'Rendiciones', disabled: false, href: '#' },
  { title: 'Revisar Rendición', disabled: true, href: '#' }
]);
const answers = ref([
  { value: '1', text: 'Aceptarla' },
  { value: '2', text: 'Rechazarla' }
]);

const formData = ref({
  document_date: null as string | null,
  supplier_rut: null as string | null,
  document_number: null as number | null,
  document_type_id: null as number | null,
  capitulation_type_id: null as number | null,
  branch_office_id: null as number | null,
  expense_type_id: null as number | null,
  description: null as string | null,
  amount: null as number | null,
  file: null as File | null,
  question: null as string | null,
  why_was_rejected: null,
  period: null as string | null,
  payment_date: null as string | null,
  payment_number: null as string | null
});

const branch_offices = ref([]);
const file_path = ref('');
const expense_types = ref([]);
const payment_support_file_path = ref('');
const document_types = ref([
  { id: 33, document_type: 'Factura' },
  { id: 39, document_type: 'Boleta' }
]);
const capitulation_types = ref([
  { id: 1, capitulation_type: 'Fondo por Rendir' },
  { id: 2, capitulation_type: 'Rendición de Gastos' }
]);
const alertMessage = ref('');

const getBranchOffices = async () => {
  const token = localStorage.getItem('accessToken');
  try {
    const response = await axios.get('http://127.0.0.1:8000/api/branch_offices/', {
      headers: { accept: 'application/json', Authorization: `Bearer ${token}` }
    });
    branch_offices.value = response.data.message;
  } catch (error: any) {
    console.error('Error al obtener las sucursales:', error);

    // Verificar si el error es un 401
    if (error.response?.status === 401) {
      // Eliminar el token almacenado y redirigir a inicio de sesión
      localStorage.removeItem('accessToken');
      window.location.reload();
    }
  }
};

const getCapitulation = async (id: number) => {
  try {
    const response = await axios.get(`http://127.0.0.1:8000/api/capitulations/edit/${id}`);

    const message = typeof response.data.message === 'string' ? JSON.parse(response.data.message) : response.data.message;

    formData.value = Object.assign({}, formData.value, {
      document_date: message.capitulation_data.document_date,
      supplier_rut: message.capitulation_data.supplier_rut,
      document_number: message.capitulation_data.document_number,
      document_type_id: message.capitulation_data.document_type_id,
      capitulation_type_id: message.capitulation_data.capitulation_type_id,
      branch_office_id: message.capitulation_data.branch_office_id,
      expense_type_id: message.capitulation_data.expense_type_id,
      description: message.capitulation_data.description,
      amount: message.capitulation_data.amount,
      period: message.capitulation_data.period,
      payment_date: message.capitulation_data.payment_date,
      payment_number: message.capitulation_data.payment_number
    });
  } catch (error) {
    console.error('Error al obtener las patentes:', error);
  }
};

const getExpenseTypes = async () => {
  const accessToken = localStorage.getItem('accessToken');
  try {
    const response = await axios.get('http://127.0.0.1:8000/api/expense_types/', {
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

const getCapitulationSupport = async () => {
  try {
    const response = await axios.get('http://127.0.0.1:8000/api/capitulations/support/' + router.currentRoute.value.params.id, {
      headers: {
        accept: 'application/json'
      }
    });

    file_path.value = response.data.message;
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener el soporte:', error);
    }
  }
};

const getPaymentCapitulationSupport = async () => {
  try {
    const response = await axios.get('http://127.0.0.1:8000/api/capitulations/payment_support/' + router.currentRoute.value.params.id, {
      headers: {
        accept: 'application/json'
      }
    });

    payment_support_file_path.value = response.data.message;
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener el soporte:', error);
    }
  }
};

const route = useRoute();
const capitulationId = route.params.id as string;

onMounted(() => {
  getBranchOffices();
  getExpenseTypes();
  getCapitulation(Number(capitulationId));
  getCapitulationSupport();
  getPaymentCapitulationSupport();
});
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
              <v-col cols="12" lg="12">
                <center><img :src="file_path" height="400" /></center>
              </v-col>
            </v-row>
            <br />
            <v-divider></v-divider>
            <br />
            <v-row>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Fecha del Documento</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Fecha y Hora"
                  density="comfortable"
                  aria-label="client"
                  variant="outlined"
                  type="date"
                  hide-details
                  v-model="formData.document_date"
                  disabled="true"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">RUT del Proveedor</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="RUT del Proveedor"
                  variant="outlined"
                  density="comfortable"
                  v-mask="['########-X']"
                  aria-label="rut"
                  type="text"
                  hide-details
                  v-model="formData.supplier_rut"
                  disabled="true"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">N° de Documento</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="N° de Documento"
                  density="comfortable"
                  aria-label="client"
                  variant="outlined"
                  type="number"
                  hide-details
                  v-model="formData.document_number"
                  disabled="true"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Tipo de DTE</v-label>
                <v-select
                  color="primary"
                  label="Selecciona Tipo de DTE"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.document_type_id"
                  :items="document_types"
                  item-title="document_type"
                  item-value="id"
                  disabled="true"
                >
                </v-select>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Tipo de Rendición</v-label>
                <v-select
                  color="primary"
                  label="Selecciona Tipo de DTE"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.capitulation_type_id"
                  :items="capitulation_types"
                  item-title="capitulation_type"
                  item-value="id"
                  disabled="true"
                >
                </v-select>
              </v-col>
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
                  disabled="true"
                >
                </v-select>
              </v-col>
              <v-col cols="12" lg="12">
                <v-label class="mb-2">Descripción</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Descripción"
                  density="comfortable"
                  aria-label="client"
                  variant="outlined"
                  type="text"
                  hide-details
                  v-model="formData.description"
                  disabled="true"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Tipo de Gastos</v-label>
                <v-select
                  color="primary"
                  label="Selecciona una Sucursal"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.expense_type_id"
                  :items="expense_types"
                  item-title="expense_type"
                  item-value="id"
                  disabled="true"
                >
                </v-select>
              </v-col>
              <v-col cols="12" lg="4">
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
                  disabled="true"
                >
                </v-text-field>
              </v-col>
              <hr />
            </v-row>
            <v-row>
              <div class="pa-5">
                <h5 class="text-subtitle-1 mb-0">Detalles de Pago</h5>
              </div>
              <br />
              <v-divider></v-divider>
              <br />
              <v-row>
                <v-col cols="12" lg="12">
                  <center><img :src="payment_support_file_path" height="400" /></center>
                </v-col>
              </v-row>
              <br />
              <v-divider></v-divider>
              <br />
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Fecha de Pago</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Monto"
                  density="comfortable"
                  aria-label="client"
                  variant="outlined"
                  type="date"
                  hide-details
                  v-model="formData.payment_date"
                  disabled="true"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">N° de Depósito</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="N° de Depósit"
                  density="comfortable"
                  aria-label="client"
                  variant="outlined"
                  type="text"
                  hide-details
                  v-model="formData.payment_number"
                  disabled="true"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Periodo</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Monto"
                  density="comfortable"
                  aria-label="client"
                  variant="outlined"
                  type="month"
                  hide-details
                  v-model="formData.period"
                  disabled="true"
                >
                </v-text-field>
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>
      </v-card>
    </v-col>
  </v-row>
</template>
