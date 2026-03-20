<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';
import { useRoute, useRouter } from 'vue-router';

const router = useRouter();

import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

const page = ref({ title: 'Reenviar DTE PC' });
const breadcrumbs = ref([
  { title: 'Track', disabled: false, href: '#' },
  { title: 'Emitidas', disabled: false, href: '#' },
  { title: 'Reenviar DTE PC', disabled: true, href: '#' }
]);

const formData = ref({
    phone: null,
    email: null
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

  if (!formData.value.phone && !formData.value.email) {
    alertMessage.value = 'Por favor, ingresa un teléfono o correo válido.';
    isLoading.value = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  if (!formData.value.phone) {
    formData.value.phone = 0;
  }

  if (!formData.value.email) {
    formData.value.email = null;
  }

  try {
    const response = await axios.get(
      'http://127.0.0.1:8000/api/machine_tickets/resend/' + dteId + '/' + formData.value.phone + '/' + formData.value.email,
      {
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${accessToken}`
        }
      }
    );

    localStorage.setItem('resend_dte_status', '1');
    router.push('/created_machine_tickets');
  } catch (error) {
    console.error('Error al reenviar el DTE:', error);
    alert('Error al reenviar el DTE.');
  } finally {
    isLoading.value = false;
  }
};

const getBack = () => {
  router.push('/created_machine_tickets');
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
          <div class="pa-5">
            <h5 class="text-subtitle-1 mb-0">Reenviar DTE por WhatsApp y/o Correo</h5>
          </div>

          <v-divider></v-divider>
          <v-card-text>
            <v-row>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Teléfono (Ejemplo: 935887246)</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Teléfono"
                  density="comfortable"
                  aria-label="phone"
                  variant="outlined"
                  type="text"
                  hide-details
                  v-model="formData.phone"
                  v-mask="'#########'"
                  placeholder="935887246"
                  maxlength="9"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Correo Electrónico</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Correo"
                  density="comfortable"
                  aria-label="email"
                  variant="outlined"
                  type="email"
                  hide-details
                  v-model="formData.email"
                >
                </v-text-field>
              </v-col>
            </v-row>
          </v-card-text>
          <v-col cols="12" class="text-end">
            <v-btn color="primary" rounded="md" variant="flat" class="me-4" @click="submitForm">
              <SvgSprite name="custom-square-check-outline" style="width: 16px; height: 16px; margin-right: 8px;" />
              Enviar
            </v-btn>

            <v-btn color="error" rounded="md" variant="outlined" @click="getBack"><SvgSprite name="custom-close-circle-outline" style="width: 16px; height: 16px; margin-right: 8px;" />Cancelar </v-btn>
          </v-col>
        </v-card>
      </v-card>
    </v-col>
  </v-row>
</template>


