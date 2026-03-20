<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';
import { useResponsivePagination } from '@/utils/responsivePagination';

const router = useRouter(); // Inicializa el router
const isLoading = ref(false);

// Configuración de paginación responsive
const { totalVisible, density } = useResponsivePagination();

// Definir la interfaz Contract
interface Folio {
    folio: number;
    branch_office_id: number;
    cashier_id: number;
    requested_status_id: number;
    used_status_id: number;
    billed_status_id: number;
}

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

// theme breadcrumb
const page = ref({ title: 'CAF de Boletas' });
const breadcrumbs = ref([
  {
    title: 'Facturación',
    disabled: false,
    href: '#'
  },
  {
    title: 'CAF',
    disabled: false,
    href: '#'
  },
  {
    title: 'Boletas',
    disabled: true,
    href: '#'
  }
]);

// table data
const folios = ref<Folio[]>([]); // Aplicar la interfaz Contract a contracts
const currentPage = ref(1);
const totalItems = ref(0);
const totalAvailableReceipts = ref(0);
const itemsPerPage = ref(10);
const alertMessage = ref<string>(''); // Variable para mostrar el mensaje de alerta
const alertType = ref<'success' | 'error'>('success'); // Tipo de alerta

const requestFolios = () => {
  router.push('/caf_machine_ticket/request'); // Redirigir a la página de solicitud de folios
};

// Función para formatear números
const formatNumber = (number: number): string =>
  new Intl.NumberFormat('es-ES').format(number);

// Función para formatear estado (0 = No, 1 = Sí)
const formatStatus = (status: number | null): string => {
  if (status === null || status === undefined) return 'N/A';
  return status === 1 ? 'Sí' : 'No';
};

const getFolios = async () => {
  isLoading.value = true; // Iniciar el estado de carga
  try {
    const dataToSend = { page: currentPage.value };

    const response = await axios.post(
      'http://127.0.0.1:8000/api/cafs/',
      dataToSend,
      {
        headers: {
          accept: 'application/json',
        },
      }
    );
    console.log(response)
    const data = response.data.message;
    console.log(data);
    folios.value = data.data;
    totalItems.value = data.total_items;
    totalAvailableReceipts.value = data.total_available_receipts;
    itemsPerPage.value = data.items_per_page;
    currentPage.value = data.current_page;
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la lista de folios:', error);
    }
  } finally {
    isLoading.value = false; // Finalizar el estado de carga
  }
};

// Verificar el estado al montar el componente
onMounted(() => {
    const requestFolioStatus = localStorage.getItem('request_folio_status');
    if (requestFolioStatus === '1') {
      alertMessage.value = 'Solicitud de folios realizada con éxito';
      alertType.value = 'success';
      localStorage.removeItem('request_folio_status');
    } else if (requestFolioStatus === '0') {
      const errorMsg = localStorage.getItem('request_folio_error');
      alertMessage.value = errorMsg || 'El honorario no ha podido ser creado.';
      alertType.value = 'error';
      localStorage.removeItem('request_folio_status');
      localStorage.removeItem('request_folio_error');
    }
    getFolios();
});

watch(currentPage, () => {
    getFolios();
});
</script>

<template>
  <!-- ---------------------------------------------------- -->
  <!-- Table Taxes -->
  <!-- ---------------------------------------------------- -->
  <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs"></BaseBreadcrumb>

  <v-row>
    <v-alert v-if="alertMessage" :type="alertType">
      {{ alertMessage }}
    </v-alert>
    <v-col cols="12">
      <div v-if="isLoading" class="loader-overlay text-center">
        <img src="/assets/loader/loader.gif" alt="Cargando..." />
      </div>
      <v-card v-if="isLoading == false" variant="outlined" elevation="1" class="bg-surface mt-8">
        <v-toolbar
          flat
          class="px-2 position-sticky stickyHeader bg-containerBg"
          rounded="md"
          color="inherit"
          density="comfortable"
          style="border-bottom-left-radius: 0 !important; border-bottom-right-radius: 0 !important"
        >
          <template v-slot:append>
            <v-btn 
              variant="flat" 
              color="primary" 
              size="small" 
              rounded="md"
              @click="requestFolios"
            >
              <SvgSprite name="custom-plus" style="width: 16px; height: 16px; margin-right: 8px;" />
              Solicitar Folios
            </v-btn>
          </template>
        </v-toolbar>
        <v-divider></v-divider>
        <v-table class="bordered-table rounded-0" hover>
          <thead class="bg-containerBg">
            <tr>
              <th class="text-start text-uppercase text-caption font-weight-bold">Folio</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Solicitado</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Utilizado</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Facturado</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="folio in folios" :key="folio.folio">
              <td class="text-start">{{ folio.folio || 'N/A' }}</td>
              <td class="text-start">{{ formatStatus(folio.requested_status_id) }}</td>
              <td class="text-start">{{ formatStatus(folio.used_status_id) }}</td>
              <td class="text-start">{{ formatStatus(folio.billed_status_id) }}</td>
            </tr>
          </tbody>
        </v-table>

        <!-- Paginación -->
        <v-pagination
          v-if="totalItems > 0"
          v-model="currentPage"
          :length="Math.ceil(totalItems / itemsPerPage)"
          :total-visible="totalVisible"
          :density="density"
          @input="getFolios"
        />
      </v-card>
    </v-col>
  </v-row>
</template>

<style scoped>
/* Custom styles for the table or components if needed */
</style>
