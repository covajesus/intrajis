<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';
import { useRouter, useRoute } from 'vue-router';

const router = useRouter(); // Inicializa el router

// Definir la interfaz Contract
interface Capitulation {
  id: number;
  description: string;
  rut: string;
  full_name: string;
  amount: number | string;
  document_date: string;
}

interface BankAccountUser {
  id: number;
  rut: string;
  bank_account_name: string;
  bank_account_type_id: number;
  bank_account_number: string;
  bank_account_email: string;
  added_date: string;
}

const formData = ref({
  payment_date: '',
  payment_number: '',
  file: null
});

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

// theme breadcrumb
const page = ref({ title: 'Detalle de Rendiciones' });
const breadcrumbs = ref([
  {
    title: 'Documentos',
    disabled: false,
    href: '#'
  },
  {
    title: 'Detalle de Rendiciones',
    disabled: true,
    href: '#'
  }
]);

const total_capitulations = ref<Capitulation[]>([]); // Aplicar la interfaz Contract a contracts
const bank_account_users = ref<BankAccountUser[]>([]); // Agregar cuentas bancarias
const alertMessage = ref<string>(''); // Variable para mostrar el mensaje de alerta
const selectedIds = ref<number[]>([]);
const branch_offices = ref([]);
const selectAll = ref(false);
const total_to_pay = ref(0);
const total_all_capitulations = ref(0);
const isLoading = ref(false);
const currentUserRut = ref<string>(''); // RUT del usuario actual

const getCapitulation = async (id: string) => {
  isLoading.value = true;
  try {
    const accessToken = localStorage.getItem('accessToken');

    const response = await axios.get('http://127.0.0.1:8000/api/capitulations/pay/details/' + id, {
      headers: { accept: 'application/json', Authorization: `Bearer ${accessToken}` }
    });

    total_capitulations.value = response.data.message;
    
    console.log('Datos completos de la API:', response.data.message);
    console.log('Primera rendición:', total_capitulations.value[0]);
    
    // Obtener el RUT del primer usuario para buscar sus cuentas bancarias
    if (total_capitulations.value.length > 0) {
      currentUserRut.value = total_capitulations.value[0].rut;
      console.log('RUT del usuario obtenido:', currentUserRut.value);
      
      // Si el RUT está vacío, intenta obtenerlo del parámetro de la URL
      if (!currentUserRut.value) {
        currentUserRut.value = userId;
        console.log('RUT obtenido de la URL:', currentUserRut.value);
      }
      
      await getBankAccountUsers(currentUserRut.value);
    } else {
      console.log('No se encontraron rendiciones');
    }
    
    // Calcular el total general de todas las capitulaciones
    total_all_capitulations.value = total_capitulations.value.reduce((total, capitulation) => {
      const amount = typeof capitulation.amount === 'string' ? parseFloat(capitulation.amount) : capitulation.amount;
      return total + (isNaN(amount) ? 0 : amount);
    }, 0);
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la lista de rendiciones:', error);
    }
  } finally {
    isLoading.value = false;
  }
};

const getBankAccountUsers = async (rut: string) => {
  try {
    const accessToken = localStorage.getItem('accessToken');

    const response = await axios.post(
      `http://127.0.0.1:8000/api/bank_account_users/get_by_rut/${rut}`,
      {
        headers: {
          accept: 'application/json',
          Authorization: `Bearer ${accessToken}`
        },
      }
    );
    
    const data = response.data.message;
    
    // Según el endpoint, la estructura debería ser:
    // { message: { status: "success", data: [...] } }
    if (data && data.status === 'success' && data.data && Array.isArray(data.data)) {
      bank_account_users.value = data.data;
    } else if (data && Array.isArray(data.data)) {
      bank_account_users.value = data.data;
    } else if (Array.isArray(data)) {
      bank_account_users.value = data;
    } else {
      bank_account_users.value = [];
    }
    
  } catch (error: unknown) {
    console.error('Error al obtener las cuentas bancarias:', error);
    bank_account_users.value = [];
    
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    }
  }
};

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

const formatDate = (date: string): string => {
  if (!date) return ''; // Si no hay fecha, retorna vacío
  
  try {
    // Extraer solo la fecha si viene con tiempo (2025-08-22T10:30:00 -> 2025-08-22)
    let dateStr = date.split('T')[0];
    
    // Si está en formato yyyy-mm-dd, convertir a dd-mm-yyyy
    const parts = dateStr.split('-');
    if (parts.length === 3 && parts[0].length === 4) {
      return `${parts[2]}-${parts[1]}-${parts[0]}`;
    }
    
    // Si no se puede formatear, devolver la fecha original
    return dateStr;
  } catch (error) {
    console.error('Error formateando fecha:', error);
    return date;
  }
};

const handleSelectAll = (): void => {
  if (selectAll.value) {
    // Seleccionar todos los checkboxes
    selectedIds.value = total_capitulations.value.map((capitulation) => capitulation.id);
    // Sumar todos los montos
    total_to_pay.value = total_capitulations.value.reduce((amount, capitulation) => parseInt(amount) + parseInt(capitulation.amount), 0);

    console.log(total_to_pay.value);
  } else {
    // Deseleccionar todos los checkboxes
    selectedIds.value = [];
    // Restablecer el total a 0
    total_to_pay.value = 0;
  }
};

const handleRowSelection = (id: number, amount: number): void => {
  // Seleccionar o deseleccionar un checkbox individual
  if (selectedIds.value.includes(id)) {
    selectedIds.value = selectedIds.value.filter((selectedId) => selectedId !== id);
    total_to_pay.value = parseInt(total_to_pay.value) - parseInt(amount);

    console.log(total_to_pay.value);
  } else {
    selectedIds.value.push(id);
    total_to_pay.value = parseInt(total_to_pay.value) + parseInt(amount);

    console.log(total_to_pay.value);
  }

  // Verificar si todos los checkboxes están seleccionados
  selectAll.value = selectedIds.value.length === total_capitulations.value.length;
};

const submitForm = async () => {
  isLoading.value = true;
  const accessToken = localStorage.getItem('accessToken');
  alertMessage.value = '';

  if (!formData.value.payment_date || !formData.value.payment_number || !formData.value.file) {
    alertMessage.value = 'Todos los campos son obligatorios.';
    isLoading.value = false;
    return;
  }

  if (selectedIds.value.length === 0) {
    alertMessage.value = 'Debe seleccionar al menos una rendición.';
    isLoading.value = false;
    return;
  }

  const fd = new FormData();

  fd.append('payment_date', formData.value.payment_date);
  fd.append('payment_number', formData.value.payment_number);
  if (formData.value.file) {
    fd.append('support', formData.value.file);
  }

  selectedIds.value.forEach((id: number) => {
    fd.append('selected_capitulations', id.toString());
  });

  try {
    const response = await axios.post('http://127.0.0.1:8000/api/capitulations/pay', fd, {
      headers: { 'Content-Type': 'multipart/form-data', Authorization: `Bearer ${accessToken}` }
    });

    router.push('/total_accepted_capitulations');
  } catch (error) {
    console.error('Error al pagar la rendición:', error);
  } finally {
    isLoading.value = false;
  }
};

const formatNumber = (value: number | string): string => {
  if (!value || value === 0 || value === '0') return '0';
  // Convertir a número si es string
  const num = typeof value === 'string' ? parseFloat(value) : value;
  if (isNaN(num)) return '0';
  // Usar toLocaleString con configuración alemana que usa puntos como separadores de miles
  return num.toLocaleString('de-DE');
};

const route = useRoute();
const userId = route.params.id as string;

onMounted(() => {
  const createCapitulationStatus = localStorage.getItem('create_capitulation_status');
  if (createCapitulationStatus === '1') {
    alertMessage.value = 'Guardado con éxito';
    localStorage.removeItem('create_capitulation_status');
  }

  const acceptrejectCapitulationStatus = localStorage.getItem('accept_reject_capitulation_status');
  if (acceptrejectCapitulationStatus === '1') {
    alertMessage.value = 'Estatus actualizado con éxito';
    localStorage.removeItem('accept_reject_capitulation_status');
  }

  const updateCapitulationStatus = localStorage.getItem('update_capitulation_status');
  if (updateCapitulationStatus === '1') {
    alertMessage.value = 'Actualizado con éxito';
    localStorage.removeItem('update_capitulation_status');
  }

  getCapitulation(userId);
  getBranchOffices();
});

const getBack = () => {
  router.push('/total_accepted_capitulations');
};

const reviewCapitulation = (id: number) => {
  router.push(`/capitulation/show/${id}`);
};

watch(selectedIds, (newSelectedIds) => {
  // Sincronizar selectAll cuando cambie selectedIds
  selectAll.value = newSelectedIds.length === total_capitulations.value.length;
});
</script>

<template>
  <!-- ---------------------------------------------------- -->
  <!-- Table Patents -->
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
      <template v-else>
        <v-card variant="outlined" elevation="1" class="bg-surface mt-8">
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
              <th class="text-start text-uppercase text-caption font-weight-bold">
                <input v-model="selectAll" @change="handleSelectAll" type="checkbox" aria-label="select-all" />
              </th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Descripción</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Monto</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Fecha del Documento</th>
              <th class="text-start text-uppercase text-caption font-weight-bold"></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="total_capitulation in total_capitulations" :key="total_capitulation.rut">
              <td style="font-size: 10px !important">
                <input
                  type="checkbox"
                  :checked="selectedIds.includes(total_capitulation.id)"
                  @change="handleRowSelection(total_capitulation.id, total_capitulation.amount)"
                  aria-label="select-row"
                />
              </td>
              <td>{{ total_capitulation.description }}</td>
              <td>${{ formatNumber(total_capitulation.amount) }}</td>
              <td>{{ formatDate(total_capitulation.document_date) }}</td>
              <td>
                <v-btn
                  color="warning"
                  aria-label="button"
                  variant="flat"
                  icon
                  rounded="md"
                  class="mx-2"
                  @click="reviewCapitulation(total_capitulation.id)"
                >
                  <SvgSprite name="custom-search" style="width: 20px; height: 20px" />
                </v-btn>
              </td>
            </tr>
          </tbody>
        </v-table>
      </v-card>

      <br>
      <br>

      <!-- Sección de información bancaria del usuario -->
      <v-card variant="outlined" elevation="1" class="bg-surface mb-4" v-if="currentUserRut">
        <v-toolbar
          flat
          class="px-2 bg-containerBg"
          rounded="md"
          color="inherit"
          density="comfortable"
          style="border-bottom-left-radius: 0 !important; border-bottom-right-radius: 0 !important"
        >
          <v-toolbar-title class="text-h6">Datos de Pago del Usuario</v-toolbar-title>
        </v-toolbar>
        <v-divider></v-divider>
        <v-card-text>
          <v-row>
            <v-col cols="12" md="6">
              <v-label class="mb-2"><strong>Nombre:</strong></v-label>
              <p>{{ total_capitulations[0]?.full_name || 'N/A' }}</p>
            </v-col>
            <v-col cols="12" md="6">
              <v-label class="mb-2"><strong>RUT:</strong></v-label>
              <p>{{ currentUserRut }}</p>
            </v-col>
          </v-row>
          
          <v-divider class="my-4"></v-divider>
          
          <div v-if="bank_account_users.length > 0">
            <v-row v-for="(account, index) in bank_account_users" :key="account.id">
              <v-col cols="12" md="4">
                <v-label class="mb-1"><strong>Número de Cuenta:</strong></v-label>
                <p>{{ account.bank_account_number }}</p>
              </v-col>
              <v-col cols="12" md="4">
                <v-label class="mb-1"><strong>Tipo de Cuenta:</strong></v-label>
                <p>{{ account.bank_account_type_id === 1 ? 'Cuenta Corriente' : account.bank_account_type_id === 2 ? 'Cuenta de Ahorros' : account.bank_account_type_id === 3 ? 'Cuenta Vista' : 'Otro Tipo' }}</p>
              </v-col>
              <v-col cols="12" md="4">
                <v-label class="mb-1"><strong>Correo:</strong></v-label>
                <p>{{ account.bank_account_email }}</p>
              </v-col>
              <v-divider v-if="index < bank_account_users.length - 1" class="my-3"></v-divider>
            </v-row>
          </div>
          <div v-else>
            <v-alert type="warning" variant="outlined">
              No se encontraron cuentas bancarias registradas para este usuario.
            </v-alert>
          </div>
        </v-card-text>
      </v-card>

      <v-card variant="flat" rounded="lg">
        <v-card variant="outlined" rounded="lg">

          <v-card-text>
            <v-col cols="12" lg="12">
              <v-label class="mb-2"><strong>Total de todas las rendiciones: &nbsp;</strong> ${{ formatNumber(total_all_capitulations) }}</v-label>
            </v-col>
            <v-col cols="12" lg="12">
              <v-label class="mb-2"><strong>Total a pagar: &nbsp;</strong> ${{ formatNumber(total_to_pay) }}</v-label>
            </v-col>
            
            <v-divider></v-divider>
            <br><br>
            <v-row>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Fecha de Pago</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Fecha y Hora"
                  density="comfortable"
                  aria-label="client"
                  variant="outlined"
                  type="date"
                  hide-details
                  v-model="formData.payment_date"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Observación</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Ingresa la Observación"
                  variant="outlined"
                  density="comfortable"
                  aria-label="payment_number"
                  type="text"
                  hide-details
                  v-model="formData.payment_number"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Fotografía del Depósito</v-label>
                <v-file-input v-model="formData.file" label="Selecciona un archivo" accept=".jpg,.png,.pdf" outlined dense></v-file-input>
              </v-col>
            </v-row>
          </v-card-text>
          <v-col cols="12" class="text-end">
            <v-btn color="primary" rounded="md" variant="flat" class="me-4" @click="submitForm"> Pagar </v-btn>
            <v-btn color="error" rounded="md" variant="outlined" @click="getBack"><SvgSprite name="custom-close-circle-outline" style="width: 16px; height: 16px; margin-right: 8px;" />Cancelar </v-btn>
          </v-col>
        </v-card>
      </v-card>
      </template>
    </v-col>
  </v-row>
</template>

<style scoped>
/* Custom styles for the table or components if needed */
</style>


