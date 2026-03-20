<script setup lang="ts">
import { ref, onMounted, watch, computed } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';
import { useResponsivePagination } from '@/utils/responsivePagination';

const router = useRouter(); // Inicializa el router
const isLoading = ref(false);

// Configuración de paginación responsive
const { totalVisible, density } = useResponsivePagination();
const searchActive = ref(false);

// Definir la interfaz Contract
interface CustomerTicket {
  id: number;
  rut: string;
  customer: string;
  branch_office_id: number;
  branch_office: string;
  total: number;
  chip_id: number;
  added_date: string;
  status_id: number;
}

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

// theme breadcrumb
const page = ref({ title: 'Boletas' });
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
    title: 'Boletas',
    disabled: true,
    href: '#'
  }
]);

const statuses = [
  { id: 1, status: 'No Revisado' },
  { id: 2, status: 'Aceptada' },
  { id: 3, status: 'Rechazada' },
];

const customer_tickets = ref<CustomerTicket[]>([]);
const currentPage = ref(1);
const branch_offices = ref([]);
const totalItems = ref(0);
const itemsPerPage = ref(10);
const supervisors = ref([]);
const alertMessage = ref<string>('');
const successMessage = ref<string>('');
const formData = ref({
  rut: '',
  branch_office_id: null,
  status_id: null,
  supervisor_id: null,
  customer: ''
});
const rol_id = ref<number | null>(Number(localStorage.getItem('rolId')) || null);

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

const scrollToTop = () => {
  window.scrollTo({
    top: 0,
    behavior: 'smooth' // Desplazamiento suave
  });
};

const acceptCustomerTicket = async (id: number, rut: string, branch_office_id: number, chip_id: number, total: number) => {
  // Crear el objeto JSON con los datos
  const token = localStorage.getItem('accessToken');
  isLoading.value = true;
  searchActive.value = hasActiveFilters.value;

  const data = {
    id: id,
    rut: rut,
    branch_office_id: branch_office_id.toString(),
    chip_id: chip_id.toString(),
    amount: total
  };

  try {
    const response = await axios.post(
      'http://127.0.0.1:8000/api/customer_tickets/generate_ticket',
      data,
      {
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      }
    );

    const resMessage = response.data.message;

    // Si el mensaje es objeto con status:error y mensaje específico
    if (typeof resMessage === 'object' && resMessage.status === 'error') {
      if (resMessage.message === 'Dte already exists for this RUT in the current period') {
        alertMessage.value = 'El dte que se está intentando crear ya existe.';
        scrollToTop();
        return;
      } else {
        alertMessage.value = resMessage.message || 'Ocurrií un error inesperado.';
        scrollToTop();
        return;
      }
    }

    successMessage.value = 'Boleta generada con éxito';
    
    // Mantener la página actual y filtros
    await searchForm();
  } catch (error) {
    console.error('Error al generar la boleta:', error);
    alert('Error al generar la boleta.');
  } finally {
    isLoading.value = false;
  }
};

const preAcceptCustomerTicket = async (id: number) => {
  const token = localStorage.getItem('accessToken');
  isLoading.value = true;
  searchActive.value = hasActiveFilters.value;

  try {
    const response = await axios.get(
      'http://127.0.0.1:8000/api/customer_tickets/pre_accept/' + id,
      {
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      }
    );

    successMessage.value = 'Boleta aceptada con éxito';

    // Mantener la página actual y filtros
    await searchForm();
  } catch (error) {
    console.error('Error al aceptar la boleta:', error);
    alert('Error al aceptar la boleta.');
  } finally {
    isLoading.value = false;
  }
};

const createCustomerTicket = () => {
  router.push('/customer_ticket/create'); // Redirigir a la página de creación de ivas
};

const editCustomerTicket = (id: number) => {
  router.push('/customer_ticket/edit/' + id); // Redirigir a la página de creación de ivas
};

const toBeAcceptedCustomerTicket = (id: number) => {
  router.push('/customer_ticket/edit/' + id); // Redirigir a la página de creación de ivas
};

const rejectCustomerTicket = async (id: number) => {
  const confirmReject = window.confirm('¿Desea rechazar la boleta?');
  if (!confirmReject) {
    return; // Si el usuario cancela, no se realiza ninguna acción
  }

  isLoading.value = true; // Iniciar el estado de carga
  searchActive.value = hasActiveFilters.value;

  const accessToken = localStorage.getItem('accessToken');
  try {
    const response = await axios.get('http://127.0.0.1:8000/api/customer_tickets/reject/' + id, {
      headers: { accept: 'application/json', Authorization: `Bearer ${accessToken}` }
    });
    successMessage.value = 'Boleta rechazada con éxito';
    
    getCustomerTickets();
  } catch (error: any) {
    console.error('Error al rechazar la boleta:', error);
    if (error.response?.status === 401) {
      localStorage.removeItem('accessToken');
      window.location.reload();
    }
  } finally {
    isLoading.value = false; // Finalizar el estado de carga
  }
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
    const token = localStorage.getItem('accessToken');
    const dataToSend = { page: currentPage.value };
    
    const response = await axios.post(
      'http://127.0.0.1:8000/api/customer_tickets/',
      dataToSend,
      {
        headers: {
          accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
      }
    );
    
    const data = response.data.message;
    customer_tickets.value = data.data;
    totalItems.value = data.total_items;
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

const refreshForm = async () => { 
  formData.value = {
    branch_office_id: null,
    rut: '',
    status_id: null,
    supervisor_id: null,
    customer: ''
  };
  searchActive.value = false;
  getCustomerTickets(); 
};

const searchForm = async () => {
  searchActive.value = hasActiveFilters.value;
  try {
    isLoading.value = true; // Iniciar el estado de carga
    const token = localStorage.getItem('accessToken');
    // Crear el objeto de datos a enviar
    const payload = {
      page: currentPage.value,
      ...formData.value,
    };
    console.log(payload);
    // Realizar la solicitud
    const response = await axios.post('http://127.0.0.1:8000/api/customer_tickets/search', payload, {
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${token}`
      },
    });

    // Asignar los datos de la respuesta a las variables correspondientes
    const data = response.data.message;
    customer_tickets.value = data.data;
    totalItems.value = data.total_items;
    itemsPerPage.value = data.items_per_page;
  } catch (error) {
    // Manejo de errores
    console.error('Error al buscar el contrato:', error);
  } finally {
    isLoading.value = false; // Finalizar el estado de carga
  }
};

// función para formatear números con puntos de miles
const formatNumber = (value: number): string => {
  if (!value) return '0';
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
};

// función para formatear fecha de yyyy-mm-dd a dd-mm-yyyy
const formatDate = (date: string): string => {
  if (!date) return ''; // Si no hay fecha, retorna vacío
  const parts = date.split('-'); // Separa la fecha en partes
  return `${parts[2]}-${parts[1]}-${parts[0]}`; // Devuelve el formato DD-MM-YYYY
};

// Verificar el estado al montar el componente
onMounted(() => {
  const requestCustomerTicketStatus = localStorage.getItem('request_customer_ticket_status');
  if (requestCustomerTicketStatus === '1') {
    successMessage.value = 'Boleta solicitada con éxito';
    localStorage.removeItem('request_customer_ticket_status'); // Limpiar el estado
    localStorage.removeItem('create_customer_ticket_status'); // Limpiar el estado
    localStorage.removeItem('to_be_accepted_customer_ticket_status'); // Limpiar el estado
  }

  const createCustomerTicketStatus = localStorage.getItem('create_customer_ticket_status');
  if (createCustomerTicketStatus === '1') {
    successMessage.value = 'Boleta generada con éxito';
    localStorage.removeItem('create_customer_ticket_status'); // Limpiar el estado
  }

  const beAcceptedCustomerTicketStatus = localStorage.getItem('to_be_accepted_customer_ticket_status');
  if (beAcceptedCustomerTicketStatus === '1') {
    successMessage.value = 'Boleta actualizada con éxito';
    localStorage.removeItem('to_be_accepted_customer_ticket_status'); // Limpiar el estado
  }

  getCustomerTickets();
  getBranchOffices();
  getSupervisors();
});

const hasActiveFilters = computed(() => {
  return (
    formData.value.rut ||
    formData.value.customer ||
    formData.value.branch_office_id !== null ||
    formData.value.status_id !== null ||
    formData.value.supervisor_id !== null
  );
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
    <v-alert v-if="alertMessage" type="error">
      {{ alertMessage }}
    </v-alert>
    <v-alert v-if="successMessage" type="success">
      {{ successMessage }}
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
              <v-col cols="12" lg="3">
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
              <v-col cols="12" lg="3">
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
              <v-col cols="12" lg="3">
                <v-label class="mb-2">Nombre del Cliente</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Nombre del Cliente"
                  variant="outlined"
                  density="comfortable"
                  aria-label="rut"
                  type="text"
                  hide-details
                  v-model="formData.customer"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="3">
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
          <template v-slot:append>
            <v-btn @click="createCustomerTicket" variant="flat" color="primary" size="small" rounded="md">Emitir</v-btn>
          </template>
        </v-toolbar>
        <v-divider></v-divider>
        <v-table class="bordered-table rounded-0" hover>
          <thead class="bg-containerBg">
            <tr>
              <th class="text-start text-uppercase text-caption font-weight-bold">RUT</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Cliente</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Sucursal</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Monto</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Chip</th>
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
              <td>$. {{ formatNumber(customer_ticket.total) }}</td>
              <td>
                <v-chip color="success" variant="flat" rounded="md" label v-if="customer_ticket.chip_id === 1" size="small"> Si </v-chip>
                <v-chip color="error" variant="flat" rounded="md" label v-if="customer_ticket.chip_id === 0" size="small"> No </v-chip>
              </td>
              <td>
                <v-chip color="warning" variant="flat" rounded="md" label v-if="customer_ticket.status_id === 1" size="small"> No Revisado </v-chip>
                
                <v-chip color="success" variant="flat" rounded="md" label v-if="customer_ticket.status_id === 2" size="small"> Aceptada </v-chip>

                <v-chip color="error" variant="flat" rounded="md" label v-if="customer_ticket.status_id === 3" size="small"> Rechazada </v-chip>
              </td>
              <td>{{ formatDate(customer_ticket.added_date) }}</td>
              <td>
                <v-btn 
                  color="warning" 
                  aria-label="button" 
                  variant="flat" 
                  icon 
                  rounded="md"
                  class="mx-2"
                  title="Editar boleta"
                  v-if="customer_ticket.status_id === 1"
                  @click="editCustomerTicket(customer_ticket.id)"
                >
                  <SvgSprite 
                    name="custom-edit" 
                    style="width: 20px; height: 20px" />
                </v-btn>

                <v-btn 
                  color="primary" 
                  aria-label="button" 
                  variant="flat" 
                  icon 
                  rounded="md"
                  class="mx-2"
                  title="Pre-aceptar boleta"
                  v-if="customer_ticket.status_id === 1"
                  @click="preAcceptCustomerTicket(customer_ticket.id)"
                >
                  <SvgSprite 
                    name="custom-checked" 
                    style="width: 20px; height: 20px" />
                </v-btn>

                <v-btn 
                  color="success" 
                  aria-label="button" 
                  variant="flat" 
                  icon 
                  rounded="md"
                  class="mx-2"
                  title="Aceptar boleta"
                  v-if="customer_ticket.status_id === 2 && (rol_id == 1 || rol_id == 2)"
                  @click="acceptCustomerTicket(customer_ticket.id, customer_ticket.rut, customer_ticket.branch_office_id, customer_ticket.chip_id, customer_ticket.total)"
                >
                  <SvgSprite 
                    name="custom-circle-check-outline" 
                    style="width: 20px; height: 20px" />
                </v-btn>

                <v-btn 
                  color="error" 
                  aria-label="button" 
                  variant="flat" 
                  icon 
                  rounded="md"
                  class="mx-2"
                  title="Rechazar boleta"
                  v-if="customer_ticket.status_id === 1 || customer_ticket.status_id === 2"
                  @click="rejectCustomerTicket(customer_ticket.id)"
                >
                  <SvgSprite 
                    name="custom-trash" 
                    style="width: 20px; height: 20px" />
                </v-btn>
              </td>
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
            @input="hasActiveFilters ? searchForm() : getCustomerTickets()"
        />

      </v-card>
    </v-col>
  </v-row>
</template>

<style scoped>
/* Custom styles for the table or components if needed */
</style>


