<script setup lang="ts">
import { ref, onMounted } from 'vue';
import axios from 'axios';
import { useRouter, useRoute } from 'vue-router';

const router = useRouter();
const route = useRoute(); // Para obtener parámetros de la ruta

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';
import UiParentCard from '@/components/shared/UiParentCard.vue';

const page = ref({ title: 'Actualizar IVA' });
const breadcrumbs = ref([
  { title: 'IVA', disabled: false, href: '#' },
  { title: 'Actualizar IVA', disabled: true, href: '#' }
]);

const formData = ref({
  period: '',
  file: null as File | null,
});

const alertMessage = ref('');


const onFileChange = (event: Event) => {
  const input = event.target as HTMLInputElement;
  formData.value.file = input?.files ? input.files[0] : null;
};

const fetchTaxData = async () => {
  const taxId = route.params.id; // Obtener el ID del IVA de los parámetros de la ruta
  if (!taxId) {
    alertMessage.value = 'No se proporcionó un ID válido para actualizar.';
    return;
  }

  try {
    const response = await axios.get(` http://127.0.0.1:8000/api/taxes/edit/${taxId}`);

    const message = typeof response.data.message === 'string'
                    ? JSON.parse(response.data.message)
                    : response.data.message;
    
    formData.value = Object.assign({}, formData.value, {
        id: message.tax_data.id,
        period: message.tax_data.period,
        file: null,
    });

    console.log(formData.value);
  } catch (error) {
    console.error('Error al obtener los datos del impuesto:', error);
    alertMessage.value = 'Error al cargar los datos del impuesto.';
  }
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
    fd.append('period', formData.value.period); // Se usa el número del mes
  }

  if (formData.value.file) {
    fd.append('support', formData.value.file);
  }

  const taxId = route.params.id;
  if (!taxId) {
    alertMessage.value = 'No se puede actualizar sin un ID válido.';
    return;
  }

  try {
    const response = await axios.put(` http://127.0.0.1:8000/api/taxes/update/${taxId}`, fd, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });

    // Almacenamos el estado de la actualización
    localStorage.setItem('update_tax_status', '1');

    // Redirigir a la página de impuestos si todo salió bien
    router.push('/taxes');
  } catch (error) {
    console.error('Error al actualizar el impuesto:', error);
    alert('Error al actualizar el archivo o el soporte del impuesto.');
  }
};

const getBack = () => {
  router.push('/taxes'); // Redirigir a la página de impuestos
};

onMounted(async () => {
  fetchTaxData(); // Realiza la búsqueda de los datos del impuesto
});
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
              Actualizar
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
