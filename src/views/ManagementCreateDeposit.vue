<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

const router = useRouter(); // Inicializa el router

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

const page = ref({ title: 'Crear Depósito' });
const breadcrumbs = ref([
    { title: 'Gestión', disabled: false, href: '#' },
    { title: 'Depósitos', disabled: false, href: '#' },
    { title: 'Crear Depósito', disabled: true, href: '#' }
]);

const payment_types = ref([
  { value: 1, payment_type: 'Depósito' },
  { value: 2, payment_type: 'Transferencia' }
]); 

const formData = ref({
    rut: null as string | null,
    branch_office_id: null as number | null,
    total: 0 as number | null,
    collection_date: null as string | null,
    payment_type_id: null as number | null,
    deposited_amount: 0 as number | null,
    deposit_date: null as string | null,
    file: null as File | null,
    payment_number: null as string | null,
    collection_id: null as number | null,
    collection_amount: 0 as number | null,
});

const branch_offices = ref([]);
const alertMessage = ref('');
let show_deposit = ref(false);
let show_electronic_transfer = ref(false);
const isLoading = ref(false);

const scrollToTop = () => {
  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  });
};

const submitForm = async () => {
  isLoading.value = true; // Activamos el estado de carga
  alertMessage.value = ''; // Reseteamos el mensaje de alerta

  if (
    formData.value.branch_office_id === null ||
    !formData.value.collection_date ||
    formData.value.payment_type_id  === null ||
    !formData.value.deposited_amount ||
    !formData.value.file ||
    !formData.value.payment_number
  ) {
    alertMessage.value = 'Todos los campos son obligatorios.';
    scrollToTop();
    return;
  }

  const fd = new FormData();

  fd.append('branch_office_id', formData.value.branch_office_id.toString());
  fd.append('total', formData.value.total.toString());
  fd.append('collection_id', formData.value.collection_id);
  fd.append('collection_amount', formData.value.collection_amount);
  fd.append('collection_date', formData.value.collection_date);
  fd.append('payment_type_id', formData.value.payment_type_id.toString());
  fd.append('deposited_amount', formData.value.deposited_amount.toString());
  fd.append('deposit_date', formData.value.deposit_date);
  fd.append('support', formData.value.file);
  fd.append('payment_number', formData.value.payment_number);

  try {
    const response = await axios.post('http://127.0.0.1:8000/api/deposits/store', fd, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });

    // Verificar si la respuesta contiene un error específico
    if (response.data && response.data.status === 'error') {
      alertMessage.value = response.data.message;
      scrollToTop();
      return;
    }

    localStorage.setItem('create_deposit_status', '1');

    router.push('/deposits');
  } catch (error) {
    console.error('Error al guardar el depósito:', error);
    alertMessage.value = 'Error al guardar el depósito.';
    scrollToTop();
  } finally {
    isLoading.value = false; // Desactivamos el estado de carga
  }
};

const getBranchOffices = async () => {
  const accessToken = localStorage.getItem('accessToken');
  try {
    const response = await axios.get('http://127.0.0.1:8000/api/branch_offices/', {
      headers: { accept: 'application/json', Authorization: `Bearer ${accessToken}` }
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

const getCollections = async () => {
  try {
    isLoading.value = true; // Activamos el estado de carga
    const response = await axios.get(
      'http://127.0.0.1:8000/api/collections/total_collection/' + formData.value.branch_office_id + '/' + formData.value.collection_date,
      {
        headers: {
          accept: 'application/json',
        },
      }
    );
      console.log(response.data.message);
    formData.value.total = response.data.message.total;
    formData.value.collection_id = response.data.message.collection_id;
    formData.value.collection_amount = response.data.message.total;
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la lista de regiones:', error);
    }
  } finally {
    isLoading.value = false; // Desactivamos el estado de carga
  }
};

const getBack = () => {
  router.push('/deposits');
};

onMounted(() => {
  getBranchOffices();
});

watch(
  () => formData.value.branch_office_id,  // Watch for changes to branch_office_id
  (newValue, oldValue) => {
    if (newValue !== oldValue) {
      getCollections();  // Trigger getCollections when branch_office_id changes
    }
  }
);

watch(
  () => formData.value.payment_type_id,  // Watch for changes to payment_type_id
  (newValue, oldValue) => {
    if (newValue !== oldValue) {
      if (newValue === 1) { // 1 = Depósito
        show_deposit.value = true;
        show_electronic_transfer.value = false;
      }

      if (newValue === 2) { // 2 = Transferencia
        show_electronic_transfer.value = true;
        show_deposit.value = false;
      }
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
                <v-label class="mb-2">Fecha de Recaudación</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Fecha de Recaudación"
                  variant="outlined"
                  density="comfortable"
                  aria-label="collection_date"
                  type="date"
                  hide-details
                  v-model="formData.collection_date"
                >
                </v-text-field>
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
                    @change="getCollections"
                    >
                    </v-select>
                </v-col>
                <v-col cols="12" lg="6">
                <v-label class="mb-2">Tipo de Pago</v-label>
                <v-select
                  color="primary"
                  label="Selecciona Tipo de Pago"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.payment_type_id"
                  :items="payment_types"
                  item-title="payment_type"
                  item-value="value"
                  @change="shouldShowDepositNumber"
                >
                </v-select>
              </v-col>
              <v-col cols="12" lg="6" v-if="show_deposit">
                <v-label class="mb-2">N° de Depósito</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Ingresa Número de Depósito"
                  variant="outlined"
                  density="comfortable"
                  aria-label="payment_number"
                  type="text"
                  hide-details
                  v-mask="['AA-##########']"
                  v-model="formData.payment_number"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="6" v-if="show_electronic_transfer">
                <v-label class="mb-2">N° de Transferencia</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Ingresa Número de Transferencia"
                  variant="outlined"
                  density="comfortable"
                  aria-label="payment_number"
                  type="number"
                  hide-details
                  v-model="formData.payment_number"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Monto</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Monto"
                  variant="outlined"
                  density="comfortable"
                  aria-label="total"
                  type="number"
                  hide-details
                  v-model="formData.total"
                  disabled
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Monto Depositado</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Monto Depositado"
                  variant="outlined"
                  density="comfortable"
                  aria-label="deposited_amount"
                  type="number"
                  hide-details
                  v-model="formData.deposited_amount"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Fecha del Depósito</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Fecha del Depósito"
                  variant="outlined"
                  density="comfortable"
                  aria-label="deposit_date"
                  type="date"
                  hide-details
                  v-model="formData.deposit_date"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Fotografía del Depósito</v-label>
                <v-file-input
                  v-model="formData.file"
                  label="Selecciona un archivo"
                  accept=".jpg,.png,.pdf"
                  outlined
                  dense
                ></v-file-input>
              </v-col>
            </v-row>
          </v-card-text>
          <v-col cols="12" class="text-end">
            <v-btn color="primary" rounded="md" variant="flat" class="me-4" @click="submitForm">
              <SvgSprite name="custom-square-check-outline" style="width: 16px; height: 16px; margin-right: 8px;" />
              Guardar
            </v-btn>
            
            <v-btn color="error" rounded="md" variant="outlined" @click="getBack" ><SvgSprite name="custom-close-circle-outline" style="width: 16px; height: 16px; margin-right: 8px;" />Cancelar </v-btn>
          </v-col>
        </v-card>
      </v-card>
    </v-col>
  </v-row>
</template>


