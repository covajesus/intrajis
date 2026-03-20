<script setup lang="ts">
import { ref, onMounted } from 'vue';
import axios from '@/utils/axios';
import { useRouter } from 'vue-router';
import SvgSprite from '@/components/shared/SvgSprite.vue';

const router = useRouter(); // Inicializa el router

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';
const isLoading = ref(false);

const page = ref({ title: 'Crear Cartola Transbank' });
const breadcrumbs = ref([
  { title: 'Documentos', disabled: false, href: '#' },
  { title: 'Crear Cartola Transbank', disabled: true, href: '#' }
]);

const formData = ref({
  period: '',
  file: null as File | null
});

const alertMessage = ref('');
const successMessage = ref('');
const uploadProgress = ref(0);
const showProgress = ref(false);
const currentProgressMessage = ref('');

const onFileChange = (event: Event) => {
  const input = event.target as HTMLInputElement;
  formData.value.file = input?.files ? input.files[0] : null;
};

const submitForm = async () => {
  isLoading.value = true;
  showProgress.value = true;
  uploadProgress.value = 0;
  alertMessage.value = '';
  successMessage.value = '';
  currentProgressMessage.value = 'Preparando subida...';
  
  if (!formData.value.period || !formData.value.file) {
    alertMessage.value = 'Todos los campos son obligatorios.';
    isLoading.value = false;
    showProgress.value = false;
    return;
  }

  const fd = new FormData();
  fd.append('period', formData.value.period);
  if (formData.value.file) {
    fd.append('support', formData.value.file);
  }

  try {
    const accessToken = localStorage.getItem('accessToken');
    
    // Usar el nuevo endpoint con progreso
    const response = await axios.post('http://127.0.0.1:8000/api/transbank_statements/store_with_progress', fd, {
      headers: { 
        'Content-Type': 'multipart/form-data',
        'Authorization': `Bearer ${accessToken}`
      },
      onUploadProgress: (progressEvent) => {
        if (progressEvent.total) {
          // Solo mostrar progreso de subida hasta 15% para dejar espacio al procesamiento
          const uploadPercent = Math.round((progressEvent.loaded * 15) / progressEvent.total);
          uploadProgress.value = uploadPercent;
          currentProgressMessage.value = 'Subiendo archivo...';
        }
      }
    });

    // Procesar el progress_log del backend para mostrar el progreso completo
    if (response.data && response.data.progress_log) {
      const progressLog = response.data.progress_log;
      
      // Mostrar el progreso de manera fluida con timing controlado
      for (let i = 0; i < progressLog.length; i++) {
        const logEntry = progressLog[i];
        uploadProgress.value = Math.max(uploadProgress.value, logEntry.progress);
        currentProgressMessage.value = logEntry.message;
        
        // Pausa variable según el tipo de mensaje
        let delay = 100; // Por defecto 100ms
        if (logEntry.message.includes('Preparando') || logEntry.message.includes('Descargando')) {
          delay = 300; // Más tiempo para mensajes importantes
        } else if (logEntry.message.includes('Procesando') && logEntry.message.includes('transacciones')) {
          delay = 150; // Tiempo medio para procesamiento
        }
        
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }

    // Verificar que la respuesta sea exitosa
    if (response.data && (response.data.status === 'completed' || response.data.message)) {
      uploadProgress.value = 100;
      currentProgressMessage.value = 'Procesamiento completado exitosamente';
      successMessage.value = response.data.message || 'Cartola procesada exitosamente';
      localStorage.setItem('create_transbank_statement_status', '1');
      
      // Mostrar mensaje de redirección
      setTimeout(() => {
        currentProgressMessage.value = 'Redirigiendo a la lista de cartolas...';
      }, 1000);
      
      // Redireccionar a la lista de cartolas Transbank
      setTimeout(() => {
        router.push('/transbank_statements');
      }, 2500); // 2.5 segundos de delay total
    }
  } catch (error: unknown) {
    console.error('Error al guardar la cartola:', error);
    
    // Manejo específico de errores de autenticación
    if (error && typeof error === 'object' && 'response' in error) {
      const axiosError = error as { response?: { status?: number; data?: { detail?: string } } };
      if (axiosError.response?.status === 401) {
        localStorage.removeItem('accessToken');
        window.location.reload();
      } else {
        const errorMessage = axiosError.response?.data?.detail || 'Error al procesar la cartola';
        alertMessage.value = errorMessage;
      }
    } else {
      alertMessage.value = 'Error al procesar la cartola';
    }
  } finally {
    isLoading.value = false;
    // Mantener la barra visible por un momento más si fue exitoso
    if (!alertMessage.value) {
      setTimeout(() => {
        showProgress.value = false;
        uploadProgress.value = 0;
        currentProgressMessage.value = '';
      }, 3500);
    } else {
      showProgress.value = false;
      uploadProgress.value = 0;
      currentProgressMessage.value = '';
    }
  }
};

const getBack = () => {
  router.push('/transbank_statements');
};
</script>

<template>
  <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs" />
  <v-row>
    <v-alert v-if="alertMessage" type="error">
      {{ alertMessage }}
    </v-alert>
    <v-alert v-if="successMessage" type="success">
      {{ successMessage }}
    </v-alert>
    <v-col cols="12" md="12">
      <div v-if="isLoading" class="loader-overlay text-center">
        <img src="/assets/loader/loader.gif" alt="Cargando..." />
        <div v-if="showProgress" class="mt-4" style="max-width: 600px; margin: 0 auto;">
          <v-progress-linear
            v-model="uploadProgress"
            :color="uploadProgress === 100 ? 'success' : 'primary'"
            height="24"
            rounded
            striped
          >
            <template v-slot:default="{ value }">
              <strong style="color: white; text-shadow: 1px 1px 2px rgba(0,0,0,0.7);">{{ Math.ceil(value) }}%</strong>
            </template>
          </v-progress-linear>
          <div class="mt-3 pa-3 bg-grey-lighten-4 rounded text-center">
            <p class="text-body-1 mb-0" style="color: #2c3e50; font-weight: 500;">
              {{ currentProgressMessage || 'Iniciando procesamiento...' }}
            </p>
          </div>
        </div>
      </div>
      <v-card v-if="isLoading == false" variant="flat" rounded="lg">
        <v-card variant="outlined" rounded="lg">
          <div class="pa-5">
            <h5 class="text-subtitle-1 mb-0">Datos</h5>
          </div>

          <v-divider></v-divider>
          <v-card-text>
            <v-row>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Periodo</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Periodo"
                  density="comfortable"
                  aria-label="period"
                  variant="outlined"
                  type="month"
                  hide-details
                  v-model="formData.period"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Subir Archivo</v-label>
                <v-file-input 
                  v-model="formData.file" 
                  label="Selecciona un archivo" 
                  accept=".dat" 
                  outlined 
                  dense
                  @change="onFileChange"
                >
                </v-file-input>
              </v-col>
            </v-row>
          </v-card-text>
          <v-col cols="12" class="text-end">
            <v-btn color="primary" rounded="md" variant="flat" class="me-4" @click="submitForm">
              <SvgSprite name="custom-square-check-outline" style="width: 16px; height: 16px; margin-right: 8px;" />
              Guardar
            </v-btn>

            <v-btn color="error" rounded="md" variant="outlined" @click="getBack"><SvgSprite name="custom-close-circle-outline" style="width: 16px; height: 16px; margin-right: 8px;" />Cancelar </v-btn>
          </v-col>
        </v-card>
      </v-card>
    </v-col>
  </v-row>
</template>


