<script setup lang="ts">
import { ref, onMounted, watch, computed } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';
import { useResponsivePagination } from '@/utils/responsivePagination';

const router = useRouter();

// Configuración de paginación responsive
const { totalVisible, density } = useResponsivePagination();

// Definir la interfaz Ticket
interface Ticket {
  id: number;
  branch_office_id: number;
  dte_type_id: number;
  branch_office: string;
  folio: number;
  rut: string;
  total: number;
  entrance_hour: string;
  exit_hour: string;
  added_date: string;
  billed_status_id: number;
  have_credit_note: number;
}

const isLoading = ref(false);
const isSearching = ref(false); // Nuevo: indica si estamos filtrando resultados

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

// breadcrumb
const page = ref({ title: 'Track PC Boletas' });
const breadcrumbs = ref([
  { title: 'Track', disabled: false, href: '#' },
  { title: 'Emitidas', disabled: false, href: '#' },
  { title: 'PC Boletas', disabled: true, href: '#' }
]);

// table data
const tickets = ref<Ticket[]>([]);
const currentPage = ref(1);
const totalItems = ref(0);
const itemsPerPage = ref(10);
const alertMessage = ref<string>('');
const branch_offices = ref([]);

const formData = ref({
  branch_office_id: null as number | null,
  since: null as string | null,
  until: null as string | null,
  amount: null as number | null,
  dte_type_id: null as number | null,
  folio: null as number | null
});

const dte_types = [
  { id: 39, dte_type: 'Boleta Electrónica' },
  { id: 61, dte_type: 'Nota de Crí©dito' },
];

const getIssuedTickets = async () => {
  isLoading.value = true;
  try {
    const payload = { page: currentPage.value };
    const response = await axios.post(
      'http://127.0.0.1:8000/api/machine_tickets/',
      payload,
      { headers: { accept: 'application/json' } }
    );

    const data = response.data.message;
    tickets.value = data.data;
    totalItems.value = data.total_items;
    itemsPerPage.value = data.items_per_page;
  } catch (error) {
    console.error('Error al obtener la lista de boletas:', error);
  } finally {
    isLoading.value = false;
  }
};

const searchForm = async () => {
  isLoading.value = true;
  isSearching.value = true; // Activamos modo búsqueda
  currentPage.value = 1; // Reiniciamos a la primera página
  try {
    await getIssuedTicketsSearch();
  } finally {
    isLoading.value = false;
  }
};

const getIssuedTicketsSearch = async () => {
  try {
    isLoading.value = true;

    const payload = {
      page: currentPage.value,
      branch_office_id: formData.value.branch_office_id,
      since: formData.value.since,
      until: formData.value.until,
      amount: formData.value.amount,
      dte_type_id: formData.value.dte_type_id,
      folio: formData.value.folio
    };

    const response = await axios.post(
      'http://127.0.0.1:8000/api/machine_tickets/search',
      payload,
      { headers: { accept: 'application/json' } }
    );

    const data = response.data.message;
    tickets.value = data.data;
    totalItems.value = data.total_items;
    itemsPerPage.value = data.items_per_page;
  } catch (error) {
    console.error('Error al buscar boletas:', error);
  } finally {
    isLoading.value = false;
  }
};

const downloadMachinePdfTicket = async (id: number) => {
  try {
    const response = await axios.get(`http://127.0.0.1:8000/api/machine_tickets/download/${id}`, {
      headers: { accept: 'application/json' }
    });

    const { file_name, file_data } = response.data.message;
    const byteCharacters = atob(file_data);
    const byteArrays = [];
    for (let offset = 0; offset < byteCharacters.length; offset += 1024) {
      const slice = byteCharacters.slice(offset, offset + 1024);
      const byteNumbers = new Array(slice.length);
      for (let i = 0; i < slice.length; i++) {
        byteNumbers[i] = slice.charCodeAt(i);
      }
      byteArrays.push(new Uint8Array(byteNumbers));
    }
    const blob = new Blob(byteArrays, { type: 'application/octet-stream' });
    const downloadUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = file_name;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(downloadUrl);
  } catch (error) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al descargar PDF:', error);
    }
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
    console.error('Error al obtener sucursales:', error);
    if (error.response?.status === 401) {
      localStorage.removeItem('accessToken');
      window.location.reload();
    }
  }
};

const createCreditNoteMachineTicket = (id: number) => {
  router.push('/machine_ticket/credit_note/' + id);
};

const resendDte = (id: number) => {
  router.push('/machine_ticket/resend/' + id);
};

const formatNumber = (value: number): string => {
  if (!value) return '0';
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
};

const branchOfficesWithAll = computed(() => {
  if (branch_offices.value) {
    return [{ id: null, branch_office: 'Todas las Sucursales' }, ...branch_offices.value];
  } else {
    return [];
  }
});

// Montaje
onMounted(() => {
  const creaditNoteMachineStatus = localStorage.getItem('credit_note_machine_ticket_status');
  if (creaditNoteMachineStatus === '1') {
    alertMessage.value = 'Nota de crí©dito creada con éxito';
    localStorage.removeItem('credit_note_machine_ticket_status');
  }

  const resendDteStatus = localStorage.getItem('resend_dte_status');
  if (resendDteStatus === '1') {
    alertMessage.value = 'DTE reenviado con éxito';
    localStorage.removeItem('resend_dte_status');
  }

  getIssuedTickets();
  getBranchOffices();
});

// Paginación: decide si llamar búsqueda o general
watch(currentPage, () => {
  if (isSearching.value) {
    getIssuedTicketsSearch();
  } else {
    getIssuedTickets();
  }
});
</script>

<template>
  <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs"></BaseBreadcrumb>

  <v-row>
    <v-alert v-if="alertMessage" type="success">
      {{ alertMessage }}
    </v-alert>
    <v-alert v-if="!alertMessage" type="warning">
      La boleta debe estar con estatus facturado para poder descargar el PDF, así­ como generar una nota de crí©dito
    </v-alert>
    <v-col cols="12">
      <div v-if="isLoading" class="loader-overlay text-center">
        <img src="/assets/loader/loader.gif" alt="Cargando..." />
      </div>

      <!-- Buscador -->
      <v-card v-if="!isLoading" variant="flat" rounded="lg">
        <v-card variant="outlined" rounded="lg">
          <div class="pa-5">
            <h5 class="text-subtitle-1 mb-0">Buscador</h5>
          </div>
          <v-divider></v-divider>
          <v-card-text>
            <v-row>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Sucursal</v-label>
                <v-select
                  label="Selecciona una Sucursal"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.branch_office_id"
                  :items="branchOfficesWithAll"
                  item-title="branch_office"
                  item-value="id"
                />
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Folio</v-label>
                <v-text-field v-model="formData.folio" type="number" />
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Monto</v-label>
                <v-text-field v-model="formData.amount" type="number" />
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Desde</v-label>
                <v-text-field v-model="formData.since" type="date" />
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Hasta</v-label>
                <v-text-field v-model="formData.until" type="date" />
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Tipo de Documento</v-label>
                <v-select
                  label="Selecciona un Tipo"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.dte_type_id"
                  :items="dte_types"
                  item-title="dte_type"
                  item-value="id"
                />
              </v-col>
              <v-col cols="12" class="text-end">
                <v-btn color="success" rounded="md" variant="flat" class="me-4" @click="searchForm">
                  Buscar
                </v-btn>
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>
      </v-card>

      <!-- Tabla -->
      <v-card v-if="!isLoading" variant="outlined" class="bg-surface mt-8">
        <v-toolbar flat class="px-2 position-sticky stickyHeader bg-containerBg" rounded="md" density="comfortable">
          <v-toolbar-title class="text-h5">Datos</v-toolbar-title>
        </v-toolbar>
        <v-divider></v-divider>
        <v-table hover>
          <thead class="bg-containerBg">
            <tr>
              <th>Sucursal</th>
              <th>Folio</th>
              <th>Hora Entrada</th>
              <th>Hora Salida</th>
              <th>Monto</th>
              <th>Tipo</th>
              <th>Fecha</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="ticket in tickets" :key="ticket.id">
              <td>{{ ticket.branch_office }}</td>
              <td>{{ ticket.folio }}</td>
              <td>{{ ticket.entrance_hour || 'N/A' }}</td>
              <td>{{ ticket.exit_hour || 'N/A' }}</td>
              <td>$. {{ formatNumber(ticket.total) }}</td>
              <td>
                <v-chip color="error" v-if="ticket.dte_type_id === 61" size="small">61</v-chip>
                <v-chip color="success" v-if="ticket.dte_type_id === 39" size="small">39</v-chip>
              </td>
              <td>{{ ticket.added_date }}</td>
              <td>
                <v-btn
                  color="success"
                  icon
                  @click="downloadMachinePdfTicket(ticket.id)"
                  v-if="ticket.billed_status_id == 1"
                  aria-label="Descargar PDF"
                  title="Descargar PDF"
                  variant="flat"
                  rounded="md"
                  class="mx-1"
                >
                  <SvgSprite name="custom-download-outline" style="width: 20px; height: 20px" />
                </v-btn>
                <v-btn
                  color="primary"
                  icon
                  @click="resendDte(ticket.id)"
                  v-if="ticket.billed_status_id == 1"
                  aria-label="Reenviar DTE"
                  title="Reenviar DTE"
                  variant="flat"
                  rounded="md"
                  class="mx-1"
                >
                  <SvgSprite name="custom-message-fill" style="width: 20px; height: 20px" />
                </v-btn>
                <v-btn
                  color="error"
                  icon
                  @click="createCreditNoteMachineTicket(ticket.id)"
                  v-if="ticket.billed_status_id == 1 && ticket.have_credit_note == 0"
                  aria-label="Crear Nota de Crédito"
                  title="Crear nota de crédito"
                  variant="flat"
                  rounded="md"
                  class="mx-1"
                >
                  <SvgSprite name="custom-trash" style="width: 20px; height: 20px" />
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
        />
      </v-card>
    </v-col>
  </v-row>
</template>
