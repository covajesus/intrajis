<script setup lang="ts">
import { ref, onMounted } from 'vue';
import axios from 'axios';
import { useRouter, useRoute } from 'vue-router';

const router = useRouter();

import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';
import SvgSprite from '@/components/shared/SvgSprite.vue';

const page = ref({ title: 'Imputar Rendición' });
const breadcrumbs = ref([
  { title: 'Rendiciones', disabled: false, href: '#' },
  { title: 'Imputar Rendición', disabled: true, href: '#' }
]);

const formData = ref({
    period: '',
    expense_type_id: null as number | null,
    branch_office_id: null as number | null,
});

const alertMessage = ref('');
const expense_types = ref([]);
const branch_offices = ref([]);
const file_path = ref('');
const file_type = ref('');
const showViewer = ref(false);

const getExpenseTypes = async () => {
  const accessToken = localStorage.getItem('accessToken');
  try {
    const response = await axios.get('http://127.0.0.1:8000/api/expense_types/', {
      headers: { accept: 'application/json', Authorization: `Bearer ${accessToken}` }
    });
    expense_types.value = response.data.message;
  } catch (error: any) {
    console.error('Error al obtener los tipos de gastos:', error);

    if (error.response?.status === 401) {
      localStorage.removeItem('accessToken');
      window.location.reload();
    }
  }
};

const getBranchOffices = async () => {
  const accessToken = localStorage.getItem('accessToken');
  try {
    const response = await axios.get('http://127.0.0.1:8000/api/branch_offices/', {
      headers: { accept: 'application/json', Authorization: `Bearer ${accessToken}` }
    });
    branch_offices.value = response.data.message;
  } catch (error: any) {
    console.error('Error al obtener las sucursales:', error);

    if (error.response?.status === 401) {
      localStorage.removeItem('accessToken');
      window.location.reload();
    }
  }
};

const getCapitulation = async (id: number) => {
  try {
    const response = await axios.get(`http://127.0.0.1:8000/api/capitulations/edit/${id}`);

    const message = typeof response.data.message === 'string' ? JSON.parse(response.data.message) : response.data.message;

    formData.value = Object.assign({}, formData.value, {
      expense_type_id: message.capitulation_data.expense_type_id,
      branch_office_id: message.capitulation_data.branch_office_id
    });
  } catch (error) {
    console.error('Error al obtener las patentes:', error);
  }
};

const submitForm = async () => {
  const accessToken = localStorage.getItem('accessToken');
  alertMessage.value = '';

  if (
    !formData.value.expense_type_id ||
    !formData.value.period ||
    !formData.value.branch_office_id
  ) {
    alertMessage.value = 'Todos los campos son obligatorios.';
    return;
  }

  const fd = new FormData();

  fd.append('id', capitulationId);
  fd.append('expense_type_id', formData.value.expense_type_id);
  fd.append('period', formData.value.period);
  fd.append('branch_office_id', formData.value.branch_office_id.toString());

  try {
    const response = await axios.post('http://127.0.0.1:8000/api/capitulations/impute', fd, {
      headers: { accept: 'application/json', Authorization: `Bearer ${accessToken}` }
    });

    localStorage.setItem('impute_capitulation_status', '1');

    router.push('/capitulations');
  } catch (error) {
    console.error('Error al imputar la rendición:', error);
    alert('Error al imputar la rendición.');
  }
};

const getBack = () => {
  router.push('/capitulations');
};

const getCapitulationSupport = async () => {
  try {
    const response = await axios.get(
      'http://127.0.0.1:8000/api/capitulations/support/' + router.currentRoute.value.params.id,
      {
        headers: {
          accept: 'application/json',
        },
      }
    );

    file_path.value = response.data.message;

  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la lista de regiones:', error);
    }
  }
};

const detectFileType = (url: string): string => {
  if (!url) return '';
  const extension = url.split('.').pop()?.toLowerCase();
  if (extension === 'pdf') return 'pdf';
  if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(extension || '')) return 'image';
  return 'unknown';
};

const openViewer = () => {
  if (file_path.value) {
    file_type.value = detectFileType(file_path.value);
    showViewer.value = true;
  }
};

const closeViewer = () => {
  showViewer.value = false;
};

const downloadDocument = () => {
  if (file_path.value) {
    // Crear un enlace temporal para descargar el archivo
    const link = document.createElement('a');
    link.href = file_path.value;
    link.target = '_blank';
    link.download = `documento_rendicion_${capitulationId}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};

const route = useRoute();
const capitulationId = route.params.id as string;

alertMessage.value = "El periodo de imputación es el que va a tener al momento de ordenar la contabilidad y estado de resultado."

onMounted(() => {
  getExpenseTypes();
  getBranchOffices();
  getCapitulation(Number(capitulationId));
  getCapitulationSupport();
});
</script>

<template>
  <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs" />
  <v-row>
    <v-alert v-if="alertMessage" type="warning">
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
                <v-col cols="12" lg="12">
                  <!-- Visor de documentos -->
                  <v-card v-if="file_path" variant="outlined" rounded="lg" class="mb-4">
                    <v-card-title class="d-flex justify-space-between align-center">
                      <span>Documento de Rendición</span>
                      <div>
                        <v-btn
                          color="success"
                          variant="text"
                          size="small"
                          @click="downloadDocument"
                        >
                          <SvgSprite name="custom-download-outline" style="width: 14px; height: 14px; margin-right: 4px;" />
                          Descargar
                        </v-btn>
                      </div>
                    </v-card-title>
                    <v-divider></v-divider>
                    <v-card-text>
                      <!-- Preview del documento -->
                      <div class="document-preview d-flex justify-center">
                        <iframe
                          v-if="detectFileType(file_path) === 'pdf'"
                          :src="file_path"
                          width="100%"
                          height="600"
                          style="border: 1px solid #ddd; border-radius: 8px; max-width: 800px;"
                        ></iframe>
                        <img
                          v-else-if="detectFileType(file_path) === 'image'"
                          :src="file_path"
                          alt="Documento de rendición"
                          style="max-width: 800px; height: auto; max-height: 600px; border-radius: 8px; display: block;"
                        />
                        <v-alert
                          v-else
                          type="warning"
                          variant="tonal"
                          text="Formato de archivo no compatible para vista previa"
                          style="max-width: 500px;"
                        ></v-alert>
                      </div>
                    </v-card-text>
                  </v-card>
                  
                  <v-alert v-else type="info" variant="tonal" class="mb-4">
                    No hay documento disponible
                  </v-alert>
                </v-col>
            </v-row>

            <!-- Modal del visor completo -->
            <v-dialog v-model="showViewer" max-width="95vw" max-height="95vh" fullscreen>
              <v-card height="100vh">
                <v-card-title class="d-flex justify-space-between align-center pa-4">
                  <span class="text-h6">Documento de Rendición</span>
                  <div>
                    <v-btn
                      color="success"
                      variant="elevated"
                      @click="downloadDocument"
                      class="me-2"
                      size="large"
                    >
                      <SvgSprite name="custom-download-outline" style="width: 18px; height: 18px; margin-right: 8px;" />
                      Descargar
                    </v-btn>
                    <v-btn
                      color="error"
                      variant="elevated"
                      @click="closeViewer"
                      size="large"
                    >
                      <SvgSprite name="custom-close-circle-outline" style="width: 18px; height: 18px; margin-right: 8px;" />
                      Cerrar
                    </v-btn>
                  </div>
                </v-card-title>
                <v-divider></v-divider>
                <v-card-text class="pa-0" style="height: calc(100vh - 80px);">
                  <div style="height: 100%; display: flex; justify-content: center; align-items: center;">
                    <iframe
                      v-if="file_type === 'pdf'"
                      :src="file_path"
                      width="100%"
                      height="100%"
                      style="border: none;"
                    ></iframe>
                    <img
                      v-else-if="file_type === 'image'"
                      :src="file_path"
                      alt="Documento de rendición"
                      style="max-width: 95%; max-height: 95%; object-fit: contain;"
                    />
                  </div>
                </v-card-text>
              </v-card>
            </v-dialog>
            <br>
            <v-divider></v-divider>
            <br>
            <v-row>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Sucursal</v-label>
                <v-select
                  color="primary"
                  label="Selecciona una Sucursal"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.branch_office_id"
                  :items="branch_offices"
                  item-title="branch_office"
                  item-value="id"
                >
                </v-select>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Tipo de Gastos</v-label>
                <v-select
                  color="primary"
                  label="Selecciona una Tipo de Gasto"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.expense_type_id"
                  :items="expense_types"
                  item-title="expense_type"
                  item-value="id"
                >
                </v-select>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Periodo de Imputación</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Fecha y Hora"
                  density="comfortable"
                  aria-label="client"
                  variant="outlined"
                  type="month"
                  hide-details
                  v-model="formData.period"
                >
                </v-text-field>
              </v-col>
            </v-row>
          </v-card-text>
          <v-col cols="12" class="text-end">
            <v-btn color="primary" rounded="md" variant="flat" class="me-4" @click="submitForm"> Finalizar </v-btn>
            <v-btn color="error" rounded="md" variant="outlined" @click="getBack"><SvgSprite name="custom-close-circle-outline" style="width: 16px; height: 16px; margin-right: 8px;" />Cancelar </v-btn>
          </v-col>
        </v-card>
      </v-card>
    </v-col>
  </v-row>
</template>


