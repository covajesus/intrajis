<script setup lang="ts">
import { ref, onMounted } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

const router = useRouter();

// Definir la interfaz Survey
interface Survey {
  id: number;
  title: string;
  description: string;
  created_at: string;
  updated_at: string;
}

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';
import SvgSprite from '@/components/shared/SvgSprite.vue';

// theme breadcrumb
const page = ref({ title: 'Encuestas' });
const breadcrumbs = ref([
  {
    title: 'Encuestas',
    disabled: true,
    href: '#'
  }
]);

const surveys = ref<Survey[]>([]);
const alertMessage = ref<string>('');
const isLoading = ref(false);
const rol_id = ref<number | null>(Number(localStorage.getItem('rolId')) || null);

// RUTs permitidos para acceder a Encuestas
const allowedRutsForSurveys = ['27141399-8', '11111111-1', '10033721-5'];

// Función para verificar si el usuario puede acceder a Encuestas
const canAccessSurveys = (): boolean => {
  const userRut = localStorage.getItem('userRut');
  if (!userRut) return false;
  return allowedRutsForSurveys.includes(userRut);
};

const getSurveys = async () => {
  isLoading.value = true;
  const token = localStorage.getItem('accessToken');

  try {
    const response = await axios.get(
      'http://127.0.0.1:8000/api/surveys/',
      {
        headers: {
          accept: 'application/json',
          Authorization: `Bearer ${token}`
        }
      }
    );

    const data = response.data.message;
    surveys.value = data || [];
  } catch (error: unknown) {
    if ((error as any)?.response?.status === 401) {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener las encuestas:', error);
    }
  } finally {
    isLoading.value = false;
  }
};

const createSurvey = () => {
  router.push('/survey/create');
};

const viewSurvey = (id: number) => {
  router.push('/survey/view/' + id);
};

const viewResults = (id: number) => {
  router.push('/survey/results/' + id);
};

const deleteSurvey = async (id: number) => {
  const confirmation = confirm('¿Desea eliminar esta encuesta?');
  if (!confirmation) return;

  isLoading.value = true;
  const token = localStorage.getItem('accessToken');

  try {
    const response = await axios.delete(
      `http://127.0.0.1:8000/api/surveys/${id}`,
      {
        headers: {
          accept: 'application/json',
          Authorization: `Bearer ${token}`
        }
      }
    );

    if (response.data.message && response.data.message.status !== 'error') {
      alertMessage.value = 'Encuesta eliminada con éxito';
      await getSurveys();
    } else {
      alertMessage.value = response.data.message?.message || 'Error al eliminar la encuesta';
    }
  } catch (error: unknown) {
    if ((error as any)?.response?.status === 401) {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al eliminar la encuesta:', error);
      alertMessage.value = 'Error al eliminar la encuesta';
    }
  } finally {
    isLoading.value = false;
  }
};

const formatDate = (date: string): string => {
  if (!date) return '';

  const dateObj = new Date(date);

  if (isNaN(dateObj.getTime())) return '';

  const day = String(dateObj.getDate()).padStart(2, '0');
  const month = String(dateObj.getMonth() + 1).padStart(2, '0');
  const year = dateObj.getFullYear();

  return `${day}-${month}-${year}`;
};

// Función para hacer logout
const forceLogout = () => {
  localStorage.clear();
  window.location.href = '/auth/login1';
};

onMounted(() => {
  // Verificar si el usuario tiene acceso a Encuestas
  if (!canAccessSurveys()) {
    // Hacer logout automático si no tiene acceso
    forceLogout();
    return;
  }

  // Verificar mensaje de éxito al crear encuesta
  const createSurveyStatus = localStorage.getItem('create_survey_status');
  if (createSurveyStatus === '1') {
    alertMessage.value = 'Encuesta creada con éxito';
    localStorage.removeItem('create_survey_status');
  }

  getSurveys();
});

</script>

<template>
  <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs" />

  <v-row>
    <v-alert v-if="alertMessage" :type="alertMessage.includes('Error') ? 'error' : 'success'">
      {{ alertMessage }}
    </v-alert>

    <v-col cols="12">
      <div v-if="isLoading" class="loader-overlay text-center">
        <img src="/assets/loader/loader.gif" alt="Cargando..." />
      </div>
      <v-card v-if="isLoading == false" variant="outlined" elevation="1" class="bg-surface mt-8">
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
            <v-btn 
              v-if="rol_id !== 7"
              @click="createSurvey" 
              variant="flat" 
              color="primary" 
              size="small" 
              rounded="md"
            >
              <SvgSprite name="custom-plus" style="width: 16px; height: 16px; margin-right: 8px;" />
              Agregar
            </v-btn>
          </template>
        </v-toolbar>
        <v-divider></v-divider>
        <v-table class="bordered-table rounded-0" hover>
          <thead class="bg-containerBg">
            <tr>
              <th class="text-start text-uppercase text-caption font-weight-bold">Id</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Título</th>
              <th class="text-start text-uppercase text-caption font-weight-bold d-none d-md-table-cell">Descripción</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Fecha de Creación</th>
              <th class="text-start text-uppercase text-caption font-weight-bold"></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="survey in surveys" :key="survey.id">
              <td>{{ survey.id }}</td>
              <td>{{ survey.title }}</td>
              <td class="d-none d-md-table-cell">{{ survey.description }}</td>
              <td>{{ formatDate(survey.created_at) }}</td>
              <td>
                <div class="d-flex align-center">
                  <v-btn 
                    color="info" 
                    aria-label="button" 
                    variant="flat" 
                    icon 
                    rounded="md" 
                    class="mx-1" 
                    title="Responder encuesta"
                    @click="viewSurvey(survey.id)"
                  >
                    <SvgSprite name="custom-eye" style="width: 20px; height: 20px" />
                  </v-btn>
                  <v-btn 
                    v-if="rol_id !== 7"
                    color="success" 
                    aria-label="button" 
                    variant="flat" 
                    icon 
                    rounded="md" 
                    class="mx-1" 
                    title="Ver resultados"
                    @click="viewResults(survey.id)"
                  >
                    <SvgSprite name="custom-graph-outline" style="width: 20px; height: 20px" />
                  </v-btn>
                  <v-btn 
                    v-if="rol_id !== 7"
                    color="error" 
                    aria-label="button" 
                    variant="flat" 
                    icon 
                    rounded="md" 
                    class="mx-1" 
                    title="Eliminar encuesta"
                    @click="deleteSurvey(survey.id)"
                  >
                    <SvgSprite name="custom-trash-fill" style="width: 20px; height: 20px" />
                  </v-btn>
                </div>
              </td>
            </tr>
          </tbody>
        </v-table>
      </v-card>
    </v-col>
  </v-row>
</template>

<style scoped>
.loader-overlay {
  margin-top: 100px;
}
</style>
