<script setup lang="ts">
import { ref, onMounted } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

const router = useRouter(); // Inicializa el router

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';
import UiParentCard from '@/components/shared/UiParentCard.vue';

const page = ref({ title: 'Crear IVA' });
const breadcrumbs = ref([
  { title: 'IVA', disabled: false, href: '#' },
  { title: 'Crear IVA', disabled: true, href: '#' }
]);

const formData = ref({
  period: '', // Cambia aquí­
  file: null as File | null, // Ajusta el tipo de file
});

const alertMessage = ref('');

const onFileChange = (event: Event) => {
  const input = event.target as HTMLInputElement;
  formData.value.file = input?.files ? input.files[0] : null;
};

const submitForm = async () => {
  alertMessage.value = ''; // Reseteamos el mensaje de alerta

  // Validación de los campos
  if (!formData.value.period) {
    alertMessage.value = 'Todos los campos son obligatorios.';
    return; // No continuar con el enví­o si hay campos vací­os
  }

  const fd = new FormData();
  if (formData.value.period !== null) {
    fd.append('period', formData.value.period);
  }

  if (formData.value.file) {
    fd.append('support', formData.value.file);
  }

  try {
    const response = await axios.post('http://127.0.0.1:8000/api/taxes/store', fd, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });

    // Almacenamos el estado de la creación del contrato
    localStorage.setItem('create_tax_status', '1');

    // Redirigir a la página de contratos si todo salió bien
    router.push('/taxes');
  } catch (error) {
    console.error('Error al guardar el contrato:', error);
    alert('Error al subir el archivo o guardar el soporte del impuesto.');
  }
};

const getBack = () => {
  router.push('/taxes'); // Redirigir a la página de creación de contratos
};
</script>

<template>
  <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs" />
  <v-row>
    <v-alert v-if="alertMessage" type="error">
      {{ alertMessage }}
    </v-alert>
    <v-col cols="12" md="12">
      <v-card variant="flat" rounded="lg">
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
                  v-model="formData.period"
                  type="month"
                />
              </v-col>

              <v-col cols="12" lg="6">
                <v-label class="mb-2">Subir Archivo</v-label>
                <v-file-input
                  v-model="formData.file"
                  label="Selecciona un archivo"
                  accept=".jpg,.png,.pdf"
                  outlined
                  dense
                ></v-file-input>
              </v-col>
            </v-row>
          </v-card-text>

          <v-col cols="12" class="text-end">
            <v-btn color="primary" rounded="md" variant="flat" class="me-4" @click="submitForm">
              Guardar
            </v-btn>

            <v-btn color="error" rounded="md" variant="outlined" @click="getBack">
              Cancelar
            </v-btn>
          </v-col>
        </v-card>
      </v-card>
    </v-col>
  </v-row>
</template>
