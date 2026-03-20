<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

const router = useRouter(); // Inicializa el router

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

const page = ref({ title: 'Refrescar por RUT' });
const breadcrumbs = ref([
    { title: 'Track de Abonados', disabled: false, href: '#' },
    { title: 'Refrescar por RUT', disabled: true, href: '#' }
]);

const formData = ref({
    rut: null as string | null
});

const isLoading = ref(false);
const alertMessage = ref('');

const scrollToTop = () => {
  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  });
};

const submitForm = async () => {
  const token = localStorage.getItem('accessToken');
  alertMessage.value = '';
  isLoading.value = true;

  if (
    !formData.value.rut
  ) {
    alertMessage.value = 'Todos los campos son obligatorios.';
    return;
  }

  try {
    const response = await axios.post(
      'http://127.0.0.1:8000/api/dtes/import_by_rut',
      {
        rut: formData.value.rut
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      }
    );

    localStorage.setItem('import_dte_status', '1');
    router.push('/created_subscriber_tickets_bills');
  } catch (error) {
    console.error('Error al importar el dte:', error);

    if ((error as any).response && (error as any).response.data.detail === 'Could not validate credentials') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    }
  }
};

const getBack = () => {
  router.push('/created_subscriber_tickets_bills');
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
        <img src="/public/assets/loader/loader.gif" alt="Cargando..." />
      </div>
      <v-card v-if="isLoading == false" variant="flat" rounded="lg">
        <v-card variant="outlined" rounded="lg">
          <div class="pa-5">
            <h5 class="text-subtitle-1 mb-0">Datos</h5>
          </div>

          <v-divider></v-divider>
          <v-card-text>
            <v-row>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">RUT</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="RUT"
                  variant="outlined"
                  density="comfortable"
                  v-mask="['########-X']"
                  aria-label="rut"
                  type="text"
                  hide-details
                  v-model="formData.rut"
                >
                </v-text-field>
              </v-col>
            </v-row>
          </v-card-text>
          <v-col cols="12" class="text-end">
            <v-btn color="warning" rounded="md" variant="flat" class="me-4" @click="submitForm">
              <SvgSprite name="custom-refresh-2" style="width: 16px; height: 16px; margin-right: 8px;" />
              Refrescar
            </v-btn>
            
            <v-btn color="error" rounded="md" variant="outlined" @click="getBack" ><SvgSprite name="custom-close-circle-outline" style="width: 16px; height: 16px; margin-right: 8px;" />Cancelar </v-btn>
          </v-col>
        </v-card>
      </v-card>
    </v-col>
  </v-row>
</template>


