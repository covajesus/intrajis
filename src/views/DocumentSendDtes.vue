<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import axios from 'axios';

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';
import SvgSprite from '@/components/shared/SvgSprite.vue';

// Interfaces
interface DteResult {
  id: number;
  dte_id: number;
  folio: string;
  rut: string;
  status: string;
  message: string;
  customer_name: string;
  customer_phone: string;
  whatsapp_status: string;
}

interface SendResults {
  successful_sends: number;
  failed_sends: number;
  results: DteResult[];
}

const page = ref({ title: 'Enviar Dtes' });
const breadcrumbs = ref([
  { title: 'Facturar', disabled: false, href: '#' },
  { title: 'Enviar Dtes', disabled: true, href: '#' }
]);

const isLoading = ref(false);
const isSending = ref(false);
const dtesCount = ref(0); // Cantidad de Dtes
const alertMessage = ref('');
const sendResults = ref<SendResults | null>(null); // Resultados del envío
const showResults = ref(false); // Mostrar tabla de resultados
const currentProcessingDte = ref<{ id: number; rut: string; dte_type_id: number } | null>(null); // DTE siendo procesado
const processCompleted = ref(false); // Indica si el proceso terminó correctamente

// Datos de sucursales
const branchOffices = ref([]);
const selectedBranchOffice = ref(null);
const loadingBranches = ref(false);

// Tipos de documento
const documentTypes = ref([
  { value: 33, text: 'Factura Electrónica (33)' },
  { value: 39, text: 'Boleta Electrónica (39)' },
  { value: 61, text: 'Nota de Crédito (61)' }
]);
const selectedDocumentType = ref(null);


const sendMassiveDtes = async () => {
  isSending.value = true;
  alertMessage.value = '';
  showResults.value = false;
  processCompleted.value = false;
  sendResults.value = { successful_sends: 0, failed_sends: 0, results: [] };
  
  try {
    // Crear conexión de Server-Sent Events con branch_office_id y tipo de documento
    // Si no hay sucursal seleccionada, usar "0" para todas las sucursales
    const branchId = selectedBranchOffice.value || '0';
    let url = `http://127.0.0.1:8000/api/dtes/send_massive_dtes_stream/${branchId}`;
    
    // Agregar tipo de documento a la ruta si está seleccionado
    if (selectedDocumentType.value) {
      url += `/${selectedDocumentType.value}`;
    }
    
    console.log('Enviando DTEs con URL:', url); // Para debug
    
    const eventSource = new EventSource(url);
    
    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        
        switch (data.type) {
          case 'init':
            // Información inicial del proceso
            dtesCount.value = data.total_dtes;
            alertMessage.value = data.message;
            showResults.value = true;
            break;
            
          case 'progress':
            // Guardar información del DTE en proceso para usar en el resultado
            if (data.processing_dte) {
              currentProcessingDte.value = {
                id: data.processing_dte.id,
                rut: data.processing_dte.rut,
                dte_type_id: data.processing_dte.dte_type_id
              };
            }
            break;
            
          case 'dte_result': {
            // Agregar resultado individual a la lista
            if (!sendResults.value.results) {
              sendResults.value.results = [];
            }
            
            // Procesar el estado de WhatsApp desde la respuesta
            let whatsappStatus = 'Sin respuesta';
            
            // Verificar si existe whatsapp_response
            if (data.whatsapp_response && 
                data.whatsapp_response.response && 
                data.whatsapp_response.response.messages && 
                data.whatsapp_response.response.messages.length > 0) {
              
              const messageStatus = data.whatsapp_response.response.messages[0].message_status;
              
              if (messageStatus === 'accepted') {
                whatsappStatus = 'Aceptado';
              } else {
                whatsappStatus = `Estado: ${messageStatus}`;
              }
            } else if (data.whatsapp_status === 'success' || data.status === 'success') {
              whatsappStatus = 'Enviado';
            }

            const result = {
              id: data.dte_id,
              dte_id: data.dte_id,
              folio: data.folio || currentProcessingDte.value?.id || 'N/A',
              rut: data.rut || currentProcessingDte.value?.rut || 'N/A',
              status: data.status,
              message: data.message,
              customer_name: data.customer_name || 'N/A',
              customer_phone: data.customer_phone || 'N/A',
              whatsapp_status: whatsappStatus
            };
            
            sendResults.value.results.push(result);
            
            // Actualizar contadores
            if (data.status === 'success') {
              sendResults.value.successful_sends++;
            } else {
              sendResults.value.failed_sends++;
            }
            break;
          }
            
          case 'complete':
            // Proceso completado
            processCompleted.value = true;
            sendResults.value.successful_sends = data.successful_sends;
            sendResults.value.failed_sends = data.failed_sends;
            alertMessage.value = data.message;
            
            // Cerrar conexión y refrescar inmediatamente
            if (eventSource.readyState !== EventSource.CLOSED) {
              eventSource.close();
            }
            isSending.value = false;
            
            // Refrescar datos inmediatamente después de completar
            refreshDataAfterSend();
            break;
            
          case 'error':
            // Error en el proceso
            alertMessage.value = data.message;
            eventSource.close();
            isSending.value = false;
            break;
        }
      } catch (parseError) {
        console.error('Error parsing SSE data:', parseError);
      }
    };
    
    eventSource.onerror = () => {
      console.log('SSE connection closed by server');
      
      // Solo mostrar error si el proceso no se completó correctamente
      if (!processCompleted.value) {
        alertMessage.value = 'Error al conectar con el servidor de streaming';
      }
      
      // Asegurar que se cierre todo correctamente
      setTimeout(() => {
        if (eventSource.readyState !== EventSource.CLOSED) {
          eventSource.close();
        }
        isSending.value = false;
      }, 100);
    };
    
  } catch (error) {
    console.error('Error al enviar Dtes:', error);
    alertMessage.value = 'Error al enviar Dtes. Intente nuevamente.';
    isSending.value = false;
  }
};

const getBranchOffices = async () => {
  const token = localStorage.getItem('accessToken');
  loadingBranches.value = true;
  
  try {
    const response = await axios.get('http://127.0.0.1:8000/api/branch_offices/', {
      headers: { accept: 'application/json', Authorization: `Bearer ${token}` }
    });
    
    branchOffices.value = response.data.message;
    
    // No modificar selectedBranchOffice aquí para permitir restauración desde otros lugares
  } catch (error: unknown) {
    console.error('Error al obtener las sucursales:', error);
    branchOffices.value = [];

    // Verificar si el error es un 401
    if (error && typeof error === 'object' && 'response' in error) {
      const axiosError = error as { response?: { status?: number } };
      if (axiosError.response?.status === 401) {
        // Eliminar el token almacenado y redirigir a inicio de sesión
        localStorage.removeItem('accessToken');
        window.location.reload();
      }
    }
  } finally {
    loadingBranches.value = false;
  }
};

const getDtesCount = async () => {
  isLoading.value = true;
  
  try {
    // Si no hay sucursal seleccionada, usar "0" para obtener el total de todas las sucursales
    const branchId = selectedBranchOffice.value || '0';
    let url = `http://127.0.0.1:8000/api/dtes/total_dtes_to_be_sent/${branchId}`;
    
    // Agregar tipo de documento a la ruta si está seleccionado
    if (selectedDocumentType.value) {
      url += `/${selectedDocumentType.value}`;
    }
    
    console.log('Obteniendo cantidad DTEs con URL:', url); // Para debug
    
    const response = await axios.get(url, {
      headers: { accept: 'application/json' }
    });

    if (response.data.status === 'success') {
      dtesCount.value = Number(response.data.quantity) || 0;
    } else {
      console.error('Error en la respuesta del servidor:', response.data.message);
      dtesCount.value = 0;
    }
  } catch (error) {
    console.error('Error al obtener cantidad de Dtes:', error);
    dtesCount.value = 0;
  } finally {
    isLoading.value = false;
    // Asegurar que dtesCount siempre sea un número válido
    if (typeof dtesCount.value !== 'number' || isNaN(dtesCount.value)) {
      dtesCount.value = 0;
    }
  }
};

const refreshDataAfterSend = async () => {
  try {
    console.log('Iniciando refresco de datos...');
    
    // Limpiar las selecciones primero para forzar reactividad
    selectedBranchOffice.value = null;
    selectedDocumentType.value = null;
    
    console.log('Selecciones limpiadas');
    
    // Recargar sucursales
    await getBranchOffices();
    console.log('Sucursales recargadas:', branchOffices.value.length);
    
    // Resetear contador a 0
    dtesCount.value = 0;
    
    console.log('Refresco completado - selecciones reseteadas');
  } catch (error) {
    console.error('Error al refrescar datos después del envío:', error);
  }
};



const getStatusColor = (status: string) => {
  switch (status) {
    case 'success':
      return 'success';
    case 'duplicate_error':
      return 'warning';
    default:
      return 'error';
  }
};

const getStatusText = (status: string) => {
  switch (status) {
    case 'success':
      return 'Exitoso';
    case 'duplicate_error':
      return 'Duplicado';
    default:
      return 'Fallido';
  }
};



const getAlertType = (message: string) => {
  if (message.includes('Iniciando envío') || message.includes('Iniciando env')) {
    return 'info'; // Color azul para mensajes de inicio
  } else if (message.includes('completado')) {
    return 'success'; // Verde para completado
  } else if (message.includes('exitosamente')) {
    return 'success'; // Verde para éxito
  } else if (message.includes('Error')) {
    return 'error'; // Rojo para errores
  } else {
    return 'info'; // Azul por defecto
  }
};

const onBranchOfficeChange = () => {
  // Limpiar resultados anteriores al cambiar de sucursal
  showResults.value = false;
  sendResults.value = null;
  alertMessage.value = '';
  dtesCount.value = 0;
  
  // Obtener nueva cantidad de DTEs para la sucursal seleccionada
  getDtesCount();
};

const onDocumentTypeChange = () => {
  // Limpiar resultados anteriores al cambiar tipo de documento
  showResults.value = false;
  sendResults.value = null;
  alertMessage.value = '';
  dtesCount.value = 0;
  
  // Obtener nueva cantidad de DTEs (ahora funciona con o sin sucursal seleccionada)
  getDtesCount();
};

onMounted(async () => {
  await getBranchOffices();
  // Obtener cantidad inicial (funciona con o sin sucursal seleccionada)
  getDtesCount();
});

onUnmounted(() => {
  // No necesitamos limpiar polling ya que usamos SSE
});
</script>

<template>
  <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs" />
  
  <v-row>
    <v-alert v-if="alertMessage" :type="getAlertType(alertMessage)">
      {{ alertMessage }}
    </v-alert>
    
    <v-col cols="12">
      <div v-if="isLoading" class="loader-overlay text-center">
        <img src="/assets/loader/loader.gif" alt="Cargando..." />
      </div>

      <v-card v-if="isLoading == false" variant="flat" rounded="lg">
        <v-card variant="outlined" rounded="lg">
          <div class="pa-5">
            <h5 class="text-subtitle-1 mb-0">Información de Envío</h5>
          </div>

          <v-divider></v-divider>
          <v-card-text class="pa-6">
            <!-- Selector de Sucursal -->
            <v-row class="mb-4">
              <v-col cols="12" lg="4">
                <v-select
                  color="primary"
                  label="- Todas las sucursales -"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="selectedBranchOffice"
                  :items="branchOffices"
                  item-title="branch_office"  
                  item-value="id"
                  :loading="loadingBranches"
                  @update:model-value="onBranchOfficeChange"
                >
                </v-select>
              </v-col>
              <v-col cols="12" lg="4">
                <v-select
                  color="primary"
                  label="- Tipo de Documento -"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="selectedDocumentType"
                  :items="documentTypes"
                  item-title="text"  
                  item-value="value"
                  @update:model-value="onDocumentTypeChange"
                >
                </v-select>
              </v-col>
            </v-row>
            
            <v-row align="center" class="mb-4">
              <v-col cols="12" md="6">
                <div class="d-flex align-center">
                  <h3 class="text-h6 mr-4">Cantidad de Dtes a Enviar:</h3>
                  <span class="text-h5 font-weight-bold">
                    {{ (dtesCount || 0).toLocaleString() }}
                  </span>
                </div>
              </v-col>
              
              <v-col cols="12" md="6" class="text-end">
                <v-btn
                  color="success"
                  rounded="md"
                  variant="flat"
                  size="large"
                  @click="sendMassiveDtes"
                  :disabled="isSending || dtesCount === 0"
                  :loading="isSending"
                >
                  <SvgSprite name="custom-send-outline" style="width: 18px; height: 18px; margin-right: 8px;" />
                  {{ isSending ? 'Enviando...' : 'Enviar' }}
                </v-btn>
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>
      </v-card>

      <!-- Tabla de Resultados -->
      <v-card v-if="showResults && sendResults" variant="outlined" elevation="0" class="bg-surface mt-8">
        <v-toolbar
          flat
          class="px-2 position-sticky stickyHeader bg-containerBg"
          rounded="md"
          color="inherit"
          density="comfortable"
          style="border-bottom-left-radius: 0 !important; border-bottom-right-radius: 0 !important"
        >
          <v-toolbar-title class="text-h5">Resultados del Envío</v-toolbar-title>
          <template v-slot:append>
            <div class="d-flex align-center">
              <v-chip color="success" class="me-2" size="small">
                Exitosos: {{ sendResults.successful_sends }}
              </v-chip>
              <v-chip color="error" size="small">
                Fallidos: {{ sendResults.failed_sends }}
              </v-chip>
            </div>
          </template>
        </v-toolbar>
        <v-divider></v-divider>
        <v-table class="bordered-table rounded-0" hover>
          <thead class="bg-containerBg">
            <tr>
              <th class="text-start text-uppercase text-caption font-weight-bold">Id</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">RUT</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Cliente</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Teléfono</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Estado</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">WhatsApp</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Mensaje</th>
            </tr>
          </thead>
            <tbody>
              <tr v-for="result in sendResults.results" :key="result.id">
                <td style="font-size:10px !important;">{{ result.id }}</td>
                <td style="font-size:10px !important;">{{ result.rut }}</td>
                <td style="font-size:10px !important;">{{ result.customer_name }}</td>
                <td style="font-size:10px !important;">{{ result.customer_phone }}</td>
                <td style="font-size:10px !important;">
                  <v-chip 
                    :color="getStatusColor(result.status)"
                    size="small"
                    variant="flat"
                  >
                    {{ getStatusText(result.status) }}
                  </v-chip>
                </td>
                <td style="font-size:10px !important;">
                  <v-chip 
                    v-if="result.whatsapp_status && result.whatsapp_status !== 'Sin respuesta'"
                    :color="result.whatsapp_status === 'Aceptado' ? 'success' : 'warning'"
                    size="small"
                    variant="tonal"
                  >
                    {{ result.whatsapp_status }}
                  </v-chip>
                  <span v-else class="text-muted">{{ result.whatsapp_status || 'Sin respuesta' }}</span>
                </td>
                <td style="font-size:10px !important;">
                  <span v-if="result.message && result.status !== 'success'" class="text-caption">
                    {{ result.message }}
                  </span>
                  <span v-else class="text-muted">-</span>
                </td>
              </tr>
            </tbody>
          </v-table>
      </v-card>
    </v-col>
  </v-row>
</template>

<style scoped>
.text-muted {
  color: rgba(0, 0, 0, 0.6);
}
</style>
