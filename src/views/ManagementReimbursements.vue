<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';
import { useResponsivePagination } from '@/utils/responsivePagination';

const router = useRouter(); // Inicializa el router

// Configuración responsive
const { totalVisible, density } = useResponsivePagination();

// Definir la interfaz Contract
interface Deposit {
  id: number;
  branch_office: string;
  deposited_amount: number;
  collection_amount: number;
  status_id: number;
  collection_date: string;
}

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

// theme breadcrumb
const page = ref({ title: 'Rendiciones' });
const breadcrumbs = ref([
  {
    title: 'Gestión',
    disabled: false,
    href: '#'
  },
  {
    title: 'Rendiciones',
    disabled: true,
    href: '#'
  }
]);

const createDeposit = () => {
  router.push('/deposit/create');
};

const statuses = [
  { id: 1, status: 'No Revisado' },
  { id: 6, status: 'Revisada' },
  { id: 3, status: 'Rechazada' },
];

const reviewDeposit = (id: number) => {
  router.push('/deposit/review/' + id);
};

// table data
const deposits = ref<Deposit[]>([]);
const currentPage = ref(1);
const totalItems = ref(0);
const itemsPerPage = ref(10);
const alertMessage = ref<string>('');
const branch_offices = ref([]);

const formData = ref({
  branch_office_id: null as number | null,
  since: null as string | null,
  until: null as string | null,
  status_id: null as number | null,
});

const rejectDeposit = async (id: number) => {
  const confirmReject = window.confirm('¿Desea rechazar el depósito?');
  if (!confirmReject) {
    return; // Si el usuario cancela, no se realiza ninguna acción
  }

  alertMessage.value = '';

  try {
    const response = await axios.get('http://127.0.0.1:8000/api/deposits/reject/' + id);

    alertMessage.value = 'Depósito rechazado con éxito';

    getDeposits();
  } catch (error) {
    console.error('Error al aceptar el depósito:', error);
    alert('Error al aceptar el depósito.');
  }
};

const getDeposits = async () => {
  try {
    const dataToSend = { page: currentPage.value };
    
    const response = await axios.post(
      'http://127.0.0.1:8000/api/deposits/',
      dataToSend,
      {
        headers: {
          accept: 'application/json',
        },
      }
    );
    
    const data = response.data.message;
    console.log(data);
    deposits.value = data.data;
    totalItems.value = data.total_items;
    itemsPerPage.value = data.items_per_page;
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la lista de contratos:', error);
    }
  }
};

const formatDate = (date: string): string => {
  if (!date) return ''; // Si no hay fecha, retorna vacío
  
  // Aseguramos que la fecha está en formato ISO (yyyy-mm-ddThh:mm:ss)
  const dateObj = new Date(date); 
  
  // Verificamos si la fecha es válida
  if (isNaN(dateObj.getTime())) return ''; 

  const day = String(dateObj.getDate()).padStart(2, '0'); // Agrega un 0 al día si es un solo dígito
  const month = String(dateObj.getMonth() + 1).padStart(2, '0'); // Agrega un 0 al mes si es un solo dígito
  const year = dateObj.getFullYear(); // Obtiene el año
  
  return `${day}-${month}-${year}`; // Devuelve el formato DD-MM-YYYY
};

const searchForm = async () => {
  try {
    // Crear el objeto de datos a enviar
    const payload = {
      page: currentPage.value,
      ...formData.value,
    };
    console.log(payload);
    // Realizar la solicitud
    const response = await axios.post('http://127.0.0.1:8000/api/deposits/', payload, {
      headers: {
        accept: 'application/json',
      },
    });

    // Asignar los datos de la respuesta a las variables correspondientes
    const data = response.data.message;
    deposits.value = data.data;
    totalItems.value = data.total_items;
    itemsPerPage.value = data.items_per_page;
  } catch (error) {
    // Manejo de errores
    console.error('Error al buscar el contrato:', error);
  }
};

const refreshForm = async () => { 
  formData.value = {
    branch_office_id: null,
    since: null,
    until: null,
    status_id: null
  };
  getDeposits(); 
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

// función para formatear números con puntos de miles
const formatNumber = (value: number): string => {
  if (!value) return '0';
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
};

// Verificar el estado al montar el componente
onMounted(() => {
  const changeCustomerBillStatus = localStorage.getItem('change_customer_bill_status');
  if (changeCustomerBillStatus === '1') {
    alertMessage.value = 'Faactura actualizada con éxito';
    localStorage.removeItem('change_customer_bill_status'); // Limpiar el estado
  }

  const creditNoteCustomerBillStatus = localStorage.getItem('credit_note_customer_bill_status');
  if (creditNoteCustomerBillStatus === '1') {
    alertMessage.value = 'Nota de crédito creada con éxito';
    localStorage.removeItem('credit_note_customer_bill_status'); // Limpiar el estado
  }

  getDeposits();
  getBranchOffices();
});

watch(currentPage, () => {
  getDeposits();
});
</script>

<template>
  <!-- ---------------------------------------------------- -->
  <!-- Table Contracts -->
  <!-- ---------------------------------------------------- -->
  <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs"></BaseBreadcrumb>

  <v-row>
    <v-alert v-if="alertMessage" type="success">
      {{ alertMessage }}
    </v-alert>
    <v-col cols="12">
      <v-card variant="flat" rounded="lg">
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
                <v-label class="mb-2">Desde</v-label>
                <v-text-field
                  v-model="formData.since"
                  type="date"
                />
              </v-col>
              <v-col cols="12" lg="3">
                <v-label class="mb-2">Hasta</v-label>
                <v-text-field
                  v-model="formData.until"
                  type="date"
                />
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
      <v-card variant="outlined" elevation="0" class="bg-surface mt-8">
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
            <v-btn @click="createDeposit" variant="flat" color="primary" size="small" rounded="md">
              <SvgSprite name="custom-plus" style="width: 16px; height: 16px; margin-right: 8px;" />
              Agregar
            </v-btn>
          </template>
        </v-toolbar>
        <v-divider></v-divider>
        <v-table class="bordered-table rounded-0" hover>
          <thead class="bg-containerBg">
            <tr>
              <th class="text-start text-uppercase text-caption font-weight-bold">Sucursal</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Depositado</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Recaudado</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Estatus</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Fecha de Recaudación</th>
              <th class="text-start text-uppercase text-caption font-weight-bold"></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="deposit in deposits" :key="deposit.id">
              <td style="font-size:10px !important;">{{ deposit.branch_office }}</td>
              <td style="font-size:10px !important;">$. {{ formatNumber(deposit.deposited_amount) }}</td>
              <td style="font-size:10px !important;">$. {{ formatNumber(deposit.collection_amount) }}</td>
              <td style="font-size:10px !important;">
                <v-chip color="primary" variant="flat" rounded="md" label v-if="deposit.status_id === 1" size="small" style="font-size: 8px !important;"> No Revisado </v-chip>
                <v-chip color="error" variant="flat" rounded="md" label v-if="deposit.status_id === 3" size="small" style="font-size: 8px !important;"> Rechazada </v-chip>
                <v-chip color="success" variant="flat" rounded="md" label v-if="deposit.status_id === 6" size="small" style="font-size: 8px !important;"> Revisado </v-chip>
              </td>
              <td style="font-size:10px !important;">{{ formatDate(deposit.collection_date) }}</td>
              <td>
                <v-btn 
                  color="warning" 
                  aria-label="button" 
                  variant="flat" 
                  icon 
                  rounded="md"
                  class="mx-2"
                  title="Revisar depósito"
                  v-if="deposit.status_id === 1"
                  @click="reviewDeposit(deposit.id)"
                >
                  <SvgSprite 
                    name="custom-edit" 
                    style="width: 20px; height: 20px" />
                </v-btn>
                <v-btn 
                  color="error" 
                  aria-label="button" 
                  variant="flat" 
                  icon 
                  rounded="md"
                  class="mx-2"
                  title="Rechazar depósito"
                  v-if="deposit.status_id === 1"
                  @click="rejectDeposit(deposit.id)"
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
            @input="getDeposits"
        />

      </v-card>
    </v-col>
  </v-row>
</template>

<style scoped>
/* Custom styles for the table or components if needed */
</style>


