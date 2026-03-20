<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

const router = useRouter();

import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';
import SvgSprite from '@/components/shared/SvgSprite.vue';

const page = ref({ title: 'Descarga Carga Manual' });
const breadcrumbs = ref([
  { title: 'Facturación', disabled: false, href: '#' },
  { title: 'CAF', disabled: false, href: '#' },
  { title: 'Boletas', disabled: false, href: '/caf_machine_tickets' },
  { title: 'Descarga Carga Manual', disabled: true, href: '#' }
]);

// Interfaces
interface BranchOffice {
  id: number;
  branch_office: string;
  address: string;
  status_id: number;
  visibility_id: number;
}

interface Cashier {
  id: number;
  cashier: string;
  branch_office_id: number;
  getaway_machine_id: number | null;
  rustdesk: string | null;
  visibility_status_id: number | null;
  available_folios: number | null;
  updated_date: string | null;
  folio_segment_id: number;
  anydesk: string | null;
  transbank_status_id: number | null;
  added_date: string | null;
}

const formData = ref({
  branch_office_id: null as number | null,
  cashier_id: null as number | null,
  quantity: null as number | null,
});

const branch_offices = ref<BranchOffice[]>([]);
const cashiers = ref<Cashier[]>([]);
const alertMessage = ref('');
const alertType = ref<'error' | 'success'>('error');
const isLoading = ref(false);

const getBranchOffices = async () => {
  try {
    const accessToken = localStorage.getItem('accessToken');
    
    const response = await axios.get('http://127.0.0.1:8000/api/branch_offices/', {
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${accessToken}`
      }
    });

    branch_offices.value = response.data.message;
  } catch (error: unknown) {
    console.error('Error al obtener las sucursales:', error);

    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    }
  }
};

const getCashiers = async () => {
  if (!formData.value.branch_office_id) {
    cashiers.value = [];
    formData.value.cashier_id = null;
    return;
  }

  try {
    const accessToken = localStorage.getItem('accessToken');
    
    const response = await axios.get(`http://127.0.0.1:8000/api/cashiers/${formData.value.branch_office_id}`, {
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${accessToken}`
      }
    });

    cashiers.value = response.data.message;
  } catch (error: unknown) {
    console.error('Error al obtener las cajas:', error);
    cashiers.value = [];

    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    }
  }
};

const submitForm = async () => {
  const accessToken = localStorage.getItem('accessToken');
  alertMessage.value = '';

  if (!formData.value.branch_office_id || !formData.value.cashier_id || !formData.value.quantity) {
    alertMessage.value = 'Todos los campos son obligatorios.';
    alertType.value = 'error';
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  if (formData.value.quantity <= 0) {
    alertMessage.value = 'La cantidad debe ser mayor a 0.';
    alertType.value = 'error';
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  isLoading.value = true;

  try {
    const response = await axios.post('http://127.0.0.1:8000/api/cafs/manual', {
      branch_office_id: formData.value.branch_office_id,
      cashier_id: formData.value.cashier_id,
      quantity: formData.value.quantity
    }, {
      headers: { 
        accept: 'application/json', 
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      responseType: 'blob' // Importante para manejar archivos
    });

    // Crear un blob con el contenido del archivo
    const blob = new Blob([response.data], { type: 'application/sql' });
    
    // Obtener el nombre del archivo desde los headers de respuesta
    const contentDisposition = response.headers['content-disposition'];
    let filename = 'caf_manual_' + formData.value.branch_office_id + '_' + formData.value.cashier_id + '.sql'; // Nombre por defecto

    if (contentDisposition) {
      const match = contentDisposition.match(/filename="?([^"]+)"?/);
      if (match) {
        filename = match[1];
      }
    }
    
    // Crear enlace temporal para descargar el archivo
    const link = document.createElement('a');
    const url = window.URL.createObjectURL(blob);
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    
    // Limpiar
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);

    // Mostrar mensaje de éxito
    alertMessage.value = 'CAF manual creado y descargado exitosamente.';
    alertType.value = 'success';
    
    // Limpiar formulario
    formData.value = {
      branch_office_id: null,
      cashier_id: null,
      quantity: null,
    };
    
    // Scroll hacia arriba para mostrar el mensaje de éxito
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
    
    // Opcional: Redirigir de vuelta a la lista después de un momento
    setTimeout(() => {
      router.push('/caf_machine_tickets');
    }, 3000);
    
  } catch (error: unknown) {
    console.error('Error al procesar la descarga manual:', error);
    
    // Manejar diferentes tipos de errores de Axios
    if (error && typeof error === 'object' && 'response' in error) {
      const axiosError = error as { response?: { data?: { detail?: string }, status?: number } };
      
      if (axiosError.response?.data?.detail) {
        // Extraer el mensaje específico del backend
        let errorMessage = axiosError.response.data.detail;
        console.log('Error original del backend:', errorMessage);
        
        // Si el mensaje contiene el patrón "Error creating manual CAF:", extraer solo la parte del error
        if (errorMessage.includes('Error creating manual CAF:')) {
          // Buscar la última parte después del último ": "
          const lastColonIndex = errorMessage.lastIndexOf(': ');
          if (lastColonIndex !== -1) {
            errorMessage = errorMessage.substring(lastColonIndex + 2);
          }
        }
        
        console.log('Error procesado para mostrar:', errorMessage);
        alertMessage.value = errorMessage;
        
        // Hacer scroll hacia arriba para mostrar el alert
        window.scrollTo({
          top: 0,
          behavior: 'smooth'
        });
      } else {
        // Para otros códigos de error, intentar extraer el mensaje del backend también
        console.log('Error response status:', axiosError.response?.status);
        console.log('Error response data:', axiosError.response?.data);
        
        // Intentar obtener el mensaje de error desde la ubicación del backend
        let errorMessage = '';
        
        if (axiosError.response?.data?.detail) {
          errorMessage = axiosError.response.data.detail;
        }
        
        // Si encontramos un mensaje, procesarlo igual que antes
        if (errorMessage) {
          if (errorMessage.includes('Error creating manual CAF:')) {
            const lastColonIndex = errorMessage.lastIndexOf(': ');
            if (lastColonIndex !== -1) {
              errorMessage = errorMessage.substring(lastColonIndex + 2);
            }
          }
          alertMessage.value = errorMessage;
        } else {
          // Mensajes por defecto según status code
          if (axiosError.response?.status === 400) {
            alertMessage.value = 'Solicitud inválida. Verifique los datos ingresados.';
          } else if (axiosError.response?.status === 500) {
            alertMessage.value = 'Error interno del servidor. Contacte al administrador.';
          } else {
            alertMessage.value = 'Error al procesar la descarga manual. Por favor, inténtalo de nuevo.';
          }
        }
      }
    } else {
      alertMessage.value = 'Error de conexión. Por favor, verifique su conexión a internet.';
    }
    
    alertType.value = 'error';
    
    // Hacer scroll hacia arriba para mostrar el alert de error
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  } finally {
    isLoading.value = false;
  }
};

const getBack = () => {
  router.push('/caf_machine_tickets');
};

// Watch para filtrar cajas cuando cambie la sucursal
watch(() => formData.value.branch_office_id, () => {
  getCashiers();
});

onMounted(() => {
  getBranchOffices();
});
</script>

<template>
  <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs" />
  <v-row>
    <v-col cols="12" v-if="alertMessage">
      <v-alert 
        :type="alertType" 
        variant="tonal" 
        prominent
        border="start"
        class="mb-4"
      >
        {{ alertMessage }}
      </v-alert>
    </v-col>
    <v-col cols="12" md="12">
      <div v-if="isLoading" class="loader-overlay text-center">
        <img src="/assets/loader/loader.gif" alt="Cargando..." />
      </div>
      
      <v-card v-if="isLoading == false" variant="flat" rounded="lg">
        <v-card variant="outlined" rounded="lg">
          <div class="pa-5">
            <h5 class="text-subtitle-1 mb-0">Datos de Descarga Manual</h5>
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
                  item-value="id"
                  :disabled="isLoading"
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
                  v-model="formData.cashier_id"
                  :items="cashiers"
                  item-title="cashier"
                  item-value="id"
                  :disabled="!formData.branch_office_id || isLoading"
                >
                </v-select>
              </v-col>
              
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Cantidad</v-label>
                <v-text-field
                  color="primary"
                  label="Ingrese la cantidad"
                  density="comfortable"
                  variant="outlined"
                  type="number"
                  min="1"
                  max="1000"
                  hide-details="auto"
                  v-model="formData.quantity"
                  :disabled="isLoading"
                  :rules="[
                    v => !!v || 'La cantidad es requerida',
                    v => v > 0 || 'La cantidad debe ser mayor a 0',
                    v => v <= 5000 || 'La cantidad no puede ser mayor a 5000'
                  ]"
                >
                </v-text-field>
              </v-col>
            </v-row>
          </v-card-text>
          
          <v-col cols="12" class="text-end">
            <v-btn 
              color="primary" 
              rounded="md" 
              variant="flat" 
              class="me-4" 
              @click="submitForm"
              :loading="isLoading"
              :disabled="isLoading"
              size="large"
            > 
              <SvgSprite v-if="!isLoading" name="custom-refresh-2" style="width: 16px; height: 16px; margin-right: 8px;" />
              Procesar
            </v-btn>
            <v-btn 
              color="error" 
              rounded="md" 
              variant="outlined" 
              @click="getBack"
              :disabled="isLoading"
              size="large"
            >
              <SvgSprite name="custom-close-circle-outline" style="width: 16px; height: 16px; margin-right: 8px;" />
              Cancelar 
            </v-btn>
          </v-col>
        </v-card>
      </v-card>
    </v-col>
  </v-row>
</template>

<style scoped>
.loader-overlay {
  margin-top: 100px;
}
</style>
