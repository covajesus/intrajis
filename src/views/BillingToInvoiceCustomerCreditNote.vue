<script setup lang="ts">
import { ref, onMounted, watch, computed  } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';
import { useResponsivePagination } from '@/utils/responsivePagination';

const router = useRouter(); // Inicializa el router
const rol_id = ref(parseInt(localStorage.getItem('rolId') || '0'));

// Configuración de paginación responsive
const { totalVisible, density } = useResponsivePagination();

// Definir la interfaz CreditNote
interface CustomerCreditNote {
    id: number;
    rut: string;
    customer: string;
    branch_office_id: number;
    branch_office: string;
    folio: number;
    total: number;
    added_date: string;
    status_id: number;
}

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

// theme breadcrumb
const page = ref({ title: 'Notas de Créditos' });
const breadcrumbs = ref([
  {
    title: 'Facturación',
    disabled: false,
    href: '#'
  },
  {
    title: 'Facturar',
    disabled: false,
    href: '#'
  },
  {
    title: 'Notas de Créditos',
    disabled: true,
    href: '#'
  }
]);

const statuses = [
  { id: 5, status: 'Imputada Pagada' },
  { id: 14, status: 'Solicitada' },
];

// table data
const customer_tickets = ref<CustomerCreditNote[]>([]); // Aplicar la interfaz CreditNote
const currentPage = ref(1);
const branch_offices = ref([]);
const totalItems = ref(0);
const itemsPerPage = ref(10);
const supervisors = ref([]);
const tickets = ref([]);
const alertMessage = ref<string>(''); // Variable para mostrar el mensaje de alerta
const isLoading = ref(false);
const formData = ref({
  rut: '',
  branch_office_id: null,
  status_id: null,
  supervisor_id: null,
});

const getSupervisors = async () => {
  try {
    const response = await axios.post('http://127.0.0.1:8000/api/users/supervisors');
    console.log(response)
    supervisors.value = response.data.message;
  } catch (error: any) {
    console.error('Error al obtener los supervisores:', error);
    if (error.response?.status === 401) {
      localStorage.removeItem('accessToken');
      window.location.reload();
    }
  }
};

const reviewCustomerTicket = (id: number) => {
  router.push('/customer_ticket_bill/credit_note/' + id); // Redirigir a la vista de detalle de nota de crédito
};

const getBranchOffices = async () => {
  const accessToken = localStorage.getItem('accessToken');
  try {
    const response = await axios.get('http://127.0.0.1:8000/api/branch_offices/', {
      headers: { accept: 'application/json', Authorization: `Bearer ${accessToken}` }
    });
    branch_offices.value = response.data.message || [];
  } catch (error: any) {
    console.error('Error al obtener las sucursales:', error);
    if (error.response?.status === 401) {
      localStorage.removeItem('accessToken');
      window.location.reload();
    }
  }
};

const supervisorsWithAll = computed(() => {
  if (supervisors.value) {
    return [
      { rut: null, nickname: 'Todos los Supervisores' },
      ...supervisors.value,
    ];
  } else {
    return [];
  }
});

const branchOfficesWithAll = computed(() => {
  if (branch_offices.value) {
    return [
      { id: null, branch_office: 'Todas las Sucursales' },
      ...branch_offices.value,
    ];
  } else {
    return [];
  }
});

const getCustomerTickets = async () => {
  isLoading.value = true;
  try {
    const dataToSend = { page: currentPage.value };
    const token = localStorage.getItem('accessToken');
    
    const response = await axios.post(
      'http://127.0.0.1:8000/api/customer_credit_notes/',
      dataToSend,
      {
        headers: {
          accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
      }
    );
    
    const data = response.data.message;
    customer_tickets.value = data.credit_notes;
    totalItems.value = data.total_count;
    itemsPerPage.value = data.items_per_page;
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la lista de clientes:', error);
    }
  } finally {
    isLoading.value = false;
  }
};

const searchForm = async () => {
  isLoading.value = true;
  try {
    // Crear el objeto de datos a enviar
    const token = localStorage.getItem('accessToken');
    const payload = {
      page: currentPage.value,
      ...formData.value,
    };
    console.log(payload);
    // Realizar la solicitud
    const response = await axios.post('http://127.0.0.1:8000/api/customer_credit_notes/', payload, {
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    // Asignar los datos de la respuesta a las variables correspondientes
    const data = response.data.message;
    customer_tickets.value = data.credit_notes;
    totalItems.value = data.total_count;
    itemsPerPage.value = data.items_per_page;
  } catch (error) {
    // Manejo de errores
    console.error('Error al buscar el contrato:', error);
  } finally {
    isLoading.value = false;
  }
};

// función para formatear números con puntos de miles
const formatNumber = (value: number): string => {
  if (!value) return '0';
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
};

// función para formatear fecha de yyyy-mm-ddThh:mm:ss a dd-mm-yyyy
const formatDate = (date: string): string => {
  if (!date) return ''; // Si no hay fecha, retorna vacío
  
  // Extraer solo la parte de la fecha (antes de la T si existe)
  const dateOnly = date.split('T')[0];
  const parts = dateOnly.split('-'); // Separa la fecha en partes
  
  if (parts.length !== 3) return date; // Si no tiene el formato esperado, devolver original
  
  return `${parts[2]}-${parts[1]}-${parts[0]}`; // Devuelve el formato DD-MM-YYYY
};

const hasActiveFilters = computed(() => {
  return (
    formData.value.rut ||
    formData.value.branch_office_id !== null ||
    formData.value.status_id !== null ||
    formData.value.supervisor_id !== null
  );
});

// Verificar el estado al montar el componente
onMounted(() => {
  const createCustomerTicketStatus = localStorage.getItem('create_customer_ticket_status');
  if (createCustomerTicketStatus === '1') {
    alertMessage.value = 'Boleta generada con éxito';
    localStorage.removeItem('create_customer_ticket_status'); // Limpiar el estado
  }

  getCustomerTickets();
  getBranchOffices();
  getSupervisors();
});

watch(currentPage, () => {
  if (hasActiveFilters.value) {
    searchForm();
  } else {
    getCustomerTickets();
  }
});
</script>

<template>
  <!-- ---------------------------------------------------- -->
  <!-- Table Taxes -->
  <!-- ---------------------------------------------------- -->
  <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs"></BaseBreadcrumb>

  <v-row>
    <v-alert v-if="alertMessage" type="success">
      {{ alertMessage }}
    </v-alert>
    <v-col cols="12">
      <div v-if="isLoading" class="loader-overlay text-center">
        <img src="/assets/loader/loader.gif" alt="Cargando..." />
      </div>
      <v-card v-if="isLoading == false" variant="flat" rounded="lg">
        <v-card variant="outlined" rounded="lg">
          <div class="pa-5">
            <h5 class="text-subtitle-1 mb-0">Buscador</h5>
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
                  :items="branchOfficesWithAll"
                  item-title="branch_office"
                  item-value="id"
                >
                </v-select>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">RUT</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="RUT"
                  variant="outlined"
                  density="comfortable"
                  v-mask="['########-X']"
                  aria-label="rut"
                  type="text"
                  hide-details
                  v-model="formData.rut"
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
                <v-label class="mb-2">Supervisores</v-label>
                <v-select
                  color="primary"
                  label="Selecciona un Supervisor"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.supervisor_id"
                  :items="supervisorsWithAll"
                  item-title="nickname"
                  item-value="rut"
                >
                </v-select>
              </v-col>
              <v-col cols="12" class="text-end">
                <v-btn color="success" rounded="md" variant="flat" class="me-4" @click="searchForm"><SvgSprite name="custom-search" style="width: 16px; height: 16px; margin-right: 8px;" />Buscar </v-btn>
                <v-btn color="warning" rounded="md" variant="flat" class="me-4" @click="refreshForm"><SvgSprite name="custom-refresh-2" style="width: 16px; height: 16px; margin-right: 8px;" />Refrescar </v-btn>
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>
      </v-card>
      <v-card v-if="isLoading == false" variant="outlined" elevation="1" class="bg-surface mt-8">
        <v-toolbar
          flat
          class="px-2 position-sticky stickyHeader bg-containerBg"
          rounded="md"
          color="inherit"
          density="comfortable"
          style="border-bottom-left-radius: 0 !important; border-bottom-right-radius: 0 !important"
        >
          <v-toolbar-title class="text-h5">Datos</v-toolbar-title>
        </v-toolbar>
        <v-divider></v-divider>
        <v-table class="bordered-table rounded-0" hover>
          <thead class="bg-containerBg">
            <tr>
              <th class="text-start text-uppercase text-caption font-weight-bold">RUT</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Cliente</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Sucursal</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Monto</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Estatus</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Fecha</th>
              <th class="text-start text-uppercase text-caption font-weight-bold"></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="customer_ticket in customer_tickets" :key="customer_ticket.id">
              <td>{{ customer_ticket.rut }}</td>
              <td>{{ customer_ticket.customer }}</td>
              <td>{{ customer_ticket.branch_office }}</td>
              <td style="white-space: nowrap;">$. {{ formatNumber(customer_ticket.total) }}</td>
              <td>
                <v-chip color="success" variant="flat" rounded="md" label v-if="customer_ticket.status_id === 5" size="small"> Imputada Pagada </v-chip>
                <v-chip color="warning" variant="flat" rounded="md" label v-if="customer_ticket.status_id === 14" size="small"> Solicitada </v-chip>
              </td>
              <td style="white-space: nowrap;">{{ formatDate(customer_ticket.added_date) }}</td>
              <td>
                <v-btn 
                  color="primary" 
                  aria-label="Ver nota de crédito" 
                  variant="flat" 
                  icon 
                  rounded="md"
                  class="mx-2"
                  v-if="customer_ticket.status_id === 14 && rol_id !== 4"
                  @click="reviewCustomerTicket(customer_ticket.id)"
                >
                  <SvgSprite 
                    name="custom-eye" 
                    style="width: 20px; height: 20px" />
                </v-btn>
              </td>
            </tr>
          </tbody>
        </v-table>

        <!-- Paginación Responsive -->
        <v-pagination
            v-if="totalItems > 0"
            v-model="currentPage"
            :length="Math.ceil(totalItems / itemsPerPage)"
            :total-visible="totalVisible"
            :density="density"
            @input="hasActiveFilters ? searchForm() : getCustomerTickets()"
        />

      </v-card>
    </v-col>
  </v-row>
</template>

<style scoped>
/* Custom styles for the table or components if needed */
</style>


