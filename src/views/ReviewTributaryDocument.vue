<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';
import { useRouter, useRoute } from 'vue-router';

const router = useRouter(); // Inicializa el router

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

const page = ref({ title: 'Revisar Factura' });
const breadcrumbs = ref([
    { title: 'Track', disabled: false, href: '#' },
    { title: 'Emitidas', disabled: false, href: '#' },
    {  title: 'Abonados', disabled: false, href: '#' },
    { title: 'Facturas', disabled: false, href: '#' },
    { title: 'Revisar Factura', disabled: true, href: '#' }
]);

const statuses = ref([
  { id: 4, status: 'Imputada Por Pagar' },
  { id: 5, status: 'Imputada Pagada' }
]);

const formData = ref({
  branch_office_id: null as number | null,
  expense_type_id: null as number | null,
  period: '' as string | null,
  status_id: null as number | null,
  comment: '' as string | null,
});

const branch_offices = ref([]);
const expense_types = ref([]);
const alertMessage = ref('');
const alertWarningMessage = ref('');

const scrollToTop = () => {
  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  });
};

const fetchTributaryDocument = async (id: number) => {
  try {
    const response = await axios.get(`http://127.0.0.1:8000/api/received_tributary_documents/edit/${id}`);

    const message = typeof response.data.message === 'string'
      ? JSON.parse(response.data.message)
      : response.data.message;

    if (message && message.received_tributary_document_data) {
      const { received_tributary_document_data } = message;

      const total = received_tributary_document_data.total

      formData.value = {
        ...formData.value,
        amount: total
      };
    } else {
      console.warn('El mensaje no contiene los datos esperados.');
    }
  } catch (error) {
    console.error('Error al obtener los datos de la factura:', error);
  }
};

const getExpenseTypes = async () => {
  const accessToken = localStorage.getItem('accessToken');
  try {
    const response = await axios.get('http://127.0.0.1:8000/api/expense_types/track_visibles', {
      headers: { accept: 'application/json', Authorization: `Bearer ${accessToken}` }
    });
    expense_types.value = response.data.message;
  } catch (error: any) {
    console.error('Error al obtener los tipos de gastos:', error);

    // Verificar si el error es un 401
    if (error.response?.status === 401) {
      // Eliminar el token almacenado y redirigir a inicio de sesión
      localStorage.removeItem('accessToken');
      window.location.reload();
    }
  }
};

const submitForm = async () => {
  alertMessage.value = '';
  alertWarningMessage.value = ''; 

  if (
    formData.value.branch_office_id === null ||
    formData.value.expense_type_id === null ||
    !formData.value.period ||
    formData.value.status_id === null ||
    !formData.value.comment
  ) {
    alertMessage.value = 'Todos los campos son obligatorios.';
    scrollToTop();
    return;
  }

  const data = {
    id: tributaryDocumentId,
    branch_office_id: formData.value.branch_office_id,
    expense_type_id: formData.value.expense_type_id,
    period: formData.value.period,
    status_id: formData.value.status_id,
    comment: formData.value.comment
  };

  try {
    const response = await axios.post(
      'http://127.0.0.1:8000/api/received_tributary_documents/change_status',
      data,
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );

    localStorage.setItem('change_tributary_document_status', '1');

    router.push('/received_tributary_documents');
  } catch (error) {
    console.error('Error al actualizar la factura:', error);
    alert('Error al actualizar la factura.');
  }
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

    // Verificar si el error es un 401
    if (error.response?.status === 401) {
      // Eliminar el token almacenado y redirigir a inicio de sesión
      localStorage.removeItem('accessToken');
      window.location.reload();
    }
  }
};

const getBack = () => {
  router.push('/received_tributary_documents');
};

const route = useRoute();
const tributaryDocumentId = route.params.id as string;

onMounted(() => {
  getBranchOffices();
  getExpenseTypes();
  fetchTributaryDocument(Number(tributaryDocumentId));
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
                <v-label class="mb-2">Monto Bruto</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Monto Bruto"
                  variant="outlined"
                  density="comfortable"
                  aria-label="amount"
                  type="text"
                  hide-details
                  v-model="formData.amount"
                  disabled
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Tipo de Cuenta</v-label>
                <v-select
                  color="primary"
                  label="Selecciona un Tipo de Cuenta"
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
                <v-label class="mb-2">Periodo</v-label>
                <v-text-field
                    color="primary"
                    single-line
                    label="Periodo"
                    variant="outlined"
                    density="comfortable"
                    aria-label="period"
                    type="month"
                    hide-details
                    v-model="formData.period"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Estatus</v-label>
                <v-select
                  color="primary"
                  label="Selecciona un Estatus"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.status_id"
                  :items="statuses"
                  item-title="status"
                  item-value="id"
                  >
                </v-select>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Detalle</v-label>
                <v-text-field
                    color="primary"
                    single-line
                    label="Detalle"
                    variant="outlined"
                    density="comfortable"
                    aria-label="comment"
                    type="text"
                    hide-details
                    v-model="formData.comment"
                >
                </v-text-field>
              </v-col>
            </v-row> 
          </v-card-text>
          <v-col cols="12" class="text-end">
            <v-btn color="primary" rounded="md" variant="flat" class="me-4" @click="submitForm">
              <SvgSprite name="custom-square-check-outline" style="width: 16px; height: 16px; margin-right: 8px;" />
              Actualizar
            </v-btn>
            
            <v-btn color="error" rounded="md" variant="outlined" @click="getBack" ><SvgSprite name="custom-close-circle-outline" style="width: 16px; height: 16px; margin-right: 8px;" />Cancelar </v-btn>
          </v-col>
        </v-card>
      </v-card>
    </v-col>
  </v-row>
</template>


