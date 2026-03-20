<script setup lang="ts">
import { ref, onMounted } from 'vue';
import axios from 'axios';
import { useRouter, useRoute } from 'vue-router';

const router = useRouter();
const route = useRoute();

// Common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';
import SvgSprite from '@/components/shared/SvgSprite.vue';

const page = ref({ title: 'Responder Encuesta' });
const breadcrumbs = ref([
  { title: 'Encuestas', disabled: false, href: '/surveys' },
  { title: 'Responder Encuesta', disabled: true, href: '#' }
]);

const isLoading = ref(false);
const alertMessage = ref<string>('');

interface Question {
  id: number;
  question: string;
  field_type: string;
  order: number;
  options?: Array<{ id: number; option_text: string; order: number }>;
}

const survey = ref<{
  id: number;
  title: string;
  description: string;
} | null>(null);

const questions = ref<Question[]>([]);
const formData = ref<{ [key: number]: string | number | number[] }>({});

// RUTs permitidos para acceder a Encuestas
const allowedRutsForSurveys = ['27141399-8', '11111111-1', '10033721-5'];

// Función para verificar si el usuario puede acceder a Encuestas
const canAccessSurveys = (): boolean => {
  const userRut = localStorage.getItem('userRut');
  if (!userRut) return false;
  return allowedRutsForSurveys.includes(userRut);
};

// Función para hacer logout
const forceLogout = () => {
  localStorage.clear();
  window.location.href = '/auth/login1';
};

const getSurveyData = async () => {
  isLoading.value = true;
  const surveyId = route.params.id;

  try {
    // Obtener datos de la encuesta y preguntas (público, sin autenticación)
    const surveyResponse = await axios.get(
      `http://127.0.0.1:8000/api/surveys/${surveyId}`,
      {
        headers: {
          accept: 'application/json'
        }
      }
    );

    const data = surveyResponse.data.message;
    
    survey.value = {
      id: data.id,
      title: data.title,
      description: data.description
    };
    questions.value = data.questions || [];

    // Inicializar formData para cada pregunta
    questions.value.forEach(question => {
      if (question.field_type === 'checkbox') {
        formData.value[question.id] = [];
      } else if (question.field_type === 'select') {
        formData.value[question.id] = null; // null para que el label aparezca dentro del campo
      } else {
        formData.value[question.id] = '';
      }
    });
  } catch (error: unknown) {
    console.error('Error al obtener los datos de la encuesta:', error);
    alertMessage.value = 'Error al cargar los datos de la encuesta';
  } finally {
    isLoading.value = false;
  }
};

const submitForm = async () => {
  // Validar que todas las preguntas tengan respuesta
  for (const question of questions.value) {
    const answer = formData.value[question.id];
    if (question.field_type === 'checkbox') {
      if (!Array.isArray(answer) || answer.length === 0) {
        alertMessage.value = `Por favor responde la pregunta: ${question.question}`;
        return;
      }
    } else {
      if (!answer || answer === '') {
        alertMessage.value = `Por favor responde la pregunta: ${question.question}`;
        return;
      }
    }
  }

  isLoading.value = true;
  alertMessage.value = '';

  try {
    // Preparar respuestas según el endpoint
    const responses = questions.value.map(question => {
      const answer = formData.value[question.id];
      
      if (question.field_type === 'checkbox') {
        // Para checkbox, crear múltiples respuestas (una por opción seleccionada)
        return Array.isArray(answer) 
          ? answer.map(optionId => ({
              question_id: question.id,
              answer_text: null,
              option_id: optionId
            }))
          : [];
      } else if (question.field_type === 'text') {
        return {
          question_id: question.id,
          answer_text: answer as string,
          option_id: null
        };
      } else {
        // Para select y radio
        return {
          question_id: question.id,
          answer_text: null,
          option_id: answer as number
        };
      }
    }).flat(); // Aplanar el array para checkbox

    const payload = {
      survey_id: survey.value!.id,
      responses: responses
    };

    const response = await axios.post(
      'http://127.0.0.1:8000/api/surveys/responses',
      payload,
      {
        headers: {
          accept: 'application/json'
        }
      }
    );

    if (response.data.message && response.data.message.status !== 'error') {
      alertMessage.value = 'Encuesta enviada exitosamente';
      setTimeout(() => {
        router.push('/surveys');
      }, 2000);
    } else {
      alertMessage.value = response.data.message?.message || 'Error al enviar la encuesta';
    }
  } catch (error: unknown) {
    console.error('Error al enviar la encuesta:', error);
    alertMessage.value = 'Error al enviar la encuesta';
  } finally {
    isLoading.value = false;
  }
};

const getBack = () => {
  router.push('/surveys');
};

onMounted(() => {
  // Verificar si el usuario tiene acceso a Encuestas
  if (!canAccessSurveys()) {
    // Hacer logout automático si no tiene acceso
    forceLogout();
    return;
  }

  getSurveyData();
});
</script>

<template>
  <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs" />

  <v-row>
    <v-alert v-if="alertMessage" :type="alertMessage.includes('Error') ? 'error' : 'success'">
      {{ alertMessage }}
    </v-alert>

    <v-col cols="12" md="12">
      <div v-if="isLoading" class="loader-overlay text-center">
        <img src="/assets/loader/loader.gif" alt="Cargando..." />
      </div>
      
      <template v-if="!isLoading && survey">
        <!-- Información de la Encuesta -->
        <v-card variant="outlined" rounded="lg" class="mb-4">
          <div class="pa-5">
            <h4 class="text-h5 mb-2">{{ survey.title }}</h4>
            <p class="text-body-1 text-medium-emphasis">{{ survey.description }}</p>
          </div>
        </v-card>

        <!-- Formulario de Preguntas -->
        <v-card variant="outlined" rounded="lg" class="mb-4 survey-card">
          <v-card-text class="survey-card-text">
            <form @submit.prevent="submitForm">
              <v-row class="ma-0">
                <v-col
                  v-for="(question, index) in questions"
                  :key="question.id"
                  cols="12"
                  class="mb-6 pa-2 pa-md-4"
                >
                  <v-label class="mb-2 text-subtitle-1 question-label">
                    <span class="question-text">Pregunta {{ index + 1 }}: {{ question.question }}</span>
                  </v-label>

                  <!-- Input Text -->
                  <v-text-field
                    v-if="question.field_type === 'text'"
                    v-model="formData[question.id]"
                    label="Tu respuesta"
                    color="primary"
                    density="comfortable"
                    variant="outlined"
                    class="mt-2"
                    :maxlength="200"
                    counter="200"
                  />

                  <!-- Select -->
                  <v-select
                    v-else-if="question.field_type === 'select'"
                    v-model="formData[question.id]"
                    :items="question.options || []"
                    item-title="option_text"
                    item-value="id"
                    placeholder="Selecciona una opción"
                    color="primary"
                    density="comfortable"
                    variant="outlined"
                    hide-details
                    class="mt-2 select-centered"
                  />

                  <!-- Radio Buttons -->
                  <v-radio-group
                    v-else-if="question.field_type === 'radio'"
                    v-model="formData[question.id]"
                    class="mt-2"
                  >
                    <v-radio
                      v-for="option in question.options"
                      :key="option.id"
                      :label="option.option_text"
                      :value="option.id"
                      color="primary"
                    />
                  </v-radio-group>

                  <!-- Checkbox -->
                  <div v-else-if="question.field_type === 'checkbox'" class="mt-2">
                    <v-checkbox
                      v-for="option in question.options"
                      :key="option.id"
                      v-model="formData[question.id]"
                      :label="option.option_text"
                      :value="option.id"
                      color="primary"
                      hide-details
                      class="mb-1"
                    />
                  </div>
                  
                  <!-- Separador entre preguntas -->
                  <v-divider v-if="index < questions.length - 1" class="mt-6 mb-4"></v-divider>
                </v-col>
              </v-row>
              <v-col cols="12" class="text-end pa-2 pa-md-4">
                <div class="d-flex flex-column flex-md-row justify-end align-stretch survey-buttons-container">
                  <v-btn
                    type="submit"
                    color="primary"
                    rounded="md"
                    variant="flat"
                    class="survey-button"
                    :loading="isLoading"
                  >
                    <SvgSprite name="custom-square-check-outline" style="width: 16px; height: 16px; margin-right: 8px;" />
                    Enviar Encuesta
                  </v-btn>
                  <v-btn
                    color="error"
                    rounded="md"
                    variant="outlined"
                    @click="getBack"
                    class="survey-button"
                  >
                    <SvgSprite name="custom-close-circle-outline" style="width: 16px; height: 16px; margin-right: 8px;" />
                    Cancelar
                  </v-btn>
                </div>
              </v-col>
            </form>
          </v-card-text>
        </v-card>
      </template>
    </v-col>
  </v-row>
</template>

<style scoped>
.loader-overlay {
  margin-top: 100px;
}

.survey-card {
  overflow: hidden;
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
}

.survey-card-text {
  padding: 16px !important;
  overflow: visible;
  word-wrap: break-word;
  box-sizing: border-box;
  width: 100%;
  max-width: 100%;
}

@media (min-width: 960px) {
  .survey-card-text {
    padding: 24px !important;
  }
}

.question-label {
  word-wrap: break-word;
  word-break: break-word;
  overflow-wrap: break-word;
  display: block;
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
}

.question-text {
  display: block;
  width: 100%;
  max-width: 100%;
  word-wrap: break-word;
  word-break: break-word;
  overflow-wrap: break-word;
  white-space: normal;
  overflow: visible;
  text-overflow: unset;
}

.select-centered :deep(.v-field__input) {
  padding-top: 0 !important;
  padding-bottom: 0 !important;
  align-items: center;
  display: flex;
}

.select-centered :deep(input) {
  padding-top: 0 !important;
  padding-bottom: 0 !important;
  line-height: normal;
  display: flex;
  align-items: center;
}

.select-centered :deep(.v-field__field) {
  align-items: center;
}

/* Asegurar que los inputs no se salgan del contenedor */
.v-text-field,
.v-select,
.v-radio-group,
.v-checkbox {
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
}

/* Asegurar que el v-row y v-col no se salgan */
.survey-card-text .v-row {
  width: 100%;
  max-width: 100%;
  margin-left: 0 !important;
  margin-right: 0 !important;
  box-sizing: border-box;
}

.survey-card-text .v-col {
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
  padding-left: 8px !important;
  padding-right: 8px !important;
}

/* Contenedor de botones */
.survey-buttons-container {
  gap: 8px;
}

@media (min-width: 960px) {
  .survey-buttons-container {
    gap: 16px;
  }
}

/* Ajustar padding en móviles */
@media (max-width: 959px) {
  .survey-card-text {
    padding: 12px !important;
  }
  
  .survey-card-text .v-col {
    padding-left: 4px !important;
    padding-right: 4px !important;
  }
  
  .survey-button {
    width: 100%;
    margin-bottom: 12px;
  }
  
  .survey-button:last-child {
    margin-bottom: 0;
  }
  
  .question-label {
    font-size: 0.875rem;
  }
}
</style>
