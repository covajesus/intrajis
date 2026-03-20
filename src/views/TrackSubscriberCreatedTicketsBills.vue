<script setup lang="ts">
import { ref, onMounted, watch, computed } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';
import { useResponsivePagination } from '@/utils/responsivePagination';

const router = useRouter(); // Inicializa el router
const isLoading = ref(false);

// Configuración de paginación responsive
const { totalVisible, density } = useResponsivePagination();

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
import SvgSprite from '@/components/shared/SvgSprite.vue';

// theme breadcrumb
const page = ref({ title: 'Track Abonados' });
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
    title: 'Abonados',
    disabled: true,
    href: '#'
  }
]);

const statuses = [
  { id: 4, status: 'Imputada por Pagar' },
  { id: 5, status: 'Imputada Pagada' },
];

const reviewCustomerTicketBill = (id: number) => {
  router.push('/customer_ticket_bill/review/' + id); // Redirigir a la página de creación de ivas
};

const uploadDteDepositTransfer = (id: number) => {
  router.push('/customer_ticket_bill/upload/' + id); // Redirigir a la página de creación de ivas
};

const createTicketBillLink = async (id: number) => {
  const token = localStorage.getItem('accessToken');
  
  console.log('Iniciando createTicketBillLink para ID:', id);
  
  try {
    // Buscar la factura/boleta por ID
    const ticketBill = tickets_bills.value.find((tb: TicketBill) => tb.id === id);
    if (!ticketBill) {
      console.error('Factura/Boleta no encontrada');
      return;
    }
    
    console.log('Ticket/Bill encontrado:', ticketBill);

    // Primero obtener información del DTE desde el endpoint
    const dteInfoResponse = await axios.get(
      `http://127.0.0.1:8000/api/dtes/info/${ticketBill.dte_type_id}/${ticketBill.folio}/76063822`,
      {
        headers: {
          accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
      }
    );

    console.log('Información del DTE:', dteInfoResponse.data);
    
    // Obtener los datos del endpoint
    const dteData = dteInfoResponse.data.data;
    
    // Verificar los datos antes de construir la URL
    console.log('Datos del DTE extraídos:', {
      dte: dteData.dte,
      folio: dteData.folio,
      emisor: dteData.emisor,
      fecha: dteData.fecha,
      total: dteData.total
    });
    
    // Construir URL dinámica usando los datos del endpoint
    // Formato: https://libredte.cl/pagos/medios/pagar/{dte}/{folio}/{emisor}/{fecha}/{total}
    const urlToCopy = `https://libredte.cl/pagos/medios/pagar/${dteData.dte}/${dteData.folio}/${dteData.emisor}/${dteData.fecha}/${dteData.total}`;
    
    // Copiar URL al portapapeles
    await navigator.clipboard.writeText(urlToCopy);
    
    // Mostrar mensaje de confirmación temporal
    console.log('Estableciendo copiedLinkId a:', id);
    copiedLinkId.value = id;
    showCopiedMessage.value = true;
    console.log('copiedLinkId.value actual:', copiedLinkId.value);
    
    setTimeout(() => {
      console.log('Limpiando copiedLinkId');
      copiedLinkId.value = null;
    }, 2000); // El mensaje desaparece después de 2 segundos
    
    // Mostrar mensaje de éxito
    console.log('URL copiada al portapapeles:', urlToCopy);
    console.log('Fecha utilizada en la URL:', dteData.fecha);
    
  } catch (error) {
    console.error('Error al obtener información del DTE o copiar URL:', error);
    // Fallback para navegadores que no soportan clipboard API
    try {
      const ticketBill = tickets_bills.value.find((tb: TicketBill) => tb.id === id);
      if (ticketBill) {
        // Fallback usando datos locales si no se pudo obtener del endpoint
        const formattedDate = new Date(ticketBill.added_date).toISOString().split('T')[0];
        const amount = Math.round(ticketBill.total);
        const fallbackUrl = `https://libredte.cl/pagos/medios/pagar/${ticketBill.dte_type_id}/${ticketBill.folio}/76063822/${formattedDate}/${amount}`;
        
        const textArea = document.createElement('textarea');
        textArea.value = fallbackUrl;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        
        // Mostrar mensaje de confirmación temporal en fallback
        copiedLinkId.value = id;
        showCopiedMessage.value = true;
        setTimeout(() => {
          copiedLinkId.value = null;
        }, 2000);
      }
    } catch (fallbackError) {
      console.error('Error en fallback:', fallbackError);
    }
  }
};

// table data
const tickets_bills = ref<TicketBill[]>([]); // Aplicar la interfaz Contract a contracts
const currentPage = ref(1);
const totalItems = ref(0);
const itemsPerPage = ref(10);
const alertMessage = ref<string>(''); // Variable para mostrar el mensaje de alerta
const branch_offices = ref([]);
const rol_id = ref<number | null>(Number(localStorage.getItem('rolId')) || null);
const copiedLinkId = ref<number | null>(null); // Para mostrar mensaje de "Enlace copiado"
const showCopiedMessage = ref(false); // Para mostrar snackbar de "Enlace copiado"

interface FormData {
  branch_office_id: number | null;
  amount: number | null;
  folio: number | null;
  rut: string | null;
  customer: string | null;
  period: string | null;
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
  period: null,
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

const refreshCardPayment = async () => {
  const token = localStorage.getItem('accessToken');
  isLoading.value = true;

  try {
    const response = await axios.get(
      'http://127.0.0.1:8000/api/dtes/check_payments',
      {
        headers: {
          accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
      }
    );
    
    // Recargar la lista después de refrescar
    await getIssuedTicketsBills();
    
    alert('Pago con tarjeta refrescado exitosamente');
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al refrescar pago con tarjeta:', error);
      alert('Error al refrescar pago con tarjeta');
    }
  } finally {
    isLoading.value = false;
  }
};

const watchBankStatementSubscriber = () => {
  router.push('/customer_bank_statements');
};

const resendMassiveWhatsapp = async () => {
  const token = localStorage.getItem('accessToken');
  isLoading.value = true;
  alertMessage.value = '';

  try {
    const response = await axios.get(
      'http://127.0.0.1:8000/api/dtes/massive_resend_whatsapp',
      {
        headers: {
          accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
      }
    );
    
    // Recargar la lista después del reenvío
    await getIssuedTicketsBills();
    
    alertMessage.value = 'Reenvío masivo de WhatsApp finalizado exitosamente';
    
    // Limpiar el mensaje después de 5 segundos
    setTimeout(() => {
      alertMessage.value = '';
    }, 5000);
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al realizar reenvío masivo de WhatsApp:', error);
      alertMessage.value = 'Error al realizar reenvío masivo de WhatsApp';
      
      // Limpiar el mensaje de error después de 5 segundos
      setTimeout(() => {
        alertMessage.value = '';
      }, 5000);
    }
  } finally {
    isLoading.value = false;
  }
};

const getIssuedTicketsBills = async () => {
  const token = localStorage.getItem('accessToken');
  isLoading.value = true;

  try {
    const dataToSend = { page: currentPage.value };
    
    const response = await axios.post(
      'http://127.0.0.1:8000/api/customer_tickets_bills/generated_tickets_bills',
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
  const token = localStorage.getItem('accessToken');

  try {
    // Crear el objeto de datos a enviar
    const payload = {
      page: currentPage.value,
      ...formData.value,
    };
    console.log(payload);
    // Realizar la solicitud
    const response = await axios.post('http://127.0.0.1:8000/api/dtes/all_with_customer', payload, {
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${token}`,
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
                <v-btn color="primary" rounded="md" variant="flat" class="me-4" @click="searchForm"><SvgSprite name="custom-search" style="width: 16px; height: 16px; margin-right: 8px;" />Buscar </v-btn>
                <v-btn color="secondary" rounded="md" variant="flat" class="me-4" @click="refreshForm"><SvgSprite name="custom-refresh-2" style="width: 16px; height: 16px; margin-right: 8px;" />Refrescar </v-btn>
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
            <v-btn color="success" rounded="md" variant="flat" class="me-4" size="small" @click="watchBankStatementSubscriber" v-if="rol_id == 1 || rol_id == 2">
              <SvgSprite name="custom-file-text-fill" style="width: 16px; height: 16px; margin-right: 8px;" />
              Cartola de Abonados
            </v-btn>
            <v-btn color="error" rounded="md" variant="flat" class="me-4" size="small" @click="importDteByRut" v-if="rol_id == 1 || rol_id == 2">
              <SvgSprite name="custom-refresh-2" style="width: 16px; height: 16px; margin-right: 8px;" />
              Refrescar por RUT
            </v-btn>
            <v-btn color="warning" rounded="md" variant="flat" class="me-4" size="small" @click="refreshCardPayment" v-if="rol_id == 1 || rol_id == 2">
              <SvgSprite name="custom-refresh-2" style="width: 16px; height: 16px; margin-right: 8px;" />
              Refrescar Pago Tarjeta
            </v-btn>
            <v-btn color="info" rounded="md" variant="flat" class="me-4" size="small" @click="resendMassiveWhatsapp" v-if="rol_id == 1 || rol_id == 2">
              <SvgSprite name="custom-message-fill" style="width: 16px; height: 16px; margin-right: 8px;" />
              Reenvío Masivo Dtes con Whatsapp
            </v-btn>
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
                <v-chip color="error" variant="flat" rounded="md" label v-if="ticket_bill.status_id === 4" size="small" style="font-size: 8px !important;"> Imputada por Pagar </v-chip>
                
                <v-chip color="success" variant="flat" rounded="md" label v-if="ticket_bill.status_id === 5" size="small" style="font-size: 8px !important;"> Imputada Pagada </v-chip>
              </td>
              <td style="font-size:10px !important;">{{ ticket_bill.added_date }}</td>
              <td style="font-size:10px !important;">{{ formatDate(ticket_bill.payment_date) }}</td>
              <td>
                <v-btn 
                  aria-label="button" 
                  variant="flat" 
                  icon 
                  rounded="md"
                  class="mx-2 bg-orange"
                  title="Revisar documento"
                  v-if="ticket_bill.status_id === 4 && (rol_id == 1 || rol_id == 2)"
                  @click="reviewCustomerTicketBill(ticket_bill.id)"
                >
                  <SvgSprite 
                    name="custom-edit" 
                    style="width: 20px; height: 20px" />
                </v-btn>
                <v-btn 
                  color="info" 
                  aria-label="button" 
                  variant="flat" 
                  icon 
                  rounded="md" 
                  class="mx-2" 
                  title="Descargar PDF"
                  @click="downloadDGeneratedPdfTicketBill(ticket_bill.id)"
                >
                  <SvgSprite name="custom-download-outline" style="width: 20px; height: 20px" />
                </v-btn>
                <v-btn 
                  aria-label="button" 
                  variant="flat" 
                  icon 
                  rounded="md"
                  class="mx-2 bg-red"
                  title="Crear nota de crédito"
                  v-if="ticket_bill.status_id === 4"
                  @click="createCreditNoteCustomerTicketBill(ticket_bill.id)"
                >
                  <SvgSprite 
                    name="custom-trash" 
                    style="width: 20px; height: 20px" />
                </v-btn>
                <v-btn 
                  aria-label="button" 
                  variant="flat" 
                  icon 
                  rounded="md"
                  class="mx-2 bg-teal"
                  title="Subir DTE depósito/transferencia"
                  v-if="ticket_bill.status_id === 4 && rol_id == 4 || rol_id == 2"
                  @click="uploadDteDepositTransfer(ticket_bill.id)"
                >
                  <SvgSprite 
                    name="custom-add-item" 
                    style="width: 20px; height: 20px" />
                </v-btn>
                
                <v-btn 
                  aria-label="button" 
                  variant="flat" 
                  icon 
                  rounded="md"
                  class="mx-2 bg-indigo"
                  :title="copiedLinkId === ticket_bill.id ? 'Enlace copiado' : 'Copiar enlace de pago'"
                  v-if="ticket_bill.status_id === 4"
                  @click="createTicketBillLink(ticket_bill.id)"
                >
                  <SvgSprite 
                    name="custom-copied-outline" 
                    style="width: 20px; height: 20px" />
                </v-btn>

                <v-btn 
                  aria-label="button" 
                  variant="flat" 
                  icon 
                  rounded="md" 
                  class="mx-2 bg-cyan" 
                  title="Reenviar DTE"
                  @click="resendDte(ticket_bill.id)"
                >
                  <SvgSprite name="custom-message-fill" style="width: 20px; height: 20px" />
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
            @input="hasActiveFilters ? searchForm() : getIssuedTicketsBills()"
        />

      </v-card>
    </v-col>
  </v-row>

  <!-- Snackbar para mensaje de enlace copiado -->
  <v-snackbar
    v-model="showCopiedMessage"
    :timeout="2000"
    color="success"
    location="bottom"
  >
    ✓ Enlace copiado al portapapeles
  </v-snackbar>
</template>

<style scoped>
/* Custom styles for the table or components if needed */

/* Colores personalizados para botones */
.v-btn.bg-orange {
  background-color: #ff9800 !important;
  color: white !important;
}

.v-btn.bg-red {
  background-color: red !important;
  color: white !important;
}

.v-btn.bg-indigo {
  background-color: #3f51b5 !important;
  color: white !important;
}

.v-btn.bg-teal {
  background-color: #009688 !important;
  color: white !important;
}

.v-btn.bg-pink {
  background-color: #e91e63 !important;
  color: white !important;
}

.v-btn.bg-cyan {
  background-color: #434646 !important;
  color: white !important;
}
</style>


