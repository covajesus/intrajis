<script setup lang="ts">
import { ref, onMounted } from 'vue';
import axios from 'axios';
import { useRouter, useRoute } from 'vue-router';

const router = useRouter();

import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

const page = ref({ title: 'Pagar Rendición' });
const breadcrumbs = ref([
  { title: 'Rendiciones', disabled: false, href: '#' },
  { title: 'Pagar Rendición', disabled: true, href: '#' }
]);

const formData = ref({
    payment_date: '',
    payment_number: '',
    file: null
});

const alertMessage = ref('');

const submitForm = async () => {
  const accessToken = localStorage.getItem('accessToken');
  alertMessage.value = '';

  if (
    !formData.value.payment_date ||
    !formData.value.payment_number ||
    !formData.value.file
  ) {
    alertMessage.value = 'Todos los campos son obligatorios.';
    return;
  }

  const fd = new FormData();

  fd.append('id', capitulationId);
  fd.append('payment_date', formData.value.payment_date);
  fd.append('payment_number', formData.value.payment_number);
  fd.append('support', formData.value.file);

  try {
    const response = await axios.post('http://127.0.0.1:8000/api/capitulations/pay', fd, {
      headers: { 'Content-Type': 'multipart/form-data', Authorization: `Bearer ${accessToken}` }
    });

    localStorage.setItem('pay_capitulation_status', '1');

    router.push('/capitulation/impute/' + capitulationId);
  } catch (error) {
    console.error('Error al actualizar la rendición:', error);
    alert('Error al actualizar la rendición.');
  }
};

const getBack = () => {
  router.push('/capitulations');
};

const route = useRoute();
const capitulationId = route.params.id as string;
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
            <v-btn color="primary" rounded="md" variant="flat" class="me-4" @click="submitForm"> Continuar </v-btn>
            <v-btn color="error" rounded="md" variant="outlined" @click="getBack"><SvgSprite name="custom-close-circle-outline" style="width: 16px; height: 16px; margin-right: 8px;" />Cancelar </v-btn>
          </v-col>
        </v-card>
      </v-card>
    </v-col>
  </v-row>
</template>


