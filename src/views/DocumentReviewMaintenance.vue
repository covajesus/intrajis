<script setup lang="ts">
import { ref, onMounted } from 'vue';
import axios from 'axios';
import { useRouter, useRoute } from 'vue-router';

import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

const page = ref({ title: 'Revisar Mantención' });
const breadcrumbs = ref([
  { title: 'Documentos', disabled: false, href: '#' },
  { title: 'Mantenciones', disabled: false, href: '#' },
  { title: 'Revisar Mantención', disabled: true, href: '#' }
]);
const answers = ref([
  { value: '1', text: 'Cumple' },
  { value: '2', text: 'No Cumple' }
]);

const formData = ref({
  branch_office_id: null as number | null,
  observations: {} as Record<string, string | null>,
  answers: {} as Record<string, string | null>,
  files: {} as Record<string, File | null>
});

const response = ref({
  branch_office: null as string | null
});

const branch_offices = ref([]);
const alertMessage = ref('');
const path = ref<Record<number, string>>({});

const evaluationItems = ref([
  {
    category: 'Resultado',
    items: [{ id: 1, text: 'Documento' }]
  }
]);

const evaluationResults = ref<Record<string, { answer: string | null; observation: string | null; image: string | null }>>({});

const getBranchOffices = async () => {
  const token = localStorage.getItem('accessToken');
  try {
    const response = await axios.get('http://127.0.0.1:8000/api/branch_offices/', {
      headers: { accept: 'application/json', Authorization: `Bearer ${token}` }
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

const getMaintenance = async (id: number) => {
  try {
    const apiResponse = await axios.get(`http://127.0.0.1:8000/api/maintenances/edit/${id}`);

    const message = typeof apiResponse.data.message === 'string' ? JSON.parse(apiResponse.data.message) : apiResponse.data.message;

    response.value.branch_office = message.maintenance_data.branch_office;
  } catch (error) {
    console.error('Error al obtener las fotos:', error);
  }
};

const getMaintenanceData = async () => {
  try {
    for (const section of evaluationItems.value) {
      for (const question of section.items) {
        const apiResponse = await axios.get(`http://127.0.0.1:8000/api/maintenances/maintenance_data/${question.id}/${maintenanceId}`, {
          headers: {
            accept: 'application/json'
          }
        });
        evaluationResults.value[question.id] = apiResponse.data;

        if (apiResponse.data.file) {
          getSupport(apiResponse.data.file, question.id);
        }
      }
    }
  } catch (error) {
    console.error('Error al obtener las evaluaciones:', error);
  }
};

const getSupport = async (support: string, questionId: number) => {
  try {
    const response = await axios.get(`http://127.0.0.1:8000/api/maintenances/support/${support}`, {
      headers: {
        accept: 'application/json'
      }
    });
    console.log(response);

    path.value[questionId] = response.data.message;
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la imagen de soporte:', error);
    }
  }
};

const downloadFile = async (url: string, filename: string) => {
  try {
    const response = await axios.get(url, {
      responseType: 'blob', // importante
    });

    const blob = new Blob([response.data], { type: response.headers['content-type'] });
    const downloadUrl = window.URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(downloadUrl);
  } catch (error) {
    console.error('Error al descargar el archivo:', error);
  }
};

const route = useRoute();
const maintenanceId = Number(route.params.id);

onMounted(() => {
  getBranchOffices();
  getMaintenance(maintenanceId);
  getMaintenanceData();
});
</script>

<template>
  <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs" />
  <v-row>
    <v-alert v-if="alertMessage" type="error">{{ alertMessage }}</v-alert>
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
                <v-label class="mb-2">Sucursal de la pasantí­a</v-label>
                <h4>{{ response.branch_office }}</h4>
              </v-col>
            </v-row>
            <template v-for="(section, index) in evaluationItems" :key="index">
              <br />
              <v-divider></v-divider>
              <br />
              <h2 class="mt-4">{{ section.category }}</h2>
              <br />
              <v-row v-for="(question, idx) in section.items" :key="idx">
                <v-col cols="12" lg="4">
                  <v-label class="mb-2">{{ question.text }}</v-label>
                  <div v-if="evaluationResults[question.id]?.answer == ''"><h4>Sin Respuesta</h4></div>
                  <h4 v-if="evaluationResults[question.id]?.answer == 1">Cumple</h4>
                  <h4 v-if="evaluationResults[question.id]?.answer == 2">No Cumple</h4>
                  <h4 v-if="evaluationResults[question.id]?.answer == 3">No Aplica</h4>
                </v-col>
                <v-col cols="12" lg="6">
                  <v-btn
                    color="primary"
                    rounded="md"
                    variant="flat"
                    class="me-4"
                    @click="downloadFile(path[question.id], `soporte_${question.id}.pdf`)"
                    v-if="path[question.id]"
                  >
                    Descargar
                  </v-btn>
                  <p v-else>No hay documento disponible</p>
                </v-col>
              </v-row>
            </template>
          </v-card-text>
        </v-card>
      </v-card>
    </v-col>
  </v-row>
</template>
