<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';
import { useRouter, useRoute } from 'vue-router';

const router = useRouter(); // Inicializa el router

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

const page = ref({ title: 'Editar Recaudación' });
const breadcrumbs = ref([
  { title: 'Recaudaciones', disabled: false, href: '#' },
  { title: 'Editar Recaudación', disabled: true, href: '#' }
]);

const formData = ref({
  branch_office_id: null as number | null,
  cashier_id: null as number | null,
  cash_gross_amount: null as number | null,
  cash_net_amount: null as number | null,
  card_gross_amount: null as number | null,
  card_net_amount: null as number | null,
  total_tickets: null as number | null,
  added_date: '' as string,
  cashier: '' as string
});

const isLoading = ref(false);
const branch_offices = ref([]);
const cashiers = ref([]);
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

  if (!formData.value.cash_gross_amount && formData.value.cash_gross_amount != 0) {
    alertMessage.value = 'Por favor, ingresa un monto bruto efectivo válido.';
    isLoading.value = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  if (!formData.value.cash_net_amount && formData.value.cash_net_amount != 0) {
    alertMessage.value = 'Por favor, ingresa un monto neto efectivo válido.';
    isLoading.value = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  if (!formData.value.card_gross_amount && formData.value.card_gross_amount != 0) {
    alertMessage.value = 'Por favor, ingresa un monto bruto tarjeta válido.';
    isLoading.value = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  if (!formData.value.card_net_amount && formData.value.card_net_amount != 0) {
    alertMessage.value = 'Por favor, ingresa un monto neto tarjeta válido.';
    isLoading.value = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  if (!formData.value.total_tickets || formData.value.total_tickets <= 0) {
    alertMessage.value = 'Por favor, ingresa un número total de tickets válido.';
    isLoading.value = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  if (!formData.value.added_date) {
    alertMessage.value = 'Por favor, ingresa una fecha de recaudación válida.';
    isLoading.value = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  const fd = new FormData();

  fd.append('cash_gross_amount', formData.value.cash_gross_amount?.toString() || '0');
  fd.append('cash_net_amount', formData.value.cash_net_amount?.toString() || '0');
  fd.append('card_gross_amount', formData.value.card_gross_amount?.toString() || '0');
  fd.append('card_net_amount', formData.value.card_net_amount?.toString() || '0');
  fd.append('total_tickets', formData.value.total_tickets?.toString() || '0');
  fd.append('added_date', formData.value.added_date || '');

  try {
    const response = await axios.post(
      'http://127.0.0.1:8000/api/collections/update',
      {
        id: collectionId,
        cash_gross_amount: formData.value.cash_gross_amount ?? 0,
        cash_net_amount: formData.value.cash_net_amount ?? 0,
        card_gross_amount: formData.value.card_gross_amount ?? 0,
        card_net_amount: formData.value.card_net_amount ?? 0,
        total_tickets: formData.value.total_tickets ?? 0,
        added_date: formData.value.added_date || ''
      },
      {
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${accessToken}`
        }
      }
    );

    localStorage.setItem('update_collection_status', '1');
    router.push('/collections');
  } catch (error) {
    console.error('Error al actualizar la recaudación:', error);
    alert('Error al guardar la recaudación.');
  } finally {
    isLoading.value = false;
  }
};

const fetchCollectionData = async (id: number) => {
  isLoading.value = true;
  try {
    const response = await axios.get(`http://127.0.0.1:8000/api/collections/edit/${id}`);

    const message = typeof response.data.message === 'string' ? JSON.parse(response.data.message) : response.data.message;

    console.log(message);

    // Si se requieren los datos en el formulario, asignarlos
    formData.value = Object.assign({}, formData.value, {
      branch_office_id: message.collection_data.branch_office_id,
      cashier: message.collection_data.cashier,
      cash_gross_amount: message.collection_data.cash_gross_amount,
      cash_net_amount: message.collection_data.cash_net_amount,
      card_gross_amount: message.collection_data.card_gross_amount,
      card_net_amount: message.collection_data.card_net_amount,
      total_tickets: message.collection_data.total_tickets,
      added_date: message.collection_data.added_date
    });
  } catch (error) {
    console.error('Error al obtener las patentes:', error);
  } finally {
    isLoading.value = false;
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
  router.push('/collections');
};

const route = useRoute();
const collectionId = route.params.id as string;

onMounted(() => {
  getBranchOffices();
  fetchCollectionData(Number(collectionId));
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

watch(
  () => formData.value.cash_gross_amount,
  (newVal) => {
    if (newVal !== null && !isNaN(newVal)) {
      formData.value.cash_net_amount = parseFloat((newVal / 1.19).toFixed(0));
    } else {
      formData.value.cash_net_amount = null;
    }
  }
);

watch(
  () => formData.value.card_gross_amount,
  (newVal) => {
    if (newVal !== null && !isNaN(newVal)) {
      formData.value.card_net_amount = parseFloat((newVal / 1.19).toFixed(0));
    } else {
      formData.value.card_net_amount = null;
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
        <img src="/assets/loader/loader.gif" alt="Cargando..." />
      </div>
      <v-card v-if="isLoading == false" variant="flat" rounded="lg">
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
                  disabled="true"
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
                  v-model="formData.cashier"
                  :items="cashiers"
                  disabled="true"
                >
                </v-select>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Monto Bruto Efectivo</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Monto Bruto Efectivo"
                  density="comfortable"
                  aria-label="client"
                  variant="outlined"
                  type="number"
                  hide-details
                  v-model="formData.cash_gross_amount"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Monto Neto Efectivo</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Monto Neto Efectivo"
                  density="comfortable"
                  aria-label="client"
                  variant="outlined"
                  type="number"
                  hide-details
                  v-model="formData.cash_net_amount"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Monto Bruto Tarjeta</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Monto Bruto Tarjeta"
                  density="comfortable"
                  aria-label="client"
                  variant="outlined"
                  type="number"
                  hide-details
                  v-model="formData.card_gross_amount"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Monto Neto Tarjeta</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Monto Neto Tarjeta"
                  density="comfortable"
                  aria-label="client"
                  variant="outlined"
                  type="number"
                  hide-details
                  v-model="formData.card_net_amount"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Tickets Totales</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Tickets Totales"
                  density="comfortable"
                  aria-label="client"
                  variant="outlined"
                  type="number"
                  hide-details
                  v-model="formData.total_tickets"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Fecha de Recaudación</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Fecha de Recaudación"
                  density="comfortable"
                  aria-label="client"
                  variant="outlined"
                  type="date"
                  hide-details
                  v-model="formData.added_date"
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

            <v-btn color="error" rounded="md" variant="outlined" @click="getBack"><SvgSprite name="custom-close-circle-outline" style="width: 16px; height: 16px; margin-right: 8px;" />Cancelar </v-btn>
          </v-col>
        </v-card>
      </v-card>
    </v-col>
  </v-row>
</template>


