<script setup lang="ts">
import { ref, onMounted, watch, computed } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';
import ResponsivePagination from '@/components/shared/ResponsivePagination.vue';

const router = useRouter(); // Inicializa el router
const isLoading = ref(false);

// Definir la interfaz Contract
interface TicketBill {
  id: number;
  rut: string;
  branch_office_id: number;
  branch_office: string;
  folio: number;
  customer: string;
  total: number;
  added_date: string;
  dte_type_id: number;
  status_id: number;
}

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

// theme breadcrumb
const page = ref({ title: 'Track de Pagos de Dte por Confirmar' });
const breadcrumbs = ref([
  {
    title: 'Track',
    disabled: false,
    href: '#'
  },
  {
    title: 'Emitidas',
    disabled: false,
    href: '#'
  },
  {
    title: 'Track de Pagos de Dte por Confirmar',
    disabled: true,
    href: '#'
  }
]);

const statuses = [
  { id: 4, status: 'Imputada por Pagar' },
  { id: 5, status: 'Imputada Pagada' },
];

const reviewDteDepositTransfer = (id: number) => {
  router.push('/customer_ticket_bill/review_deposit_transfer/' + id); // Redirigir a la página de creación de ivas
};

// table data
const tickets_bills = ref<TicketBill[]>([]); // Aplicar la interfaz Contract a contracts
const currentPage = ref(1);
const totalItems = ref(0);
const itemsPerPage = ref(10);
const alertMessage = ref<string>(''); // Variable para mostrar el mensaje de alerta
const branch_offices = ref([]);
const rol_id = ref<number | null>(Number(localStorage.getItem('rolId')) || null);

interface FormData {
  branch_office_id: number | null;
  amount: number | null;
  folio: number | null;
  rut: string | null;
  customer: string | null;
  since: string | null;
  until: string | null;
  supervisor_id: number | null;
  status_id: number | null;
  dte_version_id: number;
}

const formData = ref<FormData>({
  branch_office_id: null,
  amount: null,
  folio: null,
  rut: null,
  customer: null,
  since: null,
  until: null,
  supervisor_id: null,
  status_id: null,
  dte_version_id: 1
});

const createCreditNoteCustomerTicketBill = (id: number) => {
  router.push('/customer_ticket_bill/credit_note/' + id);
};

const importDteByRut = () => {
  router.push('/dte/import_by_rut');
};

const watchBankStatementSubscriber = () => {
  router.push('/customer_bank_statements');
};

const getIssuedTicketsBills = async () => {
  const token = localStorage.getItem('accessToken');
  isLoading.value = true;

  try {
    const dataToSend = { page: currentPage.value };
    
    const response = await axios.post(
      'http://127.0.0.1:8000/api/customer_tickets_bills/dtes_to_review',
      dataToSend,
      {
        headers: {
          accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
      }
    );
    
    const data = response.data.message;
    console.log(data);
    tickets_bills.value = data.data;
    totalItems.value = data.total_items;
    itemsPerPage.value = data.items_per_page;
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la lista de contratos:', error);
    }
  } finally {
    isLoading.value = false;
  }
};

const formatDate = (date: string): string => {
  if (!date) return ''; // Si no hay fecha, retorna vacío
  const parts = date.split('-'); // Separa la fecha en partes
  return `${parts[2]}-${parts[1]}-${parts[0]}`; // Devuelve el formato DD-MM-YYYY
};

const searchForm = async () => {
  isLoading.value = true;

  try {
    // Crear el objeto de datos a enviar
    const payload = {
      page: currentPage.value,
      ...formData.value,
    };
    console.log(payload);
    // Realizar la solicitud
    const response = await axios.post('http://127.0.0.1:8000/api/dtes/all_with_customer_to_review', payload, {
      headers: {
        accept: 'application/json',
      },
    });

    // Asignar los datos de la respuesta a las variables correspondientes
    const data = response.data.message;
    tickets_bills.value = data.data;
    totalItems.value = data.total_items;
    itemsPerPage.value = data.items_per_page;
  } catch (error) {
    // Manejo de errores
    console.error('Error al buscar el contrato:', error);
  } finally {
    isLoading.value = false;
  }
};

const refreshForm = async () => { 
  formData.value = {
    branch_office_id: null,
    amount: null,
    folio: null,
    rut: null,
    customer: null,
    period: null,
    supervisor_id: null,
    status_id: null,
    dte_version_id: 1
  };
  getIssuedTicketsBills(); 
};

const downloadDGeneratedPdfTicketBill = async (id: number) => {
  try {
    // Realizar la solicitud GET para descargar el archivo
    const response = await axios.get(`http://127.0.0.1:8000/api/customer_tickets_bills/download/${id}`, {
      headers: {
        accept: 'application/json'
      }
    });

    console.log(response);

    // Obtener el nombre y el contenido del archivo desde la respuesta
    const { file_name, file_data } = response.data.message;

    // Convertir el contenido del archivo (base64) a un Blob
    const byteCharacters = atob(file_data); // Decodificar base64
    const byteArrays = [];

    // Convertir base64 en bytes
    for (let offset = 0; offset < byteCharacters.length; offset += 1024) {
      const slice = byteCharacters.slice(offset, offset + 1024);
      const byteNumbers = new Array(slice.length);
      for (let i = 0; i < slice.length; i++) {
        byteNumbers[i] = slice.charCodeAt(i);
      }
      byteArrays.push(new Uint8Array(byteNumbers));
    }

    // Crear un Blob con los bytes del archivo
    const blob = new Blob(byteArrays, { type: 'application/octet-stream' });

    // Crear una URL temporal para el archivo descargado
    const downloadUrl = URL.createObjectURL(blob);

    // Crear un enlace temporal para forzar la descarga
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = file_name; // Usamos el nombre original con su extensión
    document.body.appendChild(link);
    link.click();
    link.remove();

    // Limpiar la URL creada
    URL.revokeObjectURL(downloadUrl);
  } catch (error) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la factura:', error);
    }
  }
};

const resendDte = (id: number) => {
  router.push('/dte/resend/' + id);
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
  const changeCustomerTicketBillStatus = localStorage.getItem('change_customer_ticket_bill_status');
  if (changeCustomerTicketBillStatus === '1') {
    alertMessage.value = 'Dte actualizado con éxito';
    localStorage.removeItem('change_customer_ticket_bill_status'); // Limpiar el estado
  }

  const creditNoteCustomerTicketBillStatus = localStorage.getItem('credit_note_customer_ticket_bill_status');
  if (creditNoteCustomerTicketBillStatus === '1') {
    alertMessage.value = 'Nota de crédito creada con éxito';
    localStorage.removeItem('credit_note_customer_ticket_bill_status'); // Limpiar el estado
  }

  const resendDteStatus = localStorage.getItem('resend_dte_status');
  if (resendDteStatus === '1') {
    alertMessage.value = 'Dte reenviado con éxito';
    localStorage.removeItem('resend_dte_status');
  }

  const importDteStatus = localStorage.getItem('import_dte_status');
  if (importDteStatus === '1') {
    alertMessage.value = 'Dte refrescado con éxito';
    localStorage.removeItem('import_dte_status');
  }

  const uploadDteDepositTransferStatus = localStorage.getItem('upload_dte_deposit_transfer_status');
  if (uploadDteDepositTransferStatus === '1') {
    alertMessage.value = 'Imagen de depósito o transferencia cargada con éxito';
    localStorage.removeItem('upload_dte_deposit_transfer_status');
  }

  const acceptuploadedDteDepositTransferStatus = localStorage.getItem('accept_uploaded_dte_deposit_transfer_status');
  if (acceptuploadedDteDepositTransferStatus === '1') {
    alertMessage.value = 'Pago del dte aceptado con éxito';
    localStorage.removeItem('accept_uploaded_dte_deposit_transfer_status');
  }

  const rejectuploadedDteDepositTransferStatus = localStorage.getItem('reject_uploaded_dte_deposit_transfer_status');
  if (rejectuploadedDteDepositTransferStatus === '1') {
    alertMessage.value = 'Pago del dte rechazado con éxito';
    localStorage.removeItem('reject_uploaded_dte_deposit_transfer_status');
  }

  getIssuedTicketsBills();
  getBranchOffices();
});

const hasActiveFilters = computed(() => {
  return (
    formData.value.branch_office_id !== null ||
    formData.value.amount !== null ||
    formData.value.folio !== null ||
    formData.value.rut !== null ||
    formData.value.customer !== null ||
    formData.value.period !== null ||
    formData.value.status_id !== null
  );
});

watch(currentPage, () => {
  if (hasActiveFilters.value) {
    searchForm();
  } else {
    getIssuedTicketsBills();
  }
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
                <v-label class="mb-2">Folio</v-label>
                <v-text-field
                  v-model="formData.folio"
                  type="number"
                />
              </v-col>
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
              <v-col cols="12" lg="3">
                <v-label class="mb-2">Monto</v-label>
                <v-text-field
                  v-model="formData.amount"
                  type="number"
                />
              </v-col>
              
              <v-col cols="12" class="text-end">
                <v-btn color="success" rounded="md" variant="flat" class="me-4" @click="searchForm"><SvgSprite name="custom-search" style="width: 16px; height: 16px; margin-right: 8px;" />Buscar </v-btn>
                <v-btn color="warning" rounded="md" variant="flat" class="me-4" @click="refreshForm"><SvgSprite name="custom-refresh-2" style="width: 16px; height: 16px; margin-right: 8px;" />Refrescar </v-btn>
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>
      </v-card>
      <v-card v-if="isLoading == false" variant="outlined" elevation="0" class="bg-surface mt-8">
        <v-toolbar
          flat
          class="px-2 position-sticky stickyHeader bg-containerBg"
          rounded="md"
          color="inherit"
          density="comfortable"
          style="border-bottom-left-radius: 0 !important; border-bottom-right-radius: 0 !important"
        >
          <v-toolbar-title class="text-h5">Datos</v-toolbar-title>
          <v-col cols="12" class="text-end">
            <v-btn color="primary" rounded="md" variant="flat" class="me-4" size="small" @click="watchBankStatementSubscriber" v-if="rol_id == 1 || rol_id == 2"> Cartola de Abonados </v-btn>
            <v-btn color="success" rounded="md" variant="flat" class="me-4" size="small" @click="importDteByRut" v-if="rol_id == 1 || rol_id == 2"> Refrescar por RUT </v-btn>
          </v-col>
        </v-toolbar>
        <v-divider></v-divider>
        <v-table class="bordered-table rounded-0" hover>
          <thead class="bg-containerBg">
            <tr>
              <th class="text-start text-uppercase text-caption font-weight-bold">Folio</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">RUT</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Cliente</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Sucursal</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Monto</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Estatus</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Fecha</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Fecha de Pago</th>
              <th class="text-start text-uppercase text-caption font-weight-bold"></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="ticket_bill in tickets_bills" :key="ticket_bill.id">
              <td style="font-size:10px !important;">{{ ticket_bill.folio }}</td>
              <td style="font-size:10px !important;">{{ ticket_bill.rut }}</td>
              <td style="font-size:10px !important;">{{ ticket_bill.customer }}</td>
              <td style="font-size:10px !important;">{{ ticket_bill.branch_office }}</td>
              <td style="font-size:10px !important;">$. {{ formatNumber(ticket_bill.total) }}</td>
              <td>
                <v-chip color="primary" variant="flat" rounded="md" label v-if="ticket_bill.status_id === 16" size="small" style="font-size: 8px !important;"> En Revisión </v-chip>
                
                
              </td>
              <td style="font-size:10px !important;">{{ ticket_bill.added_date }}</td>
              <td style="font-size:10px !important;">{{ formatDate(ticket_bill.payment_date) }}</td>
              <td>

                <v-btn color="primary" aria-label="button" variant="flat" icon rounded="md" class="mx-2" title="Revisar DTE depósito/transferencia" @click="reviewDteDepositTransfer(ticket_bill.id)">
                  <SvgSprite name="custom-eye" style="width: 20px; height: 20px" />
                </v-btn>
              </td>
            </tr>
          </tbody>
        </v-table>

        <!-- Paginación Responsive -->
        <ResponsivePagination
            v-if="totalItems > 0"
            :page="currentPage"
            :length="Math.ceil(totalItems / itemsPerPage)"
            :total-items="totalItems"
            @update:page="currentPage = $event; hasActiveFilters ? searchForm() : getIssuedTicketsBills();"
        />

      </v-card>
    </v-col>
  </v-row>
</template>

<style scoped>
/* Custom styles for the table or components if needed */
</style>


