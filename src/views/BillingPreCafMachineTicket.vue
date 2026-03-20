<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

const router = useRouter(); // Inicializa el router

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
const page = ref({ title: 'Seleccionar CAF de Boletas' });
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
    title: 'Seleccionar CAF de Boletas',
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

const createCafMachineTicket = () => {
  router.push('/caf_machine_ticket/create'); // Redirigir a la página de creación de ivas
};

// Función para formatear números
const formatNumber = (number: number): string =>
  new Intl.NumberFormat('es-ES').format(number);

const getFolios = async () => {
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
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la lista de folios:', error);
    }
  }
};

// Verificar el estado al montar el componente
onMounted(() => {
    getFolios();
});

watch(currentPage, () => {
    getFolios();
});
</script>

<template>
    <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs" />
    <v-row>
      <v-col cols="12" md="12">
        <v-card variant="flat" rounded="lg">
          <v-card variant="outlined" rounded="lg">
            <div class="pa-5">
              <h5 class="text-subtitle-1 mb-0">Datos</h5>
            </div>
  
            <v-divider></v-divider>
            <v-card-text>
              <v-row>
                2323
              </v-row>
            </v-card-text>
            <v-col cols="12" class="text-end">
              <v-btn color="primary" rounded="md" variant="flat" class="me-4" @click="goToCafMachine()"> Continuar </v-btn>
            </v-col>
          </v-card>
        </v-card>
      </v-col>
    </v-row>
  </template>
