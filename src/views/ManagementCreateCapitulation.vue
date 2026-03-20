<script setup lang="ts"> 
import { ref, onMounted, computed, watch } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

const router = useRouter();

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';
import UiParentCard from '@/components/shared/UiParentCard.vue';

const page = ref({ title: 'Crear Rendición' });

// Calcular el primer día del mes actual como mínimo permitido y la fecha actual como máximo
const now = new Date();
const minDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
const maxDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

const breadcrumbs = ref([
  { title: 'Rendiciones', disabled: false, href: '#' },
  { title: 'Crear Rendición', disabled: true, href: '#' }
]);

const formData = ref({
  capitulation_open_period: null as string | null,
  capitulation_close_period: null as string | null,
  document_date: null as string | null,
  supplier_rut: null as string | null,
  document_number: null as number | null,
  document_type_id: null as number | null,
  capitulation_type_id: 1,
  branch_office_id: null as number | null,
  expense_type_id: null as number | null,
  description: null as string | null,
  amount: null as number | null,
  file: null as File | null
});

const isLoading = ref(false);
const branch_offices = ref([]);

// ⚡ Unificamos: usar siempre rolId
const userRoleId = Number(localStorage.getItem('rolId'));

const filteredBranchOffices = computed(() => {
  if (userRoleId === 5) {
    return branch_offices.value.filter((b: any) => Number(b.id) === 80);
  }
  return branch_offices.value;
});

// Si el rol es 5, forzar branch_office_id a 80 automáticamente
watch(
  () => branch_offices.value,
  (newVal) => {
    if (userRoleId === 5 && Array.isArray(newVal) && newVal.some((b: any) => Number(b.id) === 80)) {
      formData.value.branch_office_id = 80;
    }
  },
  { immediate: true }
);

const expense_types = ref([]);
const document_types = ref([
  { id: 33, document_type: 'Factura' },
  { id: 39, document_type: 'Boleta' }
]);
const capitulation_types = ref([
  { id: 1, capitulation_type: 'Fondo por Rendir' }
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
    if (error.response?.status === 401) {
      localStorage.removeItem('accessToken');
      window.location.reload();
    }
  }
};

const getExpenseTypes = async () => {
  const accessToken = localStorage.getItem('accessToken');
  try {
    const response = await axios.get('http://127.0.0.1:8000/api/expense_types/capitulation_visibles', {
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

const getSettings = async () => {
  isLoading.value = true;
  try {
    const token = localStorage.getItem('accessToken');
    const response = await axios.get(
      `http://127.0.0.1:8000/api/settings/edit/1`,
      { headers: { accept: 'application/json', Authorization: `Bearer ${token}` } }
    );

    const message = typeof response.data.message === 'string'
      ? JSON.parse(response.data.message)
      : response.data.message;

    formData.value = Object.assign({}, formData.value, {
      capitulation_open_period: message.setting_data.capitulation_open_period,
      capitulation_close_period: message.setting_data.capitulation_close_period
    });
  } catch (error) {
    console.error('Error al obtener settings:', error);
  } finally {
    isLoading.value = false;
  }
};

const onFileChange = (event: Event) => {
  const input = event.target as HTMLInputElement;
  formData.value.file = input?.files ? input.files[0] : null;
};

const submitForm = async () => {
  isLoading.value = true;
  const accessToken = localStorage.getItem('accessToken');
  alertMessage.value = '';

  // Validaciones
  const requiredFields = [
    { key: 'document_date', label: 'La fecha del documento' },
    { key: 'supplier_rut', label: 'El RUT del proveedor' },
    { key: 'document_number', label: 'El número de documento' },
    { key: 'document_type_id', label: 'El tipo de documento' },
    { key: 'branch_office_id', label: 'La sucursal' },
    { key: 'expense_type_id', label: 'El tipo de gasto' },
    { key: 'description', label: 'La descripción' },
    { key: 'amount', label: 'El monto' },
    { key: 'file', label: 'La foto' }
  ];

  const missingFields = requiredFields.filter(f => !formData.value[f.key]);
  if (missingFields.length > 0) {
    alertMessage.value = 'Falta completar: ' + missingFields.map(f => f.label).join(', ') + '.';
    isLoading.value = false;
    return;
  }

  // Validación fecha: no menor al mes actual
  if (formData.value.document_date) {
    const [inputYear, inputMonth] = formData.value.document_date.split('-').map(Number);
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth() + 1;
    if (inputYear < currentYear || (inputYear === currentYear && inputMonth < currentMonth)) {
      alertMessage.value = 'La fecha del documento debe ser igual o posterior al mes y año actual.';
      isLoading.value = false;
      return;
    }
  }

  const fd = new FormData();
  fd.append('document_date', formData.value.document_date as string);
  fd.append('supplier_rut', formData.value.supplier_rut as string);
  fd.append('document_number', formData.value.document_number?.toString() as string);
  fd.append('document_type_id', formData.value.document_type_id?.toString() as string);
  fd.append('capitulation_type_id', '1');
  fd.append('branch_office_id', formData.value.branch_office_id?.toString() as string);
  fd.append('expense_type_id', formData.value.expense_type_id?.toString() as string);
  fd.append('description', formData.value.description as string);
  fd.append('amount', formData.value.amount?.toString() as string);
  if (formData.value.file) {
    fd.append('support', formData.value.file);
  }

  try {
    await axios.post('http://127.0.0.1:8000/api/capitulations/store', fd, {
      headers: { accept: 'application/json', Authorization: `Bearer ${accessToken}` }
    });
    localStorage.setItem('create_capitulation_status', '1');
    router.push('/capitulations');
  } catch (error) {
    console.error('Error al guardar la rendición:', error);
    alert('Error al subir el archivo o guardar la rendición.');
  } finally {
    isLoading.value = false;
  }
};

const getBack = () => {
  router.push('/capitulations');
};

onMounted(() => {
  getBranchOffices();
  getExpenseTypes();
  getSettings();
});
</script>

<template>
  <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs" />
  <v-row>
    <v-alert v-if="alertMessage" type="error">
      {{ alertMessage }}
    </v-alert>
    <v-col cols="12" md="12">
      <div v-if="isLoading" class="loader-overlay text-center">
        <img src="/assets/loader/loader.gif" alt="Cargando..." />
      </div>
      <v-card v-if="!isLoading" variant="flat" rounded="lg">
        <v-card variant="outlined" rounded="lg">
          <div class="pa-5">
            <h5 class="text-subtitle-1 mb-0">Datos</h5>
          </div>
          <v-divider></v-divider>
          <v-card-text>
            <v-row>
              <!-- Fecha -->
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Fecha del Documento</v-label>
                <v-text-field
                  v-model="formData.document_date"
                  type="date"
                  label="Fecha y Hora"
                  color="primary"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  :min="minDate"
                  :max="maxDate"
                />
              </v-col>

              <!-- RUT -->
              <v-col cols="12" lg="4">
                <v-label class="mb-2">RUT del Proveedor</v-label>
                <v-text-field
                  v-model="formData.supplier_rut"
                  label="RUT del Proveedor"
                  type="text"
                  color="primary"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-mask="['########-X']"
                />
              </v-col>

              <!-- N° Documento -->
              <v-col cols="12" lg="4">
                <v-label class="mb-2">N° de Documento</v-label>
                <v-text-field
                  v-model="formData.document_number"
                  label="N° de Documento"
                  type="number"
                  color="primary"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                />
              </v-col>

              <!-- Tipo DTE -->
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Tipo de DTE</v-label>
                <v-select
                  v-model="formData.document_type_id"
                  :items="document_types"
                  item-title="document_type"
                  item-value="id"
                  label="Selecciona Tipo de DTE"
                  color="primary"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                />
              </v-col>

              <!-- Sucursal -->
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Sucursal</v-label>
                <v-select
                  v-model="formData.branch_office_id"
                  :items="filteredBranchOffices"
                  item-title="branch_office"
                  item-value="id"
                  label="Selecciona una Sucursal"
                  color="primary"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  :disabled="userRoleId === 5"
                />
              </v-col>

              <!-- Tipo de gasto -->
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Tipo de Gastos</v-label>
                <v-select
                  v-model="formData.expense_type_id"
                  :items="expense_types"
                  item-title="expense_type"
                  item-value="id"
                  label="Selecciona una Cuenta"
                  color="primary"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                />
              </v-col>

              <!-- Descripción -->
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Descripción</v-label>
                <v-text-field
                  v-model="formData.description"
                  label="Descripción"
                  type="text"
                  color="primary"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                />
              </v-col>

              <!-- Monto -->
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Monto</v-label>
                <v-text-field
                  v-model="formData.amount"
                  label="Monto"
                  type="text"
                  color="primary"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  maxlength="7"
                  :rules="[
                    v => !!v || 'El monto es obligatorio.',
                    v => /^\d{1,7}$/.test(v) || 'Máximo 7 dígitos numéricos'
                  ]"
                  @input="e => {
                    let val = e.target.value.replace(/\D/g, '').slice(0, 7);
                    formData.amount = val;
                  }"
                />
              </v-col>

              <!-- Archivo -->
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Subir Foto</v-label>
                <v-file-input
                  v-model="formData.file"
                  label="Selecciona una foto"
                  accept=".jpg,.png,.pdf"
                  outlined
                  dense
                />
              </v-col>
            </v-row>
          </v-card-text>

          <v-col cols="12" class="text-end">
            <v-btn color="primary" rounded="md" variant="flat" class="me-4" @click="submitForm">
              <SvgSprite name="custom-square-check-outline" style="width: 16px; height: 16px; margin-right: 8px;" />
              Guardar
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
