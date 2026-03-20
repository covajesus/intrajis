<script setup lang="ts">
import { ref, onMounted } from 'vue';
import axios from 'axios';
import { useRouter, useRoute } from 'vue-router';

import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

const page = ref({ title: 'Revisar Pasantí­a' });
const isLoading = ref(false);

const breadcrumbs = ref([
  { title: 'Documentos', disabled: false, href: '#' },
  { title: 'Pasantí­as', disabled: false, href: '#' },
  { title: 'Revisar Pasantí­a', disabled: true, href: '#' }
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
    category: 'Operatividad Sucursal',
    items: [
      { id: 1, text: 'Tarifario de acceso con derechos y deberes' },
      { id: 2, text: 'Tarifario caja manual' },
      { id: 3, text: '¿Tiene pago con Transbank?' },
      { id: 4, text: '¿Borna de acceso operativa?' },
      { id: 5, text: '¿Borna de salida operativa?' },
      { id: 6, text: '¿Posee cajero automático de pago?' },
      { id: 7, text: '¿Posee caja manual de pago?' },
      { id: 8, text: 'Estacionamientos discapacitados' },
      { id: 9, text: '¿Estacionamientos discapacitados demarcados?' },
      { id: 10, text: 'Existen espacios exclusivos para motocicletas' },
      { id: 11, text: '¿Existe el formulario de siniestro?' },
      { id: 12, text: '¿Está el protocolo de atención en la sucursal?' },
      { id: 13, text: '¿La boleta de parking tiene la información correcta?' },
      { id: 14, text: '¿Todas las cajas imprimen el código de descuento?' },
      { id: 15, text: '¿El descuento se realiza en forma correcta?' },
      { id: 16, text: '¿Luminaria encendida en su totalidad?' },
      { id: 17, text: '¿Posee cámaras de seguridad?' },
      { id: 18, text: '¿Existen delivery?' },
      { id: 19, text: '¿Existe convenio con delivery?' },
      { id: 20, text: '¿Poseen libro de reclamos y/o sugerencias?' },
      { id: 21, text: '¿Saben a quií©n dirigirse, ante dudas?' }
    ]
  },
  {
    category: 'Proyecto Reloj Control',
    items: [
      { id: 21, text: '¿Existe el equipo de reloj control?' }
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
  try {
    const apiResponse = await axios.get(`http://127.0.0.1:8000/api/interships/edit/${id}`);

    const message = typeof apiResponse.data.message === 'string' ? JSON.parse(apiResponse.data.message) : apiResponse.data.message;

    response.value.branch_office = message.intership_data.branch_office;
  } catch (error) {
    console.error('Error al obtener las patentes:', error);
  }
};

const getIntershipsAnswers = async () => {
  isLoading.value = true;

  try {
    for (const section of evaluationItems.value) {
      for (const question of section.items) {
        const apiResponse = await axios.get(`http://127.0.0.1:8000/api/interships/questions_answers/${intershipId}/${question.id}`);
        evaluationResults.value[question.id] = apiResponse.data;

        if (apiResponse.data.image) {
          getSupport(apiResponse.data.image, question.id);
        }
      }
    }
  } catch (error) {
    console.error('Error al obtener las evaluaciones:', error);
  } finally {
    isLoading.value = false;
  }
};

const getSupport = async (support: string, questionId: number) => {
  try {
    const response = await axios.get(
      `http://127.0.0.1:8000/api/interships/support/${support}`,
      {
        headers: {
          accept: 'application/json',
        },
      }
    );
    console.log(response)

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
                <v-col cols="12" lg="2">
                  <v-label class="mb-2">Observación</v-label>
                  <h4>{{ evaluationResults[question.id]?.observation || 'N/A' }}</h4>
                </v-col>
                <v-col cols="12" lg="6">
                  <v-label class="mb-2">Imagen Adjunta</v-label>
                  <img
                    v-if="path[question.id]"
                    :src="path[question.id]"
                    alt="Imagen de Evaluación"
                    style="max-width: 100%; height: auto"
                  />
                  <p v-else>No hay imagen disponible</p>
                </v-col>
              </v-row>
            </template>
          </v-card-text>
        </v-card>
      </v-card>
    </v-col>
  </v-row>
</template>
