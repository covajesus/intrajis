<script setup lang="ts">
import { ref, onMounted } from 'vue';
import axios from 'axios';
import { useRouter, useRoute } from 'vue-router';

const router = useRouter(); // Inicializa el router

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

const page = ref({ title: 'Detalle de la Rendición' });
const breadcrumbs = ref([
  { title: 'Rendiciones', disabled: false, href: '#' },
  { title: 'Detalle de la Rendición', disabled: true, href: '#' }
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
  why_was_rejected: null
});

const branch_offices = ref([]);
const file_path = ref('');
const expense_types = ref([]);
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
      amount: message.capitulation_data.amount
    });
  } catch (error) {
    console.error('Error al obtener las patentes:', error);
  }
};

const formatNumber = (value: number | string): string => {
  if (!value || value === 0 || value === '0') return '0';
  // Convertir a número si es string
  const num = typeof value === 'string' ? parseFloat(value) : value;
  if (isNaN(num)) return '0';
  // Usar toLocaleString con configuración alemana que usa puntos como separadores de miles
  return num.toLocaleString('de-DE');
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
    const response = await axios.get(
      'http://127.0.0.1:8000/api/capitulations/support/' + router.currentRoute.value.params.id,
      {
        headers: {
          accept: 'application/json',
        },
      }
    );

    file_path.value = response.data.message;

  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la lista de regiones:', error);
    }
  }
};

const submitForm = async () => {
  const accessToken = localStorage.getItem('accessToken');
  alertMessage.value = '';

  if (!formData.value.question || (formData.value.question === '2' && !formData.value.why_was_rejected)) {
    alertMessage.value = 'Todos los campos son obligatorios.';
    return;
  }

  const fd = new FormData();

  fd.append('id', capitulationId);
  fd.append('question', formData.value.question);
  fd.append('why_was_rejected', formData.value.why_was_rejected || null);

  try {
    const response = await axios.post('http://127.0.0.1:8000/api/capitulations/update', fd, {
      headers: { accept: 'application/json', Authorization: `Bearer ${accessToken}` }
    });

    localStorage.setItem('accept_reject_capitulation_status', '1');

    router.push('/capitulations');
  } catch (error) {
    console.error('Error al actualizar la rendición:', error);
    alert('Error al actualizar la rendición.');
  }
};

const getBack = () => {
    router.back();
};

const route = useRoute();
const capitulationId = route.params.id as string;

onMounted(() => {
  getBranchOffices();
  getExpenseTypes();
  getCapitulation(Number(capitulationId));
  getCapitulationSupport();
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
            <br>
            <v-divider></v-divider>
            <br>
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
              <v-col cols="12" lg="6">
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
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Monto (CLP)</v-label>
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
            </v-row>
          </v-card-text>
          <v-col cols="12" class="text-end">
            <v-btn color="primary" rounded="md" variant="flat" class="me-4" @click="getBack"> Regresar </v-btn>
          </v-col>
        </v-card>
      </v-card>
    </v-col>
  </v-row>
</template>
