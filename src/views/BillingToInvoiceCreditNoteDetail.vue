<script setup lang="ts">
import { ref, onMounted } from 'vue';
import axios from 'axios';
import { useRouter, useRoute } from 'vue-router';

const router = useRouter();
const route = useRoute();
const isLoading = ref(false);
const rol_id = ref(parseInt(localStorage.getItem('rolId') || '0'));

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

const page = ref({ title: 'Detalle Nota de Crédito' });
const breadcrumbs = ref([
  { title: 'Facturación', disabled: false, href: '#' },
  { title: 'Facturar', disabled: false, href: '#' },
  { title: 'Notas de Créditos', disabled: false, href: '/credit_notes' },
  { title: 'Detalle', disabled: true, href: '#' }
]);

const formData = ref({
  action: null as number | null,
  reason_id: null as number | null,
});

const actions = ref([
  { value: null, title: '- Seleccionar -' },
  { value: 1, title: 'Aceptar' },
  { value: 2, title: 'Rechazar' }
]);

const reasons = ref([
  { id: null, reason: '- Seleccionar -' },
  { id: 1, reason: 'Error en la emisión del documento' },
  { id: 2, reason: 'Cliente informa que se retira' },
  { id: 3, reason: 'Cliente en periodo de vacaciones o teletrabajo' },
  { id: 4, reason: 'Duplicidad en el cobro' },
  { id: 5, reason: 'Licencia médica' },
]);

const creditNoteDetail = ref({
  id: null,
  rut: '',
  customer: '',
  branch_office: '',
  folio: null,
  total: 0,
  added_date: '',
  status_id: null,
  reason_id: null,
  existing_credit_note: null,
  original_dte: {
    id: null,
    folio: null,
    dte_type_id: null,
    total: 0
  }
});

const alertMessage = ref('');
const successMessage = ref('');

// Función para formatear fecha
const formatDate = (dateString: string): string => {
  if (!dateString) return '';
  const date = new Date(dateString);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}-${month}-${year}`;
};

// Función para formatear números con puntos de miles
const formatNumber = (value: number): string => {
  if (!value) return '0';
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
};

const getCreditNoteDetail = async () => {
  isLoading.value = true;
  const accessToken = localStorage.getItem('accessToken');
  const creditNoteId = route.params.id;
  
  try {
    const response = await axios.get(`http://127.0.0.1:8000/api/customer_credit_notes/edit/${creditNoteId}`, {
      headers: { accept: 'application/json', Authorization: `Bearer ${accessToken}` }
    });
    creditNoteDetail.value = response.data.message;
    
    // Si viene reason_id del API, asignarlo automáticamente al formulario
    if (creditNoteDetail.value.reason_id) {
      formData.value.reason_id = creditNoteDetail.value.reason_id;
    }
  } catch (error: any) {
    console.error('Error al obtener el detalle de la nota de crédito:', error);
    if (error.response?.status === 401) {
      localStorage.removeItem('accessToken');
      window.location.reload();
    }
  } finally {
    isLoading.value = false;
  }
};

const processCreditNote = async () => {
  // Validación de razón (requerida para todos)
  if (!formData.value.reason_id) {
    alertMessage.value = 'Debe seleccionar una razón';
    return;
  }

  // Validación adicional para roles administrativos
  if ((rol_id.value == 1 || rol_id.value == 2) && !formData.value.action_id) {
    alertMessage.value = 'Debe seleccionar una acción';
    return;
  }

  isLoading.value = true;
  alertMessage.value = '';
  
  const accessToken = localStorage.getItem('accessToken');
  const creditNoteId = route.params.id;
  
  try {
    const payload = {
      id: parseInt(creditNoteId as string),
      reason_id: formData.value.reason_id,
      ...(formData.value.action_id && { action_id: formData.value.action_id })
    };

    const response = await axios.post(`http://127.0.0.1:8000/api/customer_tickets_bills/generate_credit_note`, payload, {
      headers: { accept: 'application/json', Authorization: `Bearer ${accessToken}` }
    });

    // Verificar el status de la respuesta
    if (response.data.message && response.data.message.status === 'error') {
      // Verificar si es el error específico de nota de crédito ya existente
      if (response.data.message.message && response.data.message.message.includes('already exists')) {
        alertMessage.value = 'La nota de crédito ya ha sido solicitada para este folio';
      } else {
        alertMessage.value = 'No se ha podido generar la nota de crédito';
      }
    } else if (response.data.message && response.data.message.status === 'success') {
      successMessage.value = 'Nota de crédito procesada exitosamente';
      
      // Redirigir después de 2 segundos solo si fue exitoso
      setTimeout(() => {
        if (rol_id.value == 4) {
          router.push('/created_subscriber_tickets_bills');
        } else {
          router.push('/credit_notes');
        }
      }, 2000);
    } else {
      // Fallback para respuestas inesperadas
      alertMessage.value = 'No se ha podido generar la nota de crédito';
    }

  } catch (error: any) {
    console.error('Error al procesar la nota de crédito:', error);
    alertMessage.value = 'No se ha podido generar la nota de crédito';
    if (error.response?.status === 401) {
      localStorage.removeItem('accessToken');
      window.location.reload();
    }
  } finally {
    isLoading.value = false;
  }
};

const goBack = () => {
  router.push('/credit_notes');
};

onMounted(() => {
  getCreditNoteDetail();
});
</script>

<template>
  <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs"></BaseBreadcrumb>

  <v-row>
    <v-alert v-if="alertMessage" type="error" class="mb-4">
      {{ alertMessage }}
    </v-alert>
    <v-alert v-if="successMessage" type="success" class="mb-4">
      {{ successMessage }}
    </v-alert>
    
    <v-col cols="12">
      <div v-if="isLoading" class="loader-overlay text-center">
        <img src="/assets/loader/loader.gif" alt="Cargando..." />
      </div>

      <v-card v-if="!isLoading" variant="outlined" elevation="1" class="bg-surface">
        <v-toolbar
          flat
          class="px-4 position-sticky stickyHeader bg-containerBg"
          rounded="md"
          color="inherit"
          density="comfortable"
        >
          <v-toolbar-title class="text-h5">Detalle de Nota de Crédito</v-toolbar-title>
        </v-toolbar>
        <v-divider></v-divider>

        <v-card-text class="pa-6">
          <!-- Información de la Nota de Crédito -->
          <v-row class="mb-6">
            <v-col cols="12" md="6">
              <v-card variant="outlined" class="pa-4">
                <h6 class="text-h6 mb-4">Información del Cliente</h6>
                <div class="mb-2">
                  <strong>RUT:</strong> {{ creditNoteDetail.rut }}
                </div>
                <div class="mb-2">
                  <strong>Cliente:</strong> {{ creditNoteDetail.customer }}
                </div>
                <div class="mb-2">
                  <strong>Sucursal:</strong> {{ creditNoteDetail.branch_office }}
                </div>
              </v-card>
            </v-col>
            
            <v-col cols="12" md="6">
              <v-card variant="outlined" class="pa-4">
                <h6 class="text-h6 mb-4">Detalle de la Nota</h6>
                <div class="mb-2">
                  <strong>Folio a Anular:</strong> {{ creditNoteDetail.original_dte?.folio || creditNoteDetail.folio || 'N/A' }}
                </div>
                <div class="mb-2">
                  <strong>Monto:</strong> ${{ formatNumber(Math.abs(creditNoteDetail.total)) }}
                </div>
                <div class="mb-2">
                  <strong>Fecha:</strong> {{ formatDate(creditNoteDetail.added_date) }}
                </div>
                <div v-if="creditNoteDetail.existing_credit_note" class="mb-2">
                  <strong>Estado:</strong> 
                  <v-chip color="warning" variant="flat" rounded="md" label size="small" class="ml-2">
                    Solicitada
                  </v-chip>
                </div>
              </v-card>
            </v-col>
          </v-row>

          <!-- Formulario de Acción -->
          <v-card variant="outlined" class="pa-4">
            <v-row>
              <v-col cols="12" md="6">
                <h6 class="text-h6 mb-4">¿Por qué quiere solicitar una nota de crédito?</h6>
                <v-label class="mb-2">Razón</v-label>
                <v-select
                  color="primary"
                  label="Seleccione una razón"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.reason_id"
                  :items="reasons"
                  item-title="reason"
                  item-value="id"
                ></v-select>
              </v-col>
              
              <!-- Acción al lado de la razón para Rol 1 y 2 -->
              <v-col v-if="rol_id == 1 || rol_id == 2" cols="12" md="6">
                <h6 class="text-h6 mb-4">¿Qué quiere hacer con la nota de crédito?</h6>
                <v-label class="mb-2">Acción</v-label>
                <v-select
                  color="primary"
                  label="Seleccione una acción"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.action_id"
                  :items="actions"
                  item-title="title"
                  item-value="value"
                ></v-select>
              </v-col>
              

            </v-row>

            <v-row class="mt-4">
              <v-col cols="12" class="text-end">
                <v-btn 
                  color="primary" 
                  rounded="md" 
                  variant="flat" 
                  class="me-4"
                  @click="processCreditNote"
                  :disabled="!formData.reason_id"
                >
                  {{ rol_id == 4 ? 'Solicitar' : 'Enviar' }}
                </v-btn>
                <v-btn 
                  color="error" 
                  rounded="md" 
                  variant="outlined" 
                  @click="goBack"
                >
                  <SvgSprite name="custom-close-circle-outline" style="width: 16px; height: 16px; margin-right: 8px;" />Cancelar
                </v-btn>
              </v-col>
            </v-row>
          </v-card>
        </v-card-text>
      </v-card>
    </v-col>
  </v-row>
</template>

<style scoped>
/* Custom styles for the table or components if needed */
</style>
