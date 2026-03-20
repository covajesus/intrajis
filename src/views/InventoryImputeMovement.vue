<script setup lang="ts">
import { ref, onMounted } from 'vue';
import axios from 'axios';
import { useRouter, useRoute } from 'vue-router';

const router = useRouter();

import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';
import SvgSprite from '@/components/shared/SvgSprite.vue';

const page = ref({ title: 'Imputar Movimiento' });
const breadcrumbs = ref([
  { title: 'Inventario', disabled: false, href: '#' },
  { title: 'Movimientos', disabled: false, href: '/inventory/movements' },
  { title: 'Imputar Movimiento', disabled: true, href: '#' }
]);

const formData = ref({
    period: '',
});

const alertMessage = ref('');

const submitForm = async () => {
  const accessToken = localStorage.getItem('accessToken');
  alertMessage.value = '';

  if (!formData.value.period) {
    alertMessage.value = 'El campo período es obligatorio.';
    return;
  }

  try {
    await axios.post(`http://127.0.0.1:8000/api/movements/impute/${movementId}/${formData.value.period}`, {}, {
      headers: { accept: 'application/json', Authorization: `Bearer ${accessToken}` }
    });

    localStorage.setItem('impute_movement_status', '1');

    router.push('/inventory/movements');
  } catch (error) {
    console.error('Error al imputar el movimiento:', error);
    alert('Error al imputar el movimiento.');
  }
};

const getBack = () => {
  router.push('/inventory/movements');
};

const route = useRoute();
const movementId = route.params.id as string;

onMounted(() => {
  // Aquí puedes agregar cualquier inicialización necesaria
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
              <v-col cols="12" lg="6" >
                <v-label class="mb-2">Periodo</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Periodo"
                  variant="outlined"
                  density="comfortable"
                  aria-label="period"
                  type="month"
                  hide-details
                  v-model="formData.period"
                >
                </v-text-field>
              </v-col>
            </v-row>
          </v-card-text>
          <v-col cols="12" class="text-end">
            <v-btn color="primary" rounded="md" variant="flat" class="me-4" @click="submitForm"> 
              Imputar 
            </v-btn>
            <v-btn color="error" rounded="md" variant="outlined" @click="getBack">
              <SvgSprite name="custom-close-circle-outline" style="width: 16px; height: 16px; margin-right: 8px;" />
              Cancelar 
            </v-btn>
          </v-col>
        </v-card>
      </v-card>
    </v-col>
  </v-row>
</template>
