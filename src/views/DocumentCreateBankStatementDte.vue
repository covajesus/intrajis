<script setup lang="ts">
import { ref } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

const router = useRouter(); // Inicializa el router

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

const page = ref({ title: 'Crear Cartola' });
const breadcrumbs = ref([
  { title: 'Documentos', disabled: false, href: '#' },
  { title: 'Crear Cartola', disabled: true, href: '#' }
]);

const formData = ref({
    period: '',
    file: null as File | null,
});

const isLoading = ref(false);
const alertMessage = ref('');

const submitForm = async () => {
  isLoading.value = true;
  alertMessage.value = '';
  
  // Validación de campos obligatorios
  if (
    !formData.value.period ||
    !formData.value.file
  ) {
    alertMessage.value = 'Todos los campos son obligatorios.';
    isLoading.value = false; // Resetear el loader si la validación falla
    return;
  }

  const fd = new FormData();

  fd.append('period', formData.value.period);
  if (formData.value.file) {
    fd.append('support', formData.value.file);
  }

  try {
    const response = await axios.post('http://127.0.0.1:8000/api/bank_statements/store', fd, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });

    // Verificar que la respuesta sea exitosa antes de continuar
    if (response.status === 200 || response.status === 201) {
      localStorage.setItem('create_bank_statement_status', '1');
      
      // Pequeña pausa para asegurar que el procesamiento termine
      await new Promise(resolve => setTimeout(resolve, 500));
      
      router.push('/customer_bank_statements');
    } else {
      throw new Error('Error en la respuesta del servidor');
    }
  } catch (error) {
    console.error('Error al guardar la cartola:', error);
    alertMessage.value = 'Error al subir el archivo o guardar la cartola.';
  } finally {
    isLoading.value = false;
  }
};

const getBack = () => {
  window.history.back();
};
</script>

<template>
  <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs" />
  <v-row>
    <v-alert v-if="alertMessage" type="error">
      {{ alertMessage }}
    </v-alert>
    <v-col cols="12" md="12">
      <div v-if="isLoading" class="loader-overlay text-center">
        <img src="/assets/loader/loader.gif" alt="Cargando..." />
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
                  accept=".xlsx"
                  outlined
                  dense
                ></v-file-input>
              </v-col>
            </v-row>
          </v-card-text>
          <v-col cols="12" class="text-end">
            <v-btn color="primary" rounded="md" variant="flat" class="me-4" @click="submitForm">
              <SvgSprite name="custom-square-check-outline" style="width: 16px; height: 16px; margin-right: 8px;" />
              Guardar
            </v-btn>
            
            <v-btn color="error" rounded="md" variant="outlined" @click="getBack" ><SvgSprite name="custom-close-circle-outline" style="width: 16px; height: 16px; margin-right: 8px;" />Cancelar </v-btn>
          </v-col>
        </v-card>
      </v-card>
    </v-col>
  </v-row>
</template>


