<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';
import { useRoute, useRouter } from 'vue-router';

const router = useRouter();

import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

const page = ref({ title: 'Crear Asiento Manual' });
const breadcrumbs = ref([
  { title: 'Contabilidad', disabled: false, href: '#' },
  { title: 'Crear Asiento Manual', disabled: true, href: '#' }
]);

const formData = ref({
    phone: null,
});

const isLoading = ref(false);
const alertMessage = ref('');

const submitForm = async () => {
  isLoading.value = true;
  const accessToken = localStorage.getItem('accessToken');
  alertMessage.value = '';

  if (!accessToken) {
    alertMessage.value = 'No se encontrí el token de acceso. Por favor, inicia sesión nuevamente.';
    isLoading.value = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  if (!formData.value.phone) {
    alertMessage.value = 'Por favor, ingresa un teléfono válido.';
    isLoading.value = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  try {
    const response = await axios.get(
      'http://127.0.0.1:8000/api/collections/manual_store/' + dteId + '/' + formData.value.phone,
      {
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${accessToken}`
        }
      }
    );

    localStorage.setItem('resend_whatsapp_status', '1');
    router.push('/collections');
  } catch (error) {
    console.error('Error al reenviar el whatsapp:', error);
    alert('Error al reenviar el whatsapp.');
  } finally {
    isLoading.value = false;
  }
};

const getBack = () => {
  router.push('/collections');
};

const createMassiveAccountability = () => {
  router.push('/massive_accountability');
};

const route = useRoute();
const dteId = route.params.id as string;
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
          <v-toolbar
          flat
          class="px-2 position-sticky stickyHeader bg-containerBg"
          rounded="md"
          color="inherit"
          density="comfortable"
          style="border-bottom-left-radius: 0 !important; border-bottom-right-radius: 0 !important"
        >
          <v-toolbar-title class="text-h5">Datos</v-toolbar-title>
          <template v-slot:append>
            <v-btn @click="createMassiveAccountability" variant="flat" color="primary" size="small" rounded="md">Carga Masiva</v-btn>
          </template>
        </v-toolbar>
          <v-divider></v-divider>
          <v-card-text>
            <v-row>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Teléfono (Ejemplo: 935887246)</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Teléfono"
                  density="comfortable"
                  aria-label="client"
                  variant="outlined"
                  type="number"
                  hide-details
                  v-model="formData.phone"
                >
                </v-text-field>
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


