<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import SvgSprite from '@/components/shared/SvgSprite.vue'

const router = useRouter()

// Estado reactivo
const selectedFile = ref<File[]>([])
const fileInfo = ref<File | null>(null)
const loading = ref(false)

// Computed para validar si el archivo es válido
const isFileValid = computed(() => {
  return selectedFile.value && selectedFile.value.length > 0 && 
         selectedFile.value[0].name.toLowerCase().endsWith('.xlsx') &&
         selectedFile.value[0].size <= 10 * 1024 * 1024
})

// Reglas de validación para el archivo
const fileRules = [
  (files: File[]) => {
    if (!files || files.length === 0) return 'Debe seleccionar un archivo'
    const file = files[0]
    if (!file.name.toLowerCase().endsWith('.xlsx')) {
      return 'El archivo debe tener extensión .xlsx'
    }
    if (file.size > 10 * 1024 * 1024) { // 10MB máximo
      return 'El archivo no debe superar los 10MB'
    }
    return true
  }
]

// Función para manejar el cambio de archivo
const onFileChange = () => {
  if (selectedFile.value && selectedFile.value.length > 0) {
    fileInfo.value = selectedFile.value[0]
  } else {
    fileInfo.value = null
  }
}

// Función para formatear el tamaño del archivo
const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

// Función para enviar el archivo
const submitFile = async () => {
  if (!selectedFile.value || selectedFile.value.length === 0) {
    return
  }

  loading.value = true

  try {
    const formData = new FormData()
    formData.append('file', selectedFile.value[0])

    const accessToken = localStorage.getItem('accessToken')
    
    await axios.post('http://127.0.0.1:8000/api/movements/massive_upload', formData, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'multipart/form-data'
      }
    })

    // Guardar estado de éxito y redirigir
    localStorage.setItem('massive_movement_upload_status', '1')
    router.push('/inventory/movements')
    
  } catch (error: unknown) {
    loading.value = false
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken')
      window.location.reload()
    } else {
      console.error('Error al cargar el archivo:', error)
      // Aquí podrías mostrar un mensaje de error al usuario
    }
  }
}

// Función para volver atrás
const getBack = () => {
  router.push('/inventory/movements')
}
</script>

<template>
  <v-row>
    <v-col cols="12">
      <v-card elevation="10" class="withbg">
        <v-card-item>
          <div class="d-sm-flex align-center justify-space-between">
            <div>
              <v-card-title class="text-h5 text-grey-800">Carga Masiva de Movimientos</v-card-title>
              <v-card-subtitle class="text-medium-emphasis">
                Sube un archivo Excel (.xlsx) con los movimientos de inventario
              </v-card-subtitle>
            </div>
          </div>
        </v-card-item>
        <v-divider></v-divider>
        
        <v-card-text class="pa-5">
          <!-- Información sobre el formato del archivo -->
          <v-row class="mb-6">
            <v-col cols="12">
              <v-alert
                type="info"
                variant="tonal"
                density="comfortable"
                class="mb-4"
              >
                <div class="text-subtitle-2 mb-2">Formato del archivo Excel requerido:</div>
                <ul class="text-body-2">
                  <li>Extensión: .xlsx</li>
                  <li>Columnas requeridas: Tipo, Sucursal, Producto, Cantidad, Costo</li>
                  <li>La primera fila debe contener los encabezados</li>
                  <li>Para movimientos de "Salida", incluir columna "Alerta"</li>
                </ul>
              </v-alert>
            </v-col>
          </v-row>

          <!-- Input para cargar archivo -->
          <v-row class="mb-6">
            <v-col cols="12" md="8">
              <v-label class="mb-2">Archivo Excel (.xlsx) *</v-label>
              <v-file-input
                v-model="selectedFile"
                accept=".xlsx"
                color="primary"
                label="Seleccione archivo Excel"
                density="comfortable"
                variant="outlined"
                prepend-icon=""
                prepend-inner-icon="mdi-file-excel"
                show-size
                :rules="fileRules"
                @change="onFileChange"
              ></v-file-input>
            </v-col>
          </v-row>

          <!-- Información del archivo seleccionado -->
          <v-row v-if="fileInfo" class="mb-6">
            <v-col cols="12">
              <v-card variant="outlined" color="primary">
                <v-card-text class="py-3">
                  <div class="d-flex align-center">
                    <v-icon color="primary" class="me-3">mdi-file-excel</v-icon>
                    <div>
                      <div class="text-subtitle-2">{{ fileInfo.name }}</div>
                      <div class="text-caption text-medium-emphasis">
                        Tamaño: {{ formatFileSize(fileInfo.size) }}
                      </div>
                    </div>
                  </div>
                </v-card-text>
              </v-card>
            </v-col>
          </v-row>

          <!-- Loading state -->
          <v-row v-if="loading" class="mb-6">
            <v-col cols="12" class="text-center">
              <v-progress-circular
                indeterminate
                color="primary"
                size="40"
                class="me-3"
              ></v-progress-circular>
              <span class="text-subtitle-1">Procesando archivo...</span>
            </v-col>
          </v-row>

          <!-- Botones de Acción -->
          <v-row class="mt-6">
            <v-col cols="12" class="text-end">
              <v-btn 
                color="primary" 
                rounded="md" 
                variant="flat" 
                class="me-4" 
                @click="submitFile"
                :disabled="!isFileValid || loading"
                :loading="loading"
              >
                <SvgSprite name="custom-upload-outline" style="width: 16px; height: 16px; margin-right: 8px;" />
                Cargar Archivo
              </v-btn>

              <v-btn color="error" rounded="md" variant="outlined" @click="getBack">
                <SvgSprite name="custom-close-circle-outline" style="width: 16px; height: 16px; margin-right: 8px;" />
                Cancelar
              </v-btn>
            </v-col>
          </v-row>
        </v-card-text>
      </v-card>
    </v-col>
  </v-row>
</template>

<style scoped>
.withbg {
  background: rgb(var(--v-theme-surface));
}
</style>
