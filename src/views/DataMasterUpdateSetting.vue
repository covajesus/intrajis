<script setup lang="ts">
import { ref, onMounted } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';
import { watch } from 'vue';

const router = useRouter();
const isLoading = ref(false);

import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

const page = ref({ title: 'Actualizar configuración' });
const breadcrumbs = ref([
  { title: 'Datos Maestros', disabled: false, href: '#' },
  { title: 'Actualizar Configuraación', disabled: true, href: '#' }
]);

const formData = ref({
  capitulation_open_period: null as string | null,  
  capitulation_close_period: null as string | null,
  honorary_open_period: null as string | null,
  honorary_close_period: null as string | null,
  dropbox_token: null as string | null,
  facebook_token: null as string | null,
  simplefactura_token: null as string | null,
  caf_limit: null as number | null,
  percentage_honorary_bill: null as number | null,
  apigetaway_token: null as string | null
});

const alertMessage = ref('');
const successMessage = ref('');

const submitForm = async () => {
  const token = localStorage.getItem('accessToken');
  alertMessage.value = '';

  if (
    !formData.value.capitulation_open_period ||
    !formData.value.capitulation_close_period ||
    !formData.value.honorary_open_period ||
    !formData.value.honorary_close_period ||
    !formData.value.dropbox_token ||
    !formData.value.facebook_token ||
    !formData.value.simplefactura_token ||
    !formData.value.caf_limit ||
    !formData.value.percentage_honorary_bill ||
    !formData.value.apigetaway_token
  ) {
    alertMessage.value = 'Por favor completa todos los campos requeridos.';
    return;
  }

  const fd = new FormData();
  
  fd.append('capitulation_open_period', formData.value.capitulation_open_period);
  fd.append('capitulation_close_period', formData.value.capitulation_close_period);
  fd.append('honorary_open_period', formData.value.honorary_open_period);
  fd.append('honorary_close_period', formData.value.honorary_close_period);
  fd.append('dropbox_token', formData.value.dropbox_token);
  fd.append('facebook_token', formData.value.facebook_token);
  fd.append('simplefactura_token', formData.value.simplefactura_token);
  fd.append('caf_limit', formData.value.caf_limit);
  fd.append('percentage_honorary_bill', formData.value.percentage_honorary_bill);
  fd.append('apigetaway_token', formData.value.apigetaway_token);

  isLoading.value = true;

  try {
    const response = await axios.post('http://127.0.0.1:8000/api/settings/update', fd, {
      headers: { 'Content-Type': 'multipart/form-data', Authorization: `Bearer ${token}` }
    });

    successMessage.value = 'configuración actualizada con éxito';
  } catch (error) {
    console.error('Error al actualizar las configuraciones:', error);
  } finally {
    isLoading.value = false;
  }
};

const fetchSetting = async (id: number) => {
  isLoading.value = true;

  try {
    const token = localStorage.getItem('accessToken');
    const response = await axios.get(`http://127.0.0.1:8000/api/settings/edit/${id}`, {
      headers: { accept: 'application/json', Authorization: `Bearer ${token}` }
    });

    const message = typeof response.data.message === 'string' ? JSON.parse(response.data.message) : response.data.message;

    formData.value = Object.assign({}, formData.value, {
      capitulation_open_period: message.setting_data.capitulation_open_period,
      capitulation_close_period: message.setting_data.capitulation_close_period,
      honorary_open_period: message.setting_data.honorary_open_period,
      honorary_close_period: message.setting_data.honorary_close_period,
      dropbox_token: message.setting_data.dropbox_token,
      facebook_token: message.setting_data.facebook_token,
      simplefactura_token: message.setting_data.simplefactura_token,
      caf_limit: message.setting_data.caf_limit,
      percentage_honorary_bill: message.setting_data.percentage_honorary_bill,
      apigetaway_token: message.setting_data.apigetaway_token
    });
  } catch (error) {
    console.error('Error al obtener las patentes:', error);
  } finally {
    isLoading.value = false;
  }
};

const getBack = () => {
  router.push('/');
};

onMounted(() => {
  const id = 1;
  fetchSetting(id);
});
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
                <v-label class="mb-2">Fecha de Apertura de Rendiciones</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Fecha de Apertura de Rendiciones"
                  variant="outlined"
                  density="comfortable"
                  aria-label="capitulation_open_period"
                  type="date"
                  hide-details
                  v-model="formData.capitulation_open_period"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Fecha de Cierre de Rendiciones</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Fecha de Cierre de Rendiciones"
                  variant="outlined"
                  density="comfortable"
                  aria-label="capitulation_close_period"
                  type="date"
                  hide-details
                  v-model="formData.capitulation_close_period"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Fecha de Apertura de Honorarios</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Fecha de Apertura de Honorarios"
                  variant="outlined"
                  density="comfortable"
                  aria-label="honorary_open_period"
                  type="date"
                  hide-details
                  v-model="formData.honorary_open_period"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Fecha de Cierre de Honorarios</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Fecha de Cierre de Honorarios"
                  variant="outlined"
                  density="comfortable"
                  aria-label="honorary_close_period"
                  type="date"
                  hide-details
                  v-model="formData.honorary_close_period"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Dropbox Token</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Dropbox Token"
                  variant="outlined"
                  density="comfortable"
                  aria-label="dropbox_token"
                  type="text"
                  hide-details
                  v-model="formData.dropbox_token"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Facebook Token</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Facebook Token"
                  variant="outlined"
                  density="comfortable"
                  aria-label="facebook_token"
                  type="text"
                  hide-details
                  v-model="formData.facebook_token"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Simple Factura Token</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Simple Factura Token"
                  variant="outlined"
                  density="comfortable"
                  aria-label="simplefactura_token"
                  type="text"
                  hide-details
                  v-model="formData.simplefactura_token"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Limite de CAF</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Limite de CAF"
                  variant="outlined"
                  density="comfortable"
                  aria-label="caf_limit"
                  type="text"
                  hide-details
                  v-model="formData.caf_limit"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Porcentaje de Boleta de Honorario</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Porcentaje de Boleta de Honorario"
                  variant="outlined"
                  density="comfortable"
                  aria-label="percentage_honorary_bill"
                  type="text"
                  hide-details
                  v-model="formData.percentage_honorary_bill"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Apigetaway Token</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Apigetaway Token"
                  variant="outlined"
                  density="comfortable"
                  aria-label="apigetaway_token"
                  type="text"
                  hide-details
                  v-model="formData.apigetaway_token"
                >
                </v-text-field>
              </v-col>
            </v-row>
          </v-card-text>
          <v-col cols="12" class="text-end">
            <v-btn color="primary" rounded="md" variant="flat" class="me-4" @click="submitForm">
              <SvgSprite name="custom-square-check-outline" style="width: 16px; height: 16px; margin-right: 8px;" />
              Actualizar
            </v-btn>

            <v-btn color="error" rounded="md" variant="outlined" @click="getBack"><SvgSprite name="custom-close-circle-outline" style="width: 16px; height: 16px; margin-right: 8px;" />Cancelar </v-btn>
          </v-col>
        </v-card>
      </v-card>
    </v-col>
  </v-row>
</template>

<style scoped>
.loader-overlay {
  margin-top: 100px;
}
</style>


