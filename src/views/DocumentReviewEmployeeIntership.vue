<script setup lang="ts">
import { ref, onMounted } from 'vue';
import axios from 'axios';
import { useRouter, useRoute } from 'vue-router';

import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

const page = ref({ title: 'Revisar Pasantí­a de Trabajador' });
const isLoading = ref(false);
const breadcrumbs = ref([
  { title: 'Documentos', disabled: false, href: '#' },
  { title: 'Pasantí­as', disabled: false, href: '#' },
  { title: 'Revisar Pasantí­a de Trabajador', disabled: true, href: '#' }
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
    branch_office: null as string | null,
    support: null as string | null,
    observations: null as string | null
});

const branch_offices = ref([]);
const alertMessage = ref('');
const file_path = ref('');

const evaluationItems = ref([
  {
    category: 'Imagen del Colaborador',
    items: [
      { id: 1, text: 'Uso de polera institucional' },
      { id: 2, text: 'Uso de credencial institucional' },
      { id: 3, text: 'Uso de pantalón Negro' },
      { id: 4, text: 'Uso de polar institucional' },
      { id: 5, text: 'Uso de zapato de seguridad' },
      { id: 6, text: '¿Colaboradores están enrolados?' },
      { id: 7, text: '¿Tiene descargada la aplicación de Buk?' }
    ]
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

const getIntership = async (id: number) => {
  isLoading.value = true;

  try {
    const apiResponse = await axios.get(`http://127.0.0.1:8000/api/employee_interships/edit/${id}`);

    const message = typeof apiResponse.data.message === 'string' ? JSON.parse(apiResponse.data.message) : apiResponse.data.message;

    response.value.branch_office = message.intership_data.branch_office;
    response.value.observations = message.intership_data.observations;
    response.value.support = message.intership_data.support;

    if (response.value.support) {
      getSupport(response.value.support);
    }
  } catch (error) {
    console.error('Error al obtener las patentes:', error);
  } finally {
    isLoading.value = false;
  }
};

const getIntershipsAnswers = async () => {
  try {
    for (const section of evaluationItems.value) {
      for (const question of section.items) {
        const apiResponse = await axios.get(`http://127.0.0.1:8000/api/employee_interships/questions_answers/${intershipId}/${question.id}`);
        evaluationResults.value[question.id] = apiResponse.data;
      }
    }
  } catch (error) {
    console.error('Error al obtener las evaluaciones:', error);
  }
};

const getSupport = async (support: string) => {
  try {
    const response = await axios.get(
      `http://127.0.0.1:8000/api/employee_interships/support/${support}`,
      {
        headers: {
          accept: 'application/json',
        },
      }
    );
    console.log(response)

    file_path.value = response.data.message;

  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la imagen de soporte:', error);
    }
  }
};

const route = useRoute();
const intershipId = Number(route.params.id);

onMounted(() => {
  getBranchOffices();
  getIntership(intershipId);
  getIntershipsAnswers();
});
</script>

<template>
  <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs" />
  <v-row>
    <v-alert v-if="alertMessage" type="error">{{ alertMessage }}</v-alert>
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
                <v-label class="mb-2">Sucursal de la pasantí­a</v-label>
                <h4>{{ response.branch_office }}</h4>
              </v-col>
            </v-row>
            <v-row>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Observaciones</v-label>
                <h4>{{ response.observations }}</h4>
              </v-col>
            </v-row>
            <v-row>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Imagen</v-label>
                <img :src="file_path" height="500" />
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
              </v-row>
            </template>
          </v-card-text>
        </v-card>
      </v-card>
    </v-col>
  </v-row>
</template>
